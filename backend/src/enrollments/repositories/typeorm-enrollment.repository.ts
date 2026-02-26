import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import { Enrollment } from '../entities/enrollment.entity';
import { IEnrollmentRepository } from './enrollment.repository.interface';

@Injectable()
export class TypeOrmEnrollmentRepository implements IEnrollmentRepository {
  constructor(
    @InjectRepository(Enrollment)
    private readonly repo: Repository<Enrollment>,
  ) {}

  async create(data: { studentId: string; courseId: string }): Promise<Enrollment> {
    const enrollment = this.repo.create({ ...data, progressPercent: 0 });
    return this.repo.save(enrollment);
  }

  async findByStudentIdAndCourseId(
    studentId: string,
    courseId: string,
  ): Promise<Enrollment | null> {
    return this.repo.findOne({ where: { studentId, courseId } });
  }

  async findByStudentId(
    studentId: string,
    opts: { skip: number; take: number },
  ): Promise<[Enrollment[], number]> {
    return this.repo.findAndCount({
      where: { studentId },
      order: { enrolledAt: 'DESC' },
      skip: opts.skip,
      take: opts.take,
    });
  }

  async findById(id: string): Promise<Enrollment | null> {
    return this.repo.findOne({ where: { id } });
  }

  async countByCourseId(courseId: string): Promise<number> {
    return this.repo.count({ where: { courseId } });
  }

  async findCourseIdsByStudentId(studentId: string): Promise<string[]> {
    const rows = await this.repo.find({
      where: { studentId },
      select: ['courseId'],
    });
    return rows.map((e) => e.courseId);
  }

  async save(enrollment: Enrollment): Promise<Enrollment> {
    return this.repo.save(enrollment);
  }

  async findStalled(olderThanDays: number): Promise<Enrollment[]> {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - olderThanDays);

    return this.repo.find({
      where: {
        progressPercent: LessThan(100),
        enrolledAt: LessThan(cutoff),
      },
      relations: ['course'],
    });
  }
}
