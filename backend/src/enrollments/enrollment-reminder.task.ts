import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import {
  ENROLLMENT_REPOSITORY,
  IEnrollmentRepository,
} from './repositories/enrollment.repository.interface';

@Injectable()
export class EnrollmentReminderTask {
  private readonly logger = new Logger(EnrollmentReminderTask.name);

  constructor(
    @Inject(ENROLLMENT_REPOSITORY)
    private readonly enrollmentRepo: IEnrollmentRepository,
  ) {}

  @Cron('0 8 * * *', { timeZone: 'UTC' })
  async handleStalledStudents() {
    const stalled = await this.enrollmentRepo.findStalled(7);

    for (const enrollment of stalled) {
      this.logger.log(
        `[reminder] Student ${enrollment.studentId} stalled on "${enrollment.course.title}"`,
      );
    }
  }
}
