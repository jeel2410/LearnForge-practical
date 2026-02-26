
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './users/user.entity';
import { Course } from './courses/entities/course.entity';
import { Lesson } from './courses/entities/lesson.entity';
import { Enrollment } from './enrollments/entities/enrollment.entity';

const dataSource = new DataSource({
  type: 'sqlite',
  database: 'db.sqlite',
  entities: [User, Course, Lesson, Enrollment],
  synchronize: true,
});

async function seed() {
  await dataSource.initialize();

  const userRepo = dataSource.getRepository(User);
  const courseRepo = dataSource.getRepository(Course);
  const lessonRepo = dataSource.getRepository(Lesson);
  const enrollmentRepo = dataSource.getRepository(Enrollment);

  const SALT_ROUNDS = 12;
  const hash = (p: string) => bcrypt.hash(p, SALT_ROUNDS);

  const usersData: Array<{ email: string; password: string; name: string; role: 'instructor' | 'student' }> = [
    { email: 'instructor@example.com', password: 'password123', name: 'Jeel Vachhani', role: 'instructor' },
    { email: 'student1@example.com', password: 'password123', name: 'Yash Patel', role: 'student' },
    { email: 'student2@example.com', password: 'password123', name: 'Dhruv shah', role: 'student' },
  ];

  let instructor: User | null = null;
  const students: User[] = [];

  for (const u of usersData) {
    const exists = await userRepo.findOne({ where: { email: u.email } });
    if (exists) {
      console.log(`Skipped (exists): ${u.email}`);
      if (u.role === 'instructor') instructor = exists;
      else students.push(exists);
      continue;
    }
    const user = userRepo.create({
      email: u.email,
      passwordHash: await hash(u.password),
      name: u.name,
      role: u.role,
    });
    const saved = await userRepo.save(user);
    console.log(`Created user: ${u.email}`);
    if (u.role === 'instructor') instructor = saved;
    else students.push(saved);
  }

  if (!instructor || students.length < 2) {
    instructor = instructor ?? (await userRepo.findOne({ where: { role: 'instructor' } }));
    if (!instructor) throw new Error('No instructor found');
    const existingStudents = await userRepo.find({ where: { role: 'student' } });
    while (students.length < 2 && existingStudents.length > 0) students.push(existingStudents.shift()!);
    if (students.length < 2) throw new Error('Need at least 2 students for seed');
  }

  const coursesData: Array<{ title: string; description: string }> = [
    { title: 'Introduction to TypeScript', description: 'Learn TypeScript from scratch: types, interfaces, and modern JS.' },
    { title: 'NestJS Fundamentals', description: 'Build scalable backend APIs with NestJS and TypeORM.' },
  ];

  const createdCourses: Course[] = [];

  for (const c of coursesData) {
    const exists = await courseRepo.findOne({ where: { title: c.title, instructorId: instructor!.id } });
    if (exists) {
      console.log(`Skipped (exists): course "${c.title}"`);
      createdCourses.push(exists);
      continue;
    }
    const course = courseRepo.create({
      instructorId: instructor!.id,
      title: c.title,
      description: c.description,
      status: 'published',
    });
    const saved = await courseRepo.save(course);
    console.log(`Created course: ${saved.title}`);
    createdCourses.push(saved);
  }

  const lessonTitlesByCourse: Record<number, string[]> = {
    0: ['Getting Started', 'Basic Types', 'Interfaces and Types'],
    1: ['Setup and Modules', 'Controllers and Services', 'Database with TypeORM'],
  };

  for (let i = 0; i < createdCourses.length; i++) {
    const course = createdCourses[i];
    const titles = lessonTitlesByCourse[i] ?? ['Lesson 1', 'Lesson 2', 'Lesson 3'];
    const existingLessons = await lessonRepo.count({ where: { courseId: course.id } });
    if (existingLessons >= 3) {
      console.log(`Skipped lessons (exists): ${course.title}`);
      continue;
    }
    for (let order = 0; order < 3; order++) {
      const lesson = lessonRepo.create({
        courseId: course.id,
        title: titles[order],
        order: order + 1,
        durationSeconds: 300 + order * 120,
      });
      await lessonRepo.save(lesson);
    }
    console.log(`Created 3 lessons for: ${course.title}`);
  }

  const enrollmentSpecs: Array<{ studentIndex: number; courseIndex: number; progressPercent: number }> = [
    { studentIndex: 0, courseIndex: 0, progressPercent: 25 },
    { studentIndex: 1, courseIndex: 0, progressPercent: 80 },
  ];

  for (const spec of enrollmentSpecs) {
    const student = students[spec.studentIndex];
    const course = createdCourses[spec.courseIndex];
    if (!student || !course) continue;
    const exists = await enrollmentRepo.findOne({
      where: { studentId: student.id, courseId: course.id },
    });
    if (exists) {
      console.log(`Skipped (exists): enrollment ${student.email} in ${course.title}`);
      continue;
    }
    const enrollment = enrollmentRepo.create({
      studentId: student.id,
      courseId: course.id,
      progressPercent: spec.progressPercent,
    });
    await enrollmentRepo.save(enrollment);
    console.log(`Created enrollment: ${student.email} in "${course.title}" at ${spec.progressPercent}%`);
  }

  await dataSource.destroy();
  console.log('Seed complete.');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
