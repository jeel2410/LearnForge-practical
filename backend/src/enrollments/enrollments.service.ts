import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  ENROLLMENT_REPOSITORY,
  IEnrollmentRepository,
} from './repositories/enrollment.repository.interface';
import {
  COURSE_REPOSITORY,
  ICourseRepository,
} from '../courses/repositories/course.repository.interface';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { GetEnrollmentsQueryDto } from './dto/get-enrollments-query.dto';

@Injectable()
export class EnrollmentsService {
  constructor(
    @Inject(ENROLLMENT_REPOSITORY)
    private readonly enrollmentRepo: IEnrollmentRepository,

    @Inject(COURSE_REPOSITORY)
    private readonly courseRepo: ICourseRepository,
  ) {}

  async createEnrollment(studentId: string, dto: CreateEnrollmentDto) {
    const course = await this.courseRepo.findById(dto.courseId);
    if (!course) throw new NotFoundException('Course not found');

    if (course.status !== 'published') {
      throw new UnprocessableEntityException(
        'Cannot enroll in a course that is not published',
      );
    }

    const existing = await this.enrollmentRepo.findByStudentIdAndCourseId(
      studentId,
      dto.courseId,
    );
    if (existing) {
      throw new ConflictException('Already enrolled in this course');
    }

    return this.enrollmentRepo.create({ studentId, courseId: dto.courseId });
  }

  async getMyEnrollments(studentId: string, query: GetEnrollmentsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.enrollmentRepo.findByStudentId(studentId, {
      skip,
      take: limit,
    });

    return { data, total, page, limit };
  }

  async getCourseProgress(studentId: string, courseId: string) {
    const course = await this.courseRepo.findById(courseId);
    if (!course) throw new NotFoundException('Course not found');

    const enrollment = await this.enrollmentRepo.findByStudentIdAndCourseId(
      studentId,
      courseId,
    );
    if (!enrollment) throw new NotFoundException('Enrollment not found');

    return {
      enrollmentId: enrollment.id,
      courseId: enrollment.courseId,
      progressPercent: enrollment.progressPercent,
      enrolledAt: enrollment.enrolledAt,
    };
  }

  async updateProgress(
    enrollmentId: string,
    studentId: string,
    dto: UpdateProgressDto,
  ) {
    const enrollment = await this.enrollmentRepo.findById(enrollmentId);
    if (!enrollment) throw new NotFoundException('Enrollment not found');

    if (enrollment.studentId !== studentId) {
      throw new ForbiddenException('You do not own this enrollment');
    }

    if (dto.progressPercent < 0 || dto.progressPercent > 100) {
      throw new UnprocessableEntityException(
        'Progress percent must be between 0 and 100',
      );
    }

    if (dto.progressPercent < enrollment.progressPercent) {
      throw new UnprocessableEntityException(
        'Progress cannot decrease',
      );
    }

    enrollment.progressPercent = dto.progressPercent;
    return this.enrollmentRepo.save(enrollment);
  }
}
