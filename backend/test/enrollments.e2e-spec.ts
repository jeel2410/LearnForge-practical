import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Enrollments (e2e)', () => {
  let app: INestApplication;
  let instructorToken: string;
  let studentToken: string;
  let publishedCourseId: string;
  let draftCourseId: string;

  beforeAll(async () => {
    process.env.DB_PATH = ':memory:';
    process.env.JWT_SECRET = 'e2e-test-secret';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );

    await app.init();

    // Register instructor and student
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'enroll-instructor@test.com',
        password: 'password123',
        name: 'Instructor',
        role: 'instructor',
      })
      .expect(201);

    const instructorLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'enroll-instructor@test.com', password: 'password123' })
      .expect(200);
    instructorToken = instructorLogin.body.token;

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'enroll-student@test.com',
        password: 'password123',
        name: 'Student',
        role: 'student',
      })
      .expect(201);

    const studentLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'enroll-student@test.com', password: 'password123' })
      .expect(200);
    studentToken = studentLogin.body.token;

    // Create published course (draft -> add lesson -> publish)
    const courseRes = await request(app.getHttpServer())
      .post('/courses')
      .set('Authorization', `Bearer ${instructorToken}`)
      .send({ title: 'Published Course', description: 'Desc' })
      .expect(201);
    publishedCourseId = courseRes.body.id;

    await request(app.getHttpServer())
      .post(`/courses/${publishedCourseId}/lessons`)
      .set('Authorization', `Bearer ${instructorToken}`)
      .send({ title: 'Lesson 1', order: 1, durationSeconds: 300 })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/courses/${publishedCourseId}/publish`)
      .set('Authorization', `Bearer ${instructorToken}`)
      .expect(200);

    // Create draft course (no lessons, not published)
    const draftRes = await request(app.getHttpServer())
      .post('/courses')
      .set('Authorization', `Bearer ${instructorToken}`)
      .send({ title: 'Draft Course', description: 'Draft' })
      .expect(201);
    draftCourseId = draftRes.body.id;
  }, 30000);

  afterAll(async () => {
    await app.close();
  });

  describe('POST /enrollments', () => {
    it('returns 201 and creates enrollment for published course', async () => {
      const res = await request(app.getHttpServer())
        .post('/enrollments')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ courseId: publishedCourseId })
        .expect(201);

      expect(res.body).toHaveProperty('id');
      expect(res.body.courseId).toBe(publishedCourseId);
      expect(res.body.studentId).toBeDefined();
      expect(res.body.progressPercent).toBe(0);
    });

    it('returns 409 when already enrolled in the same course', async () => {
      const res = await request(app.getHttpServer())
        .post('/enrollments')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ courseId: publishedCourseId })
        .expect(409);

      expect(res.body.message).toMatch(/already enrolled/i);
    });

    it('returns 422 when course is draft', async () => {
      const res = await request(app.getHttpServer())
        .post('/enrollments')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ courseId: draftCourseId })
        .expect(422);

      expect(res.body.message).toMatch(/not published/i);
    });
  });
});
