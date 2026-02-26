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
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { EnrollmentsService } from './enrollments.service';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { GetEnrollmentsQueryDto } from './dto/get-enrollments-query.dto';
import { User } from '../users/user.entity';

@Controller('enrollments')
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('student')
  @HttpCode(HttpStatus.CREATED)
  enroll(@Request() req: { user: User }, @Body() dto: CreateEnrollmentDto) {
    return this.enrollmentsService.createEnrollment(req.user.id, dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('student')
  getMyEnrollments(
    @Request() req: { user: User },
    @Query() query: GetEnrollmentsQueryDto,
  ) {
    return this.enrollmentsService.getMyEnrollments(req.user.id, query);
  }

  @Get(':courseId/progress')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('student')
  getCourseProgress(
    @Param('courseId') courseId: string,
    @Request() req: { user: User },
  ) {
    return this.enrollmentsService.getCourseProgress(req.user.id, courseId);
  }

  @Patch(':id/progress')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('student')
  @HttpCode(HttpStatus.OK)
  updateProgress(
    @Param('id') id: string,
    @Request() req: { user: User },
    @Body() dto: UpdateProgressDto,
  ) {
    return this.enrollmentsService.updateProgress(id, req.user.id, dto);
  }
}
