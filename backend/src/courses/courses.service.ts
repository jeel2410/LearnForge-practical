import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  COURSE_REPOSITORY,
  ICourseRepository,
} from './repositories/course.repository.interface';
import {
  LESSON_REPOSITORY,
  ILessonRepository,
} from './repositories/lesson.repository.interface';
import {
  ENROLLMENT_REPOSITORY,
  IEnrollmentRepository,
} from '../enrollments/repositories/enrollment.repository.interface';
import { CreateCourseDto } from './dto/create-course.dto';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { GetCoursesQueryDto } from './dto/get-courses-query.dto';

@Injectable()
export class CoursesService {
  constructor(
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepo: ICourseRepository,

    @Inject(LESSON_REPOSITORY)
    private readonly lessonRepo: ILessonRepository,

    @Inject(ENROLLMENT_REPOSITORY)
    private readonly enrollmentRepo: IEnrollmentRepository,
  ) {}

  async createCourse(instructorId: string, dto: CreateCourseDto) {
    return this.courseRepo.create({ instructorId, ...dto });
  }

  async getCourses(query: GetCoursesQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.courseRepo.findAll({
      title: query.title,
      status: query.status,
      skip,
      take: limit,
    });

    return { data, total, page, limit };
  }

  async getInstructorCourses(instructorId: string, query: GetCoursesQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.courseRepo.findAll({
      instructorId,
      title: query.title,
      status: query.status,
      skip,
      take: limit,
    });

    return { data, total, page, limit };
  }

  async getCourseById(id: string, user?: { id: string; role: string } | null) {
    const course = await this.courseRepo.findByIdWithLessons(id);
    if (!course) throw new NotFoundException('Course not found');

    if (!user) {
      const { status, ...rest } = course;
      return rest;
    }

    console.log(user.role,'user role');
    
    if (user.role === 'student') {
      const enrollment = await this.enrollmentRepo.findByStudentIdAndCourseId(
        user.id,
        id,
      );
      console.log(enrollment,'enroll');
      
      const { status, ...rest } = course;
      return { ...rest, isEnrolled: !!enrollment };
    }

    return course;
  }

  async publishCourse(courseId: string, instructorId: string) {
    const course = await this.courseRepo.findById(courseId);
    if (!course) throw new NotFoundException('Course not found');
    if (course.instructorId !== instructorId) {
      throw new ForbiddenException('You do not own this course');
    }

    const lessonCount = await this.lessonRepo.countByCourseId(courseId);
    if (lessonCount === 0) {
      throw new UnprocessableEntityException(
        'Cannot publish a course with zero lessons',
      );
    }

    course.status = 'published';
    return this.courseRepo.save(course);
  }

  async addLesson(
    courseId: string,
    instructorId: string,
    dto: CreateLessonDto,
  ) {
    const course = await this.courseRepo.findById(courseId);
    if (!course) throw new NotFoundException('Course not found');
    if (course.instructorId !== instructorId) {
      throw new ForbiddenException('You do not own this course');
    }

    const orderTaken = await this.lessonRepo.existsByOrderAndCourseId(
      courseId,
      dto.order,
    );
    if (orderTaken) {
      throw new ConflictException(
        `A lesson with order ${dto.order} already exists in this course`,
      );
    }

    return this.lessonRepo.create({ courseId, ...dto });
  }

  async getCoursesWithEnrollmentStatus(
    studentId: string,
    query: GetCoursesQueryDto,
  ) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [[courses, total], enrolledCourseIds] = await Promise.all([
      this.courseRepo.findAll({
        status: 'published',
        title: query.title,
        skip,
        take: limit,
      }),
      this.enrollmentRepo.findCourseIdsByStudentId(studentId),
    ]);

    const enrolledSet = new Set(enrolledCourseIds);

    const data = courses.map((course) => ({
      ...course,
      isEnrolled: enrolledSet.has(course.id),
    }));

    return { data, total, page, limit };
  }

  async deleteLesson(lessonId: string, instructorId: string) {
    const lesson = await this.lessonRepo.findById(lessonId);
    if (!lesson) throw new NotFoundException('Lesson not found');

    const course = await this.courseRepo.findById(lesson.courseId);
    if (!course) throw new NotFoundException('Course not found');

    if (course.instructorId !== instructorId) {
      throw new ForbiddenException(
        'You can only delete lessons from your own courses',
      );
    }

    const enrollmentCount = await this.enrollmentRepo.countByCourseId(
      lesson.courseId,
    );
    if (enrollmentCount > 0) {
      throw new ConflictException(
        'Cannot delete lesson: students are enrolled in this course',
      );
    }

    await this.lessonRepo.delete(lessonId);
  }
}
