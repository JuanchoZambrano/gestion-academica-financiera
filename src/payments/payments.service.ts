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
  PaymentMethod,
  PaymentStatus,
} from '../generated/prisma/client.js';
import { CreateMockPayPaymentDto } from './dto/create-mockpay-payment.dto.js';
import { MockPayService } from './mockpay.service.js';
import { MockPayWebhookDto } from './dto/mockpay-webhook.dto.js';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mockPayService: MockPayService,
  ) {}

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

  async createRegistrationMockPayPayment(
    studentId: number,
    dto: CreateMockPayPaymentDto,
  ) {
    const obligation = await this.prisma.economicObligation.findFirst({
      where: {
        studentId,
        id: dto.obligationId,
        type: ObligationType.REGISTRATION,
      },
    });

    if (!obligation) {
      throw new NotFoundException('Obligación de inscripción no encontrada');
    }

    if (obligation.status === ObligationStatus.PAID) {
      throw new BadRequestException('Esta obligación ya está pagada');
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
        'Ya existe un pago pendiente para esta obligación',
      );
    }

    const approvedPayments = await this.prisma.payment.aggregate({
      where: {
        obligationId: obligation.id,
        studentId,
        status: PaymentStatus.APPROVED,
      },
      _sum: { amount: true },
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
        paymentMethod: PaymentMethod.ONLINE_GATEWAY,
        amount: dto.amount,
        status: PaymentStatus.PENDING,
      },
    });

    let mockPayIntent;

    try {
      mockPayIntent = await this.mockPayService.createPaymentIntention(
        dto.amount,
        payment.id,
      );
    } catch (error) {
      await this.prisma.payment.delete({
        where: { id: payment.id },
      });
      throw error;
    }

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        reference: mockPayIntent.transactionId,
      },
    });

    return {
      message: 'Intención de pago de inscripción creada exitosamente',
      paymentId: payment.id,
      transactionId: mockPayIntent.transactionId,
      checkoutUrl: mockPayIntent.checkoutUrl,
      amount: dto.amount,
      remainingAmount,
    };
  }

  async createMockPayPayment(userId: number, dto: CreateMockPayPaymentDto) {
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
        'Ya existe un pago pendiente para esta obligación',
      );
    }

    const approvedPayments = await this.prisma.payment.aggregate({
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
        paymentMethod: PaymentMethod.ONLINE_GATEWAY,
        amount: dto.amount,
        status: PaymentStatus.PENDING,
      },
    });

    let mockPayIntent;

    try {
      mockPayIntent = await this.mockPayService.createPaymentIntention(
        dto.amount,
        payment.id,
      );
    } catch (error) {
      await this.prisma.payment.delete({
        where: { id: payment.id },
      });

      throw error;
    }

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        reference: mockPayIntent.transactionId,
      },
    });

    return {
      message: 'Intención de pago creada exitosamente',
      paymentId: payment.id,
      transactionId: mockPayIntent.transactionId,
      checkoutUrl: mockPayIntent.checkoutUrl,
      amount: dto.amount,
      remainingAmount,
    };
  }

  async processMockPayWebhook(dto: MockPayWebhookDto) {
    return this.prisma.$transaction(async (tx) => {
      const paymentId = Number(dto.metadata.order_id);

      if (!Number.isSafeInteger(paymentId) || paymentId <= 0) {
        throw new BadRequestException('ID de pago inválido');
      }

      const payment = await tx.payment.findUnique({
        where: { id: paymentId },
        include: {
          obligation: true,
        },
      });

      if (!payment) {
        throw new NotFoundException('Pago local no encontrado');
      }

      if (
        payment.reference !== dto.id ||
        payment.paymentMethod !== PaymentMethod.ONLINE_GATEWAY
      ) {
        throw new BadRequestException(
          'La transacción no corresponde al pago registrado',
        );
      }

      if (
        Number(payment.amount) !== dto.amount ||
        payment.obligation.currency !== dto.currency
      ) {
        throw new BadRequestException(
          'El monto o la moneda de la transacción no coinciden',
        );
      }

      const isSuccessful = dto.event === 'payment.succeeded';

      if (
        (isSuccessful && dto.status !== 'SUCCEEDED') ||
        (!isSuccessful && dto.status !== 'FAILED')
      ) {
        throw new BadRequestException(
          'El evento y el estado de la transacción no coinciden',
        );
      }

      const expectedStatus = isSuccessful
        ? PaymentStatus.APPROVED
        : PaymentStatus.REJECTED;

      if (payment.status === expectedStatus) {
        return {
          message: 'La notificación ya había sido procesada',
          paymentId: payment.id,
          status: payment.status,
        };
      }

      if (payment.status !== PaymentStatus.PENDING) {
        throw new BadRequestException(
          'El pago ya fue procesado con un resultado diferente',
        );
      }

      const now = new Date();

      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: expectedStatus,
          verifiedAt: now,
          paymentDate: isSuccessful ? now : null,
        },
      });

      if (isSuccessful) {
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
          message: 'Pago confirmado exitosamente',
          paymentId: payment.id,
          status: expectedStatus,
          totalPaid,
          remainingAmount: obligationAmount - totalPaid,
          obligationStatus: newStatus,
        };
      }

      return {
        message: 'El pago fue rechazado por MockPay',
        paymentId: payment.id,
        status: expectedStatus,
        failureReason: dto.failure_reason ?? null,
      };
    });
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
