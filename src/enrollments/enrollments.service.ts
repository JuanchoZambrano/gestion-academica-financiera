import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto.js';

@Injectable()
export class EnrollmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateEnrollmentDto) {
    return this.prisma.$transaction(async (tx) => {
      const student = await tx.student.findUnique({
        where: { userId },
        include: {
          user: true,
        },
      });

      if (!student) {
        throw new NotFoundException(
          'No se encontró el estudiante asociado al usuario.',
        );
      }

      if (student.user.status !== 'ACTIVE') {
        throw new ForbiddenException('El estudiante no se encuentra activo.');
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const overdueObligation = await tx.economicObligation.findFirst({
        where: {
          studentId: student.id,
          OR: [
            { status: 'OVERDUE' },
            {
              status: {
                in: ['PENDING', 'PARTIAL'],
              },
              dueDate: {
                lt: today,
              },
            },
          ],
        },
      });

      if (overdueObligation) {
        throw new ForbiddenException(
          'No puedes matricularte porque tienes obligaciones financieras vencidas.',
        );
      }

      const group = await tx.classGroup.findUnique({
        where: { id: dto.groupId },
        include: {
          subject: true,
          period: true,
          schedules: true,
        },
      });

      if (!group) {
        throw new NotFoundException('Grupo académico no encontrado.');
      }

      if (group.period.status !== 'ACTIVE') {
        throw new BadRequestException(
          'No puedes matricularte en un grupo cuyo período no está activo.',
        );
      }

      const existingEnrollment = await tx.enrollment.findUnique({
        where: {
          studentId_groupId: {
            studentId: student.id,
            groupId: group.id,
          },
        },
      });

      if (existingEnrollment) {
        throw new BadRequestException(
          'Ya existe una matrícula para este grupo.',
        );
      }

      const currentEnrollments = await tx.enrollment.findMany({
        where: {
          studentId: student.id,
          status: 'ACTIVE',
          group: {
            periodId: group.periodId,
          },
        },
        include: {
          group: {
            include: {
              subject: true,
              schedules: true,
            },
          },
        },
      });

      const sameSubject = currentEnrollments.some(
        (enrollment) => enrollment.group.subjectId === group.subjectId,
      );

      if (sameSubject) {
        throw new BadRequestException(
          'Ya estás matriculado en otro grupo de esta materia durante el mismo período.',
        );
      }

      const currentCredits = currentEnrollments.reduce(
        (total, enrollment) => total + enrollment.group.subject.credits,
        0,
      );

      const totalCredits = currentCredits + group.subject.credits;

      if (totalCredits > group.period.maxCredits) {
        throw new BadRequestException(
          `La matrícula supera el límite de créditos del período. Créditos actuales: ${currentCredits}. Créditos del grupo: ${group.subject.credits}. Límite: ${group.period.maxCredits}.`,
        );
      }

      const enrolledStudents = await tx.enrollment.count({
        where: {
          groupId: group.id,
          status: 'ACTIVE',
        },
      });

      if (enrolledStudents >= group.maxCapacity) {
        throw new BadRequestException(
          'El grupo ya alcanzó su capacidad máxima.',
        );
      }

      for (const currentEnrollment of currentEnrollments) {
        for (const existingSchedule of currentEnrollment.group.schedules) {
          for (const newSchedule of group.schedules) {
            if (existingSchedule.weekDay !== newSchedule.weekDay) {
              continue;
            }

            const existingStart = existingSchedule.startTime.getTime();
            const existingEnd = existingSchedule.endTime.getTime();
            const newStart = newSchedule.startTime.getTime();
            const newEnd = newSchedule.endTime.getTime();

            const overlaps = newStart < existingEnd && existingStart < newEnd;

            if (overlaps) {
              throw new BadRequestException(
                `Existe un cruce de horarios el día ${newSchedule.weekDay}.`,
              );
            }
          }
        }
      }

      return tx.enrollment.create({
        data: {
          studentId: student.id,
          groupId: group.id,
        },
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
          group: {
            include: {
              subject: true,
              period: true,
              schedules: true,
            },
          },
        },
      });
    });
  }

  async findMyEnrollments(userId: number) {
    const student = await this.prisma.student.findUnique({
      where: { userId },
    });

    if (!student) {
      throw new NotFoundException(
        'No se encontró el estudiante asociado al usuario.',
      );
    }

    return this.prisma.enrollment.findMany({
      where: {
        studentId: student.id,
      },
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
            schedules: true,
          },
        },
      },
      orderBy: {
        enrolledAt: 'desc',
      },
    });
  }

  async findByGroup(groupId: number) {
    const group = await this.prisma.classGroup.findUnique({
      where: { id: groupId },
    });

    if (!group) {
      throw new NotFoundException('Grupo académico no encontrado.');
    }

    return this.prisma.enrollment.findMany({
      where: {
        groupId,
        status: 'ACTIVE',
      },
      include: {
        student: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
                document: true,
              },
            },
          },
        },
        group: {
          include: {
            subject: true,
            period: true,
          },
        },
      },
      orderBy: {
        enrolledAt: 'asc',
      },
    });
  }
}
