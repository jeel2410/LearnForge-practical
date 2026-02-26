import { Enrollment } from '../entities/enrollment.entity';

export const ENROLLMENT_REPOSITORY = 'ENROLLMENT_REPOSITORY';

export interface IEnrollmentRepository {
  create(data: { studentId: string; courseId: string }): Promise<Enrollment>;

  findByStudentIdAndCourseId(
    studentId: string,
    courseId: string,
  ): Promise<Enrollment | null>;

  findByStudentId(
    studentId: string,
    opts: { skip: number; take: number },
  ): Promise<[Enrollment[], number]>;

  findById(id: string): Promise<Enrollment | null>;

  countByCourseId(courseId: string): Promise<number>;

  findCourseIdsByStudentId(studentId: string): Promise<string[]>;

  save(enrollment: Enrollment): Promise<Enrollment>;

  findStalled(olderThanDays: number): Promise<Enrollment[]>;
}
