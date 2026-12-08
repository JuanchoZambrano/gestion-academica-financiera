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
  
  async approveStudent(id: number) {
    return this.prisma.$transaction(async (tx) => {
      const student = await tx.student.findUnique({
        where: { id },
        select: {
          id: true,
          user: {
            select: {
              id: true,
              status: true,
            },
          },
        },
      });

      if (!student) {
        throw new NotFoundException(`Estudiante de ID: ${id} no encontrado.`);
      }

      if (student.user.status !== UserStatus.PENDING) {
        throw new BadRequestException(
          'El estudiante no está pendiente por aprobar.',
        );
      }

      const obligations = await tx.economicObligation.aggregate({
        where: {
          studentId: id,
          type: ObligationType.REGISTRATION,
        },
        _sum: {
          amount: true,
        },
      });

      const requiredAmount = obligations._sum.amount;

      if (!requiredAmount) {
        throw new BadRequestException(
          'El estudiante no tiene una deuda a pagar.',
        );
      }

      const payments = await tx.payment.aggregate({
        where: {
          studentId: id,
          status: PaymentStatus.APPROVED,
          obligation: {
            is: {
              type: ObligationType.REGISTRATION,
            },
          },
        },
        _sum: {
          amount: true,
        },
      });

      const paidAmount = payments._sum.amount;

      if (!paidAmount || paidAmount.lessThan(requiredAmount)) {
        throw new BadRequestException(
          'El pago del registro no se completó o es incorrecto.',
        );
      }

      await tx.economicObligation.updateMany({
        where: {
          studentId: id,
          type: ObligationType.REGISTRATION,
        },
        data: {
          status: ObligationStatus.PAID,
        },
      });

      await tx.user.update({
        where: {
          id: student.user.id,
        },
        data: {
          status: UserStatus.ACTIVE,
        },
      });

      return {
        message: 'Estudiante aprobado exitosamente!',
        studentId: id,
      };
    });
  }
}
