import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaskDto, UpdateTaskStatusDto } from './dto';
import { Task, TaskStatus } from './tasks.types';

@Injectable()
export class TasksService {
  private readonly tasks: Task[] = [];
  private nextId = 1;

  findAll(status?: TaskStatus): Task[] {
    if (!status) {
      return this.tasks;
    }

    return this.tasks.filter((task) => task.status === status);
  }

  findOne(id: number): Task {
    const task = this.tasks.find((item) => item.id === id);
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  create(dto: CreateTaskDto): Task {
    const task: Task = {
      id: this.nextId++,
      title: dto.title,
      description: dto.description ?? '',
      status: 'open',
      createdAt: new Date().toISOString()
    };

    this.tasks.push(task);
    return task;
  }

  updateStatus(id: number, dto: UpdateTaskStatusDto): Task {
    const task = this.findOne(id);
    task.status = dto.status;
    return task;
  }

  remove(id: number): void {
    const index = this.tasks.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException('Task not found');
    }

    this.tasks.splice(index, 1);
  }
}
