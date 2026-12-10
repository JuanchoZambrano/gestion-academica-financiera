import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateSubmissionDto } from './dto/create-submission.dto.js';
import { GradeSubmissionDto } from './dto/grade-submission.dto.js';

@Injectable()
export class SubmissionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateSubmissionDto) {
    const textResponse = dto.textResponse?.trim();
    const fileUrl = dto.fileUrl?.trim();

    if (!textResponse && !fileUrl) {
      throw new BadRequestException(
        'Debes proporcionar una respuesta escrita o un archivo.',
      );
    }

    const student = await this.prisma.student.findUnique({
      where: { userId },
    });

    if (!student) {
      throw new NotFoundException('Estudiante no encontrado.');
    }

    const assignment = await this.prisma.assignment.findUnique({
      where: { id: dto.assignmentId },
      include: { group: true },
    });

    if (!assignment) {
      throw new NotFoundException('Asignación no encontrada.');
    }

    const enrollment = await this.prisma.enrollment.findFirst({
      where: {
        studentId: student.id,
        groupId: assignment.groupId,
        status: 'ACTIVE',
      },
    });

    if (!enrollment) {
      throw new ForbiddenException(
        'No estás matriculado en el grupo de esta asignación.',
      );
    }

    const existingSubmission = await this.prisma.submission.findUnique({
      where: {
        assignmentId_studentId: {
          assignmentId: dto.assignmentId,
          studentId: student.id,
        },
      },
    });

    if (existingSubmission) {
      throw new ConflictException(
        'Ya has realizado una entrega para esta asignación.',
      );
    }

    return this.prisma.submission.create({
      data: {
        assignmentId: dto.assignmentId,
        studentId: student.id,
        textResponse: textResponse || null,
        fileUrl: fileUrl || null,
      },
      include: {
        assignment: true,
      },
    });
  }

  async findMySubmissions(userId: number) {
    const student = await this.prisma.student.findUnique({
      where: { userId },
    });

    if (!student) {
      throw new NotFoundException('Estudiante no encontrado.');
    }

    return this.prisma.submission.findMany({
      where: { studentId: student.id },
      include: {
        assignment: {
          include: {
            group: {
              include: {
                subject: true,
              },
            },
          },
        },
      },
      orderBy: { submittedAt: 'desc' },
    });
  }

  async findByAssignment(assignmentId: number, userId: number) {
    const assignment = await this.prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: {
        group: {
          include: {
            teacher: true,
          },
        },
      },
    });

    if (!assignment) {
      throw new NotFoundException('Asignación no encontrada.');
    }

    if (assignment.group.teacher.userId !== userId) {
      throw new ForbiddenException(
        'No tienes permiso para consultar las entregas de este grupo.',
      );
    }

    return this.prisma.submission.findMany({
      where: { assignmentId },
      include: {
        student: {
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
      orderBy: { submittedAt: 'desc' },
    });
  }

  async grade(submissionId: number, userId: number, dto: GradeSubmissionDto) {
    const submission = await this.prisma.submission.findUnique({
      where: { id: submissionId },
      include: {
        assignment: {
          include: {
            group: {
              include: {
                teacher: true,
              },
            },
          },
        },
      },
    });

    if (!submission) {
      throw new NotFoundException('Entrega no encontrada.');
    }

    if (submission.assignment.group.teacher.userId !== userId) {
      throw new ForbiddenException(
        'No tienes permiso para calificar entregas de este grupo.',
      );
    }

    return this.prisma.submission.update({
      where: { id: submissionId },
      data: {
        grade: dto.grade,
      },
      include: {
        assignment: true,
        student: {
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
}
