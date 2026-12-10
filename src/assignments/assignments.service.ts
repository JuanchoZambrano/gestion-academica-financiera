import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAssignmentDto } from './dto/create-assignment.dto.js';
import { UpdateAssignmentDto } from './dto/update-assignment.dto.js';

@Injectable()
export class AssignmentsService {
  constructor(private readonly prisma: PrismaService) {}

  //valido que al teacher le corresponda su propia clase y no la de otros
  private async validateTeacherGroup(groupId: number, userId: number) {
    const group = await this.prisma.classGroup.findUnique({
      where: { id: groupId },
      include: {
        teacher: true,
      },
    });

    if (!group) {
      throw new NotFoundException('Grupo académico no encontrado.');
    }

    if (group.teacher.userId !== userId) {
      throw new ForbiddenException(
        'No tienes permiso para administrar asignaciones de este grupo.',
      );
    }

    return group;
  }

  async create(userId: number, dto: CreateAssignmentDto) {
    await this.validateTeacherGroup(dto.groupId, userId);

    return this.prisma.assignment.create({
      data: {
        groupId: dto.groupId,
        title: dto.title,
        instructions: dto.instructions,
        dueDate: new Date(dto.dueDate),
      },
      include: {
        group: true,
      },
    });
  }

  async findAll() {
    return this.prisma.assignment.findMany({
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
                    email: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        publishedAt: 'desc',
      },
    });
  }

  async findOne(id: number) {
    const assignment = await this.prisma.assignment.findUnique({
      where: { id },
      include: {
        group: true,
      },
    });

    if (!assignment) {
      throw new NotFoundException('Asignación no encontrada.');
    }

    return assignment;
  }

  async update(id: number, userId: number, dto: UpdateAssignmentDto) {
    const assignment = await this.findOne(id);

    await this.validateTeacherGroup(assignment.groupId, userId);

    return this.prisma.assignment.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.instructions !== undefined && {
          instructions: dto.instructions,
        }),
        ...(dto.dueDate !== undefined && {
          dueDate: new Date(dto.dueDate),
        }),
      },
      include: {
        group: true,
      },
    });
  }

  async remove(id: number, userId: number) {
    const assignment = await this.findOne(id);

    await this.validateTeacherGroup(assignment.groupId, userId);

    return this.prisma.assignment.delete({
      where: { id },
    });
  }
}
