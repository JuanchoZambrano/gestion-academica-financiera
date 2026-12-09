import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { ObligationStatus, ObligationType, PaymentStatus } from '../generated/prisma/enums.js';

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
}
