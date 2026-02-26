import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Course } from './entities/course.entity';
import { Lesson } from './entities/lesson.entity';
import { COURSE_REPOSITORY } from './repositories/course.repository.interface';
import { LESSON_REPOSITORY } from './repositories/lesson.repository.interface';
import { TypeOrmCourseRepository } from './repositories/typeorm-course.repository';
import { TypeOrmLessonRepository } from './repositories/typeorm-lesson.repository';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { LessonsController } from './lessons.controller';
import { EnrollmentsModule } from '../enrollments/enrollments.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Course, Lesson]),
    forwardRef(() => EnrollmentsModule),
  ],
  providers: [
    { provide: COURSE_REPOSITORY, useClass: TypeOrmCourseRepository },
    { provide: LESSON_REPOSITORY, useClass: TypeOrmLessonRepository },
    CoursesService,
  ],
  exports: [COURSE_REPOSITORY, LESSON_REPOSITORY, CoursesService],
  controllers: [CoursesController, LessonsController],
})
export class CoursesModule {}
