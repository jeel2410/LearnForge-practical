import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Auth (e2e)', () => {
  let app: INestApplication;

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

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'ratelimit@test.com',
        password: 'password123',
        name: 'User',
        role: 'student',
      })
      .expect(201);
  }, 15000);

  afterAll(async () => {
    await app.close();
  });

  describe('POST /auth/login rate limit', () => {
    it('6th request returns 429', async () => {
      const body = { email: 'ratelimit@test.com', password: 'password123' };

      for (let i = 0; i < 5; i++) {
        const res = await request(app.getHttpServer())
          .post('/auth/login')
          .send(body);
        expect(res.status).toBe(200);
      }

      const sixth = await request(app.getHttpServer())
        .post('/auth/login')
        .send(body);

      expect(sixth.status).toBe(429);
    });
  });
});
