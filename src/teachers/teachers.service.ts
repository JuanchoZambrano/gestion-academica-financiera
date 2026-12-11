import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateTeacherDto } from './dto/update-teacher.dto.js';
import { UserStatus } from '../generated/prisma/client.js';

@Injectable()
export class TeachersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.teacher.findMany({
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            document: true,
            email: true,
            phone: true,
            status: true,
          },
        },
        groups: {
          select: {
            id: true,
            groupCode: true,
            classroom: true,
          },
        },
      },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(teacherId: number) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { id: teacherId },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            document: true,
            email: true,
            phone: true,
            status: true,
          },
        },
        groups: {
          select: {
            id: true,
            groupCode: true,
            classroom: true,
          },
        },
      },
    });

    if (!teacher) {
      throw new NotFoundException(`Profesor de ID ${teacherId} no encontrado.`);
    }

    return teacher;
  }

  async updateTeacher(teacherId: number, dto: UpdateTeacherDto) {
    await this.findOne(teacherId);

    const teacher = await this.prisma.teacher.update({
      where: { id: teacherId },
      data: {
        specialty: dto.specialty,
        hireDate: dto.hireDate ? new Date(dto.hireDate) : undefined,
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            document: true,
            email: true,
            phone: true,
            status: true,
          },
        },
      },
    });

    return {
      message: 'Información del docente actualizada exitosamente.',
      teacher,
    };
  }

  async remove(teacherId: number) {
    const teacher = await this.findOne(teacherId);

    await this.prisma.user.update({
      where: { id: teacher.userId },
      data: {
        status: UserStatus.INACTIVE,
      },
    });

    return {
      message: 'Docente desactivado exitosamente.',
    };
  }
}
