import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import {
  ObligationStatus,
  ObligationType,
  PaymentStatus,
} from '../generated/prisma/enums.js';

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findMyObligations(userId: number) {
    const student = await this.prisma.student.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!student) {
      throw new NotFoundException('Estudiante no encontrado');
    }

    return this.prisma.economicObligation.findMany({
      where: { studentId: student.id },
      include: {
        payments: {
          select: {
            id: true,
            amount: true,
            status: true,
            paymentMethod: true,
            createdAt: true,
          },
        },
      },
      orderBy: { dueDate: 'asc' },
    });
  }

  async create(userId: number, dto: CreatePaymentDto) {
    const student = await this.prisma.student.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!student) {
      throw new NotFoundException('Estudiante no encontrado');
    }

    const obligation = await this.prisma.economicObligation.findFirst({
      where: {
        id: dto.obligationId,
        studentId: student.id,
      },
    });

    if (!obligation) {
      throw new NotFoundException('Obligación no encontrada');
    }

    if (obligation.status === ObligationStatus.PAID) {
      throw new BadRequestException('Esta obligación ya está pagada');
    }

    const pendingPayment = await this.prisma.payment.findFirst({
      where: {
        obligationId: obligation.id,
        studentId: student.id,
        status: PaymentStatus.PENDING,
      },
    });

    if (pendingPayment) {
      throw new BadRequestException(
        'Ya existe un pago pendiente de verificación para esta obligación',
      );
    }

    const approvedPayments = await this.prisma.payment.aggregate({
      //Calculo de pagos anteriores que son aprobados
      where: {
        obligationId: obligation.id,
        studentId: student.id,
        status: PaymentStatus.APPROVED,
      },
      _sum: {
        amount: true,
      },
    });

    const paidAmount = Number(approvedPayments._sum.amount ?? 0);

    const remainingAmount = Number(obligation.amount) - paidAmount;

    if (dto.amount > remainingAmount) {
      throw new BadRequestException(
        `El valor del pago supera el saldo pendiente: ${remainingAmount}`,
      );
    }

    const payment = await this.prisma.payment.create({
      data: {
        studentId: student.id,
        obligationId: obligation.id,
        paymentMethod: dto.paymentMethod,
        amount: dto.amount,
        reference: dto.reference,
        status: PaymentStatus.PENDING,
      },
    });

    return {
      message: 'Pago registrado exitosamente. Pendiente de verificación.',
      payment,
      remainingAmount,
    };
  }

  async findRegistrationObligations(studentId: number) {
    return this.prisma.economicObligation.findMany({
      where: {
        studentId,
        type: ObligationType.REGISTRATION,
      },
      include: {
        payments: {
          select: {
            id: true,
            amount: true,
            status: true,
            paymentMethod: true,
            reference: true,
          },
        },
      },
      orderBy: {
        dueDate: 'asc',
      },
    });
  }

  async createRegistrationPayment(studentId: number, dto: CreatePaymentDto) {
    const obligation = await this.prisma.economicObligation.findFirst({
      where: {
        id: dto.obligationId,
        studentId,
        type: ObligationType.REGISTRATION,
      },
    });

    if (!obligation) {
      throw new NotFoundException('Obligación de inscripción no encontrada');
    }

    if (obligation.status === ObligationStatus.PAID) {
      throw new BadRequestException('La inscripción ya está pagada');
    }

    const pendingPayment = await this.prisma.payment.findFirst({
      where: {
        obligationId: obligation.id,
        studentId,
        status: PaymentStatus.PENDING,
      },
    });

    if (pendingPayment) {
      throw new BadRequestException(
        'Ya existe un pago pendiente de verificación para esta inscripción',
      );
    }

    const approvedPayments = await this.prisma.payment.aggregate({
      where: {
        obligationId: obligation.id,
        studentId,
        status: PaymentStatus.APPROVED,
      },
      _sum: {
        amount: true,
      },
    });

    const paidAmount = Number(approvedPayments._sum.amount ?? 0);

    const remainingAmount = Number(obligation.amount) - paidAmount;

    if (dto.amount > remainingAmount) {
      throw new BadRequestException(
        `El valor del pago supera el saldo pendiente: ${remainingAmount}`,
      );
    }

    const payment = await this.prisma.payment.create({
      data: {
        studentId,
        obligationId: obligation.id,
        paymentMethod: dto.paymentMethod,
        amount: dto.amount,
        reference: dto.reference,
        status: PaymentStatus.PENDING,
      },
    });

    return {
      message:
        'Pago de inscripción registrado exitosamente. Pendiente de verificación.',
      payment,
      remainingAmount,
    };
  }

  async findPendingPayments() {
    return this.prisma.payment.findMany({
      where: {
        status: PaymentStatus.PENDING,
      },
      include: {
        student: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                document: true,
                email: true,
              },
            },
          },
        },
        obligation: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  async approvePayment(paymentId: number, verifierId: number) {
    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({
        where: { id: paymentId },
        include: {
          obligation: true,
        },
      });

      if (!payment) {
        throw new NotFoundException('Pago no encontrado');
      }

      if (payment.status !== PaymentStatus.PENDING) {
        throw new BadRequestException('Este pago ya fue verificado');
      }

      const now = new Date();

      await tx.payment.update({
        where: { id: paymentId },
        data: {
          status: PaymentStatus.APPROVED,
          verifiedById: verifierId,
          verifiedAt: now,
          paymentDate: now,
        },
      });

      const approvedPayments = await tx.payment.aggregate({
        where: {
          obligationId: payment.obligationId,
          status: PaymentStatus.APPROVED,
        },
        _sum: {
          amount: true,
        },
      });

      const totalPaid = Number(approvedPayments._sum.amount ?? 0);

      const obligationAmount = Number(payment.obligation.amount);

      if (totalPaid > obligationAmount) {
        throw new BadRequestException(
          'El total de pagos aprobados supera el valor de la obligación',
        );
      }

      const newStatus =
        totalPaid >= obligationAmount
          ? ObligationStatus.PAID
          : ObligationStatus.PARTIAL;

      await tx.economicObligation.update({
        where: { id: payment.obligationId },
        data: {
          status: newStatus,
        },
      });

      return {
        message: 'Pago aprobado exitosamente',
        paymentId,
        totalPaid,
        remainingAmount: obligationAmount - totalPaid,
        obligationStatus: newStatus,
      };
    });
  }

  async rejectPayment(paymentId: number, verifierId: number) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment) {
      throw new NotFoundException('Pago no encontrado');
    }

    if (payment.status !== PaymentStatus.PENDING) {
      throw new BadRequestException('Este pago ya fue verificado');
    }

    const rejectedPayment = await this.prisma.payment.update({
      where: { id: paymentId },
      data: {
        status: PaymentStatus.REJECTED,
        verifiedById: verifierId,
        verifiedAt: new Date(),
      },
    });

    return {
      message: 'Pago rechazado exitosamente',
      payment: rejectedPayment,
    };
  }
}
