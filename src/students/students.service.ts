import { Injectable } from '@nestjs/common';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  ObligationStatus,
  ObligationType,
  PaymentStatus,
  UserRole,
  UserStatus,
} from '../generated/prisma/client.js';

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.student.findMany({
      select: {
        id: true,
        enrollmentCode: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            document: true,
            email: true,
            phone: true,
            status: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        id: 'desc',
      },
    });
  }

  async findOne(id: number) {
    const student = await this.prisma.student.findUnique({
      where: { id },
      select: {
        id: true,
        enrollmentCode: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            document: true,
            email: true,
            phone: true,
            status: true,
            createdAt: true,
          },
        },
        obligations: {
          select: {
            id: true,
            type: true,
            description: true,
            amount: true,
            issuedAt: true,
            dueDate: true,
            status: true,
            payments: {
              select: {
                id: true,
                amount: true,
                paymentMethod: true,
                status: true,
                reference: true,
                paymentDate: true,
              },
            },
          },
        },
      },
    });

    if (!student) {
      throw new NotFoundException(`Estudiante de ID: ${id} no encontrado`);
    }

    return student;
  }

  async findPendingStudents() {
    return this.prisma.student.findMany({
      where: {
        user: {
          is: {
            status: UserStatus.PENDING,
            role: UserRole.STUDENT,
          },
        },
      },
      select: {
        id: true,
        enrollmentCode: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            document: true,
            email: true,
            status: true,
            role: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        id: 'desc',
      },
    });
  }

  async approveStudent(studentId: number) {
    return this.prisma.$transaction(async (tx) => {
      const student = await tx.student.findUnique({
        where: { id: studentId },
        include: {
          user: true,
          obligations: {
            where: {
              type: ObligationType.REGISTRATION,
            },
            include: {
              payments: {
                where: {
                  status: PaymentStatus.APPROVED,
                },
              },
            },
          },
        },
      });

      if (!student) {
        throw new NotFoundException('Estudiante no encontrado');
      }

      if (student.user.status !== UserStatus.PENDING) {
        throw new BadRequestException(
          'El estudiante no está pendiente de aprobación',
        );
      }

      if (student.obligations.length === 0) {
        throw new BadRequestException(
          'El estudiante no tiene una obligación de inscripción',
        );
      }

      for (const obligation of student.obligations) {
        const paidAmount = obligation.payments.reduce(
          (total, payment) => total + Number(payment.amount),
          0,
        );

        if (paidAmount < Number(obligation.amount)) {
          throw new BadRequestException(
            'El estudiante todavía tiene pagos de inscripción pendientes',
          );
        }
      }

      await tx.economicObligation.updateMany({
        where: {
          studentId,
          type: ObligationType.REGISTRATION,
        },
        data: {
          status: ObligationStatus.PAID,
        },
      });

      await tx.user.update({
        where: { id: student.userId },
        data: {
          status: UserStatus.ACTIVE,
        },
      });

      return {
        message: 'Estudiante aprobado exitosamente',
        studentId,
        userId: student.userId,
        status: UserStatus.ACTIVE,
      };
    });
  }
}
