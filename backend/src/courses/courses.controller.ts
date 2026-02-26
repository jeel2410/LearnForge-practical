import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { GetCoursesQueryDto } from './dto/get-courses-query.dto';
import { User } from '../users/user.entity';

@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('instructor')
  create(@Request() req: { user: User }, @Body() dto: CreateCourseDto) {
    return this.coursesService.createCourse(req.user.id, dto);
  }

  @Get()
  findAll(
    @Query() query: GetCoursesQueryDto,
  ) {
    return this.coursesService.getCourses(query);
  }

  @Get('student/courses')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('student')
  findAllForStudent(
    @Request() req: { user: User },
    @Query() query: GetCoursesQueryDto,
  ) {
    return this.coursesService.getCoursesWithEnrollmentStatus(req.user.id, query);
  }

  @Get('instructor/my-courses')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('instructor')
  findAllForInstructor(
    @Request() req: { user: User },
    @Query() query: GetCoursesQueryDto,
  ) {
    return this.coursesService.getInstructorCourses(req.user.id, query);
  }

  @Get(':id')
  @UseGuards(OptionalJwtAuthGuard)
  findOne(@Param('id') id: string, @Request() req: { user: User | null }) {
    return this.coursesService.getCourseById(id, req.user);
  }

  @Patch(':id/publish')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('instructor')
  @HttpCode(HttpStatus.OK)
  publish(@Param('id') id: string, @Request() req: { user: User }) {
    return this.coursesService.publishCourse(id, req.user.id);
  }

  @Post(':id/lessons')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('instructor')
  addLesson(
    @Param('id') id: string,
    @Request() req: { user: User },
    @Body() dto: CreateLessonDto,
  ) {
    return this.coursesService.addLesson(id, req.user.id, dto);
  }
}
