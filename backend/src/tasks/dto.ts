import { IsIn, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { TaskStatus } from './tasks.types';

const TASK_STATUSES: TaskStatus[] = ['open', 'in_progress', 'done'];

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  title!: string;

  @IsString()
  @IsOptional()
  description?: string;
}

export class UpdateTaskStatusDto {
  @IsIn(TASK_STATUSES)
  status!: TaskStatus;
}
