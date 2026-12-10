import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateScheduleDto } from './dto/create-schedule.dto.js';
import { UpdateScheduleDto } from './dto/update-schedule.dto.js';

@Injectable()
export class SchedulesService {
  constructor(private readonly prisma: PrismaService) {}

  private toTimeDate(time: string): Date {
    return new Date(`1970-01-01T${time}:00.000Z`);
  }

  private toTimeString(time: Date): string {
    return time.toISOString().slice(11, 16);
  }

  private timeRange(startTime: string, endTime: string) {
    if (endTime <= startTime) {
      throw new BadRequestException(
        'La hora de finalización debe ser posterior a la hora de inicio.',
      );
    }
  }

  private async validateGroup(groupId: number) {
    const group = await this.prisma.classGroup.findUnique({
      where: { id: groupId },
    });

    if (!group) {
      throw new NotFoundException('Grupo académico no encontrado');
    }
  }

  async create(dto: CreateScheduleDto) {
    await this.validateGroup(dto.groupId);
    this.timeRange(dto.startTime, dto.endTime);

    return this.prisma.schedule.create({
      data: {
        groupId: dto.groupId,
        weekDay: dto.weekDay,
        startTime: this.toTimeDate(dto.startTime),
        endTime: this.toTimeDate(dto.endTime),
      },
      include: {
        group: {
          include: {
            subject: true,
            period: true,
          },
        },
      },
    });
  }

  async findAll() {
    const schedules = await this.prisma.schedule.findMany({
      include: {
        group: {
          include: {
            subject: true,
            period: true,
            teacher: {
              include: {
                user: {
                  select: {
                    firstName: true,
                    lastName: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: [{ weekDay: 'asc' }, { startTime: 'asc' }],
    });

    return schedules.map((schedule) => ({
      ...schedule,
      startTime: this.toTimeString(schedule.startTime),
      endTime: this.toTimeString(schedule.endTime),
    }));
  }

  async findOne(id: number) {
    const schedule = await this.prisma.schedule.findUnique({
      where: { id },
      include: {
        group: {
          include: {
            subject: true,
            period: true,
          },
        },
      },
    });

    if (!schedule) {
      throw new NotFoundException('Horario no encontrado');
    }

    return {
      ...schedule,
      startTime: this.toTimeString(schedule.startTime),
      endTime: this.toTimeString(schedule.endTime),
    };
  }

  async update(id: number, dto: UpdateScheduleDto) {
    const currentSchedule = await this.prisma.schedule.findUnique({
      where: { id },
    });

    if (!currentSchedule) {
      throw new NotFoundException('Horario no encontrado');
    }

    const groupId = dto.groupId ?? currentSchedule.groupId;
    const startTime =
      dto.startTime ?? this.toTimeString(currentSchedule.startTime);
    const endTime = dto.endTime ?? this.toTimeString(currentSchedule.endTime);

    if (dto.groupId !== undefined) {
      await this.validateGroup(groupId);
    }

    this.timeRange(startTime, endTime);

    return this.prisma.schedule.update({
      where: { id },
      data: {
        ...(dto.groupId !== undefined && { groupId }),
        ...(dto.weekDay !== undefined && { weekDay: dto.weekDay }),
        ...(dto.startTime !== undefined && {
          startTime: this.toTimeDate(dto.startTime),
        }),
        ...(dto.endTime !== undefined && {
          endTime: this.toTimeDate(dto.endTime),
        }),
      },
      include: {
        group: {
          include: {
            subject: true,
            period: true,
          },
        },
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.schedule.delete({
      where: { id },
    });
  }
}
