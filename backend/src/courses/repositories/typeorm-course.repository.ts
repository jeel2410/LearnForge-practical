import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course, CourseStatus } from '../entities/course.entity';
import { ICourseRepository } from './course.repository.interface';

@Injectable()
export class TypeOrmCourseRepository implements ICourseRepository {
  constructor(
    @InjectRepository(Course)
    private readonly repo: Repository<Course>,
  ) {}

  async create(data: {
    instructorId: string;
    title: string;
    description: string;
  }): Promise<Course> {
    const course = this.repo.create({ ...data, status: 'draft' });
    return this.repo.save(course);
  }

  async findAll(opts: {
    status?: CourseStatus;
    instructorId?: string;
    title?: string;
    skip: number;
    take: number;
  }): Promise<[Course[], number]> {
    const qb = this.repo
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.lessons', 'lesson')
      .skip(opts.skip)
      .take(opts.take)
      .orderBy('course.createdAt', 'DESC')
      .addOrderBy('lesson.order', 'ASC');

    if (opts.instructorId) {
      qb.andWhere('course.instructorId = :instructorId', {
        instructorId: opts.instructorId,
      });
    }

    if (opts.status) {
      qb.andWhere('course.status = :status', { status: opts.status });
    }

    if (opts.title) {
      qb.andWhere('LOWER(course.title) LIKE LOWER(:title)', {
        title: `%${opts.title}%`,
      });
    }

    return qb.getManyAndCount();
  }

  async findById(id: string): Promise<Course | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findByIdWithLessons(id: string): Promise<Course | null> {
    return this.repo
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.lessons', 'lesson')
      .where('course.id = :id', { id })
      .orderBy('lesson.order', 'ASC')
      .getOne();
  }

  async save(course: Course): Promise<Course> {
    return this.repo.save(course);
  }
}
