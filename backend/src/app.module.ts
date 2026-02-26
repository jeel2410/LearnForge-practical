import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ScheduleModule } from "@nestjs/schedule";
import { APP_FILTER, APP_GUARD, APP_PIPE } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { User } from "./users/user.entity";
import { Course } from "./courses/entities/course.entity";
import { Lesson } from "./courses/entities/lesson.entity";
import { Enrollment } from "./enrollments/entities/enrollment.entity";
import { UsersModule } from "./users/users.module";
import { AuthModule } from "./auth/auth.module";
import { CoursesModule } from "./courses/courses.module";
import { EnrollmentsModule } from "./enrollments/enrollments.module";
import { HttpExceptionFilter } from "./common/filters/http-exception.filter";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: "sqlite",
        database: configService.get<string>("DB_PATH", "db.sqlite"),
        entities: [User, Course, Lesson, Enrollment],
        synchronize: true,
        logging: configService.get<string>("NODE_ENV") !== "production",
      }),
    }),

    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([{ ttl: 600000000, limit: 10000 }]),
    UsersModule,
    AuthModule,
    CoursesModule,
    EnrollmentsModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,    // 409 if any student is enrolled in this course

      }),
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {}
