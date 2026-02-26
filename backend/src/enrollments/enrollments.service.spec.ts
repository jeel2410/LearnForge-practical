import { Test, TestingModule } from '@nestjs/testing';
import { UnprocessableEntityException } from '@nestjs/common';
import { EnrollmentsService } from './enrollments.service';
import { ENROLLMENT_REPOSITORY } from './repositories/enrollment.repository.interface';
import { COURSE_REPOSITORY } from '../courses/repositories/course.repository.interface';
import { Enrollment } from './entities/enrollment.entity';

describe('EnrollmentsService', () => {
  let service: EnrollmentsService;
  let enrollmentRepo: { findById: jest.Mock; save: jest.Mock };

  const studentId = 'student-uuid';
  const enrollmentId = 'enrollment-uuid';

  const mockEnrollment: Enrollment = {
    id: enrollmentId,
    studentId,
    courseId: 'course-uuid',
    progressPercent: 50,
    enrolledAt: new Date(),
  } as Enrollment;

  beforeEach(async () => {
    enrollmentRepo = {
      findById: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EnrollmentsService,
        { provide: ENROLLMENT_REPOSITORY, useValue: enrollmentRepo },
        { provide: COURSE_REPOSITORY, useValue: {} },
      ],
    }).compile();

    service = module.get<EnrollmentsService>(EnrollmentsService);
  });

  describe('updateProgress', () => {
    it('rejects when progress would decrease', async () => {
      enrollmentRepo.findById.mockResolvedValue({
        ...mockEnrollment,
        progressPercent: 60,
      });

      await expect(
        service.updateProgress(enrollmentId, studentId, {
          progressPercent: 40,
        }),
      ).rejects.toThrow(UnprocessableEntityException);

      await expect(
        service.updateProgress(enrollmentId, studentId, {
          progressPercent: 40,
        }),
      ).rejects.toThrow('Progress cannot decrease');

      expect(enrollmentRepo.save).not.toHaveBeenCalled();
    });

    it('allows same or higher progress', async () => {
      enrollmentRepo.findById.mockResolvedValue({
        ...mockEnrollment,
        progressPercent: 50,
      });
      enrollmentRepo.save.mockImplementation((e: Enrollment) =>
        Promise.resolve({ ...e }),
      );

      await service.updateProgress(enrollmentId, studentId, {
        progressPercent: 75,
      });

      expect(enrollmentRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({ progressPercent: 75 }),
      );
    });
  });
});
