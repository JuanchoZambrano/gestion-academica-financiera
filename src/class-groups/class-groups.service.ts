import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateClassGroupDto } from './dto/create-class-group.dto.js';
import { UpdateClassGroupDto } from './dto/update-class-group.dto.js';

@Injectable()
export class ClassGroupsService {
  constructor(private readonly prisma: PrismaService) {}

  private async validateRelations(dto: {
    subjectId?: number;
    periodId?: number;
    teacherId?: number;
  }) {
    if (dto.subjectId !== undefined) {
      const subject = await this.prisma.subject.findUnique({
        where: { id: dto.subjectId },
      });

      if (!subject) {
        throw new NotFoundException('Asignatura no encontrada');
      }
    }

    if (dto.periodId !== undefined) {
      const period = await this.prisma.academicPeriod.findUnique({
        where: { id: dto.periodId },
      });

      if (!period) {
        throw new NotFoundException('Período académico no encontrado');
      }
    }

    if (dto.teacherId !== undefined) {
      const teacher = await this.prisma.teacher.findUnique({
        where: { id: dto.teacherId },
      });

      if (!teacher) {
        throw new NotFoundException('Docente no encontrado');
      }
    }
  }

  async create(dto: CreateClassGroupDto) {
    await this.validateRelations(dto);

    const existingGroup = await this.prisma.classGroup.findUnique({
      where: {
        periodId_groupCode: {
          periodId: dto.periodId,
          groupCode: dto.groupCode,
        },
      },
    });

    if (existingGroup) {
      throw new ConflictException(
        'Ya existe un grupo con ese código en el período académico.',
      );
    }

    return this.prisma.classGroup.create({
      data: dto,
      include: {
        subject: true,
        period: true,
        teacher: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.classGroup.findMany({
      include: {
        subject: true,
        period: true,
        teacher: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: {
        id: 'asc',
      },
    });
  }

  async findOne(id: number) {
    const group = await this.prisma.classGroup.findUnique({
      where: { id },
      include: {
        subject: true,
        period: true,
        teacher: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!group) {
      throw new NotFoundException('Grupo académico no encontrado');
    }

    return group;
  }

  async update(id: number, dto: UpdateClassGroupDto) {
    await this.findOne(id);
    await this.validateRelations(dto);

    const currentGroup = await this.prisma.classGroup.findUniqueOrThrow({
      where: { id },
      select: {
        periodId: true,
        groupCode: true,
      },
    });

    const periodId = dto.periodId ?? currentGroup.periodId;
    const groupCode = dto.groupCode ?? currentGroup.groupCode;

    const existingGroup = await this.prisma.classGroup.findUnique({
      where: {
        periodId_groupCode: {
          periodId,
          groupCode,
        },
      },
    });

    if (existingGroup && existingGroup.id !== id) {
      throw new ConflictException(
        'Ya existe un grupo con ese código en el período académico.',
      );
    }

    return this.prisma.classGroup.update({
      where: { id },
      data: dto,
      include: {
        subject: true,
        period: true,
        teacher: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.classGroup.delete({
      where: { id },
    });
  }
}
