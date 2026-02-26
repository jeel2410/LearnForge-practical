import { Test, TestingModule } from '@nestjs/testing';
import { UnprocessableEntityException } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { COURSE_REPOSITORY } from './repositories/course.repository.interface';
import { LESSON_REPOSITORY } from './repositories/lesson.repository.interface';
import { ENROLLMENT_REPOSITORY } from '../enrollments/repositories/enrollment.repository.interface';
import { Course } from './entities/course.entity';

describe('CoursesService', () => {
  let service: CoursesService;
  let courseRepo: { findById: jest.Mock; save: jest.Mock };
  let lessonRepo: { countByCourseId: jest.Mock };

  const instructorId = 'instructor-uuid';
  const courseId = 'course-uuid';

  const mockCourse: Course = {
    id: courseId,
    instructorId,
    title: 'Test Course',
    description: 'Description',
    status: 'draft',
    createdAt: new Date(),
  } as Course;

  beforeEach(async () => {
    courseRepo = {
      findById: jest.fn(),
      save: jest.fn(),
    };
    lessonRepo = {
      countByCourseId: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CoursesService,
        { provide: COURSE_REPOSITORY, useValue: courseRepo },
        { provide: LESSON_REPOSITORY, useValue: lessonRepo },
        { provide: ENROLLMENT_REPOSITORY, useValue: {} },
      ],
    }).compile();

    service = module.get<CoursesService>(CoursesService);
  });

  describe('publishCourse', () => {
    it('blocks publish when course has zero lessons', async () => {
      courseRepo.findById.mockResolvedValue(mockCourse);
      lessonRepo.countByCourseId.mockResolvedValue(0);

      await expect(
        service.publishCourse(courseId, instructorId),
      ).rejects.toThrow(UnprocessableEntityException);

      await expect(
        service.publishCourse(courseId, instructorId),
      ).rejects.toThrow('Cannot publish a course with zero lessons');

      expect(courseRepo.save).not.toHaveBeenCalled();
    });

    it('publishes successfully when course has at least one lesson', async () => {
      courseRepo.findById.mockResolvedValue({ ...mockCourse });
      lessonRepo.countByCourseId.mockResolvedValue(1);
      const savedCourse = { ...mockCourse, status: 'published' as const };
      courseRepo.save.mockImplementation((c: Course) =>
        Promise.resolve({ ...c, status: 'published' }),
      );

      const result = await service.publishCourse(courseId, instructorId);

      expect(lessonRepo.countByCourseId).toHaveBeenCalledWith(courseId);
      expect(courseRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'published' }),
      );
      expect(result.status).toBe('published');
    });
  });
});
