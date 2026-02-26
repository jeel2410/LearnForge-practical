import { Course, CourseStatus } from '../entities/course.entity';

export const COURSE_REPOSITORY = 'COURSE_REPOSITORY';

export interface ICourseRepository {
  create(data: {
    instructorId: string;
    title: string;
    description: string;
  }): Promise<Course>;

  findAll(opts: {
    status?: CourseStatus;
    instructorId?: string;
    title?: string;
    skip: number;
    take: number;
  }): Promise<[Course[], number]>;

  findById(id: string): Promise<Course | null>;

  findByIdWithLessons(id: string): Promise<Course | null>;

  save(course: Course): Promise<Course>;
}
