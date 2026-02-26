import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class CreateLessonDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @IsInt()
  @Min(1)
  order: number;

  @IsInt()
  @Min(1)
  durationSeconds: number;
}
