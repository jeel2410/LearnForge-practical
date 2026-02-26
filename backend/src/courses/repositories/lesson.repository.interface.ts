import { Lesson } from '../entities/lesson.entity';

export const LESSON_REPOSITORY = 'LESSON_REPOSITORY';

export interface ILessonRepository {
  create(data: {
    courseId: string;
    title: string;
    order: number;
    durationSeconds: number;
  }): Promise<Lesson>;

  findById(id: string): Promise<Lesson | null>;

  existsByOrderAndCourseId(courseId: string, order: number): Promise<boolean>;

  countByCourseId(courseId: string): Promise<number>;

  delete(id: string): Promise<void>;
}
