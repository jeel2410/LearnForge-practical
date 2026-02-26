import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lesson } from '../entities/lesson.entity';
import { ILessonRepository } from './lesson.repository.interface';

@Injectable()
export class TypeOrmLessonRepository implements ILessonRepository {
  constructor(
    @InjectRepository(Lesson)
    private readonly repo: Repository<Lesson>,
  ) {}

  async create(data: {
    courseId: string;
    title: string;
    order: number;
    durationSeconds: number;
  }): Promise<Lesson> {
    const lesson = this.repo.create(data);
    return this.repo.save(lesson);
  }

  async findById(id: string): Promise<Lesson | null> {
    return this.repo.findOne({ where: { id } });
  }

  async existsByOrderAndCourseId(
    courseId: string,
    order: number,
  ): Promise<boolean> {
    const count = await this.repo.count({ where: { courseId, order } });
    return count > 0;
  }

  async countByCourseId(courseId: string): Promise<number> {
    return this.repo.count({ where: { courseId } });
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
