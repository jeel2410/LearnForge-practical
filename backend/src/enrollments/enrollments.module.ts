import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Enrollment } from './entities/enrollment.entity';
import {
  ENROLLMENT_REPOSITORY,
} from './repositories/enrollment.repository.interface';
import { TypeOrmEnrollmentRepository } from './repositories/typeorm-enrollment.repository';
import { EnrollmentsService } from './enrollments.service';
import { EnrollmentsController } from './enrollments.controller';
import { EnrollmentReminderTask } from './enrollment-reminder.task';
import { CoursesModule } from '../courses/courses.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Enrollment]),
    forwardRef(() => CoursesModule),
  ],
  providers: [
    { provide: ENROLLMENT_REPOSITORY, useClass: TypeOrmEnrollmentRepository },
    EnrollmentsService,
    EnrollmentReminderTask,
  ],
  exports: [ENROLLMENT_REPOSITORY, EnrollmentsService],
  controllers: [EnrollmentsController],
})
export class EnrollmentsModule {}
