import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
  Patch,
  ParseIntPipe,
  Param,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiParam,
} from '@nestjs/swagger';
import { PaymentsService } from './payments.service.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../generated/prisma/client.js';
import { RegistrationTokenGuard } from '../auth/guards/registration-token.guard.js';
import { CreateMockPayPaymentDto } from './dto/create-mockpay-payment.dto.js';
import { MockPayWebhookDto } from './dto/mockpay-webhook.dto.js';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('my-obligations')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT)
  @ApiBearerAuth('access-token')
  @ApiOkResponse({
    description: 'Obligaciones económicas consultadas exitosamente.',
    schema: {
      example: [
        {
          id: 1,
          studentId: 10,
          academicPeriodId: 2,
          type: 'REGISTRATION',
          description: 'Pago de inscripción',
          amount: 50000,
          currency: 'COP',
          status: 'PAID',
          dueDate: '2026-12-15T00:00:00.000Z',
          payments: [
            {
              id: 1,
              amount: 50000,
              status: 'APPROVED',
              paymentMethod: 'BANK_TRANSFER',
              createdAt: '2026-12-10T15:30:00.000Z',
            },
          ],
        },
      ],
    },
  })
  @ApiOperation({
    summary: 'Consultar mis obligaciones económicas',
    description:
      'Obtiene las obligaciones económicas del estudiante autenticado, incluyendo sus pagos registrados.',
  })
  @ApiOkResponse({
    description: 'Obligaciones económicas consultadas exitosamente.',
  })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o no proporcionado.',
  })
  @ApiForbiddenResponse({
    description: 'El usuario no tiene permisos de estudiante.',
  })
  findMyObligations(@Req() req: any) {
    return this.paymentsService.findMyObligations(req.user.id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT)
  @ApiBearerAuth('access-token')
  @ApiCreatedResponse({
    description: 'Pago registrado exitosamente. Pendiente de verificación.',
    schema: {
      example: {
        message: 'Pago registrado exitosamente. Pendiente de verificación.',
        payment: {
          id: 1,
          studentId: 10,
          obligationId: 5,
          paymentMethod: 'BANK_TRANSFER',
          amount: 50000,
          reference: 'TRX-123456',
          status: 'PENDING',
        },
        remainingAmount: 50000,
      },
    },
  })
  @ApiOperation({
    summary: 'Registrar un pago manual',
    description:
      'Registra un pago manual para una obligación económica del estudiante autenticado. El pago queda pendiente de verificación.',
  })
  @ApiCreatedResponse({
    description: 'Pago registrado exitosamente.',
  })
  @ApiBadRequestResponse({
    description:
      'Los datos son inválidos o no se cumplen las condiciones para realizar el pago.',
  })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o no proporcionado.',
  })
  @ApiForbiddenResponse({
    description: 'El usuario no tiene permisos de estudiante.',
  })
  create(@Req() req: any, @Body() dto: CreatePaymentDto) {
    return this.paymentsService.create(req.user.id, dto);
  }

  @Post('mockpay')
  @UseGuards(RegistrationTokenGuard)
  @ApiBearerAuth('access-token')
  @ApiCreatedResponse({
    description: 'Intención de pago creada exitosamente.',
    schema: {
      example: {
        message: 'Intención de pago de inscripción creada exitosamente',
        paymentId: 15,
        transactionId: 'eb694434-b9cf-43e3-b3f3-9eaa2bf21eb4',
        checkoutUrl:
          'https://site-mock-payment.funvaltech.cloud/checkout/eb694434-b9cf-43e3-b3f3-9eaa2bf21eb4',
        amount: 50000,
        remainingAmount: 50000,
      },
    },
  })
  @ApiOperation({
    summary: 'Crear un pago de inscripción con MockPay',
    description:
      'Genera una intención de pago en MockPay para la obligación de inscripción del estudiante que se encuentra en proceso de registro. Requiere el token temporal de registro.',
  })
  @ApiCreatedResponse({
    description:
      'Intención de pago creada. Se devuelve la URL para completar el pago.',
  })
  @ApiBadRequestResponse({
    description:
      'La obligación no puede pagarse o los datos enviados son inválidos.',
  })
  @ApiUnauthorizedResponse({
    description: 'Token de registro inválido o no proporcionado.',
  })
  createMockPayPayment(@Req() req: any, @Body() dto: CreateMockPayPaymentDto) {
    return this.paymentsService.createRegistrationMockPayPayment(
      req.user.studentId,
      dto,
    );
  }

  @Post('mockpay/webhook')
  @ApiOperation({
    summary: 'Recibir notificaciones de MockPay',
    description:
      'Recibe las notificaciones de resultado de una transacción y actualiza el estado del pago y de la obligación correspondiente.',
  })
  @ApiCreatedResponse({
    description: 'Notificación procesada.',
  })
  @ApiBadRequestResponse({
    description:
      'La notificación contiene datos inválidos o no corresponde al pago registrado.',
  })
  processMockPayWebhook(@Body() dto: MockPayWebhookDto) {
    return this.paymentsService.processMockPayWebhook(dto);
  }

  @Get('registration-obligations')
  @UseGuards(RegistrationTokenGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Consultar obligaciones de inscripción',
    description:
      'Obtiene las obligaciones de inscripción y sus pagos para el estudiante que todavía está en proceso de registro. Requiere el token temporal de registro.',
  })
  @ApiOkResponse({
    description: 'Obligaciones de inscripción consultadas exitosamente.',
  })
  @ApiUnauthorizedResponse({
    description: 'Token de registro inválido o no proporcionado.',
  })
  findRegistrationObligations(@Req() req: any) {
    return this.paymentsService.findRegistrationObligations(req.user.studentId);
  }

  @Post('registration')
  @UseGuards(RegistrationTokenGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Registrar un pago manual de inscripción',
    description:
      'Registra un pago manual para la obligación de inscripción del estudiante en proceso de registro. El pago queda pendiente de verificación.',
  })
  @ApiCreatedResponse({
    description: 'Pago de inscripción registrado exitosamente.',
  })
  @ApiBadRequestResponse({
    description:
      'Los datos son inválidos o no se cumplen las condiciones para realizar el pago.',
  })
  @ApiUnauthorizedResponse({
    description: 'Token de registro inválido o no proporcionado.',
  })
  createRegistrationPayment(@Req() req: any, @Body() dto: CreatePaymentDto) {
    return this.paymentsService.createRegistrationPayment(
      req.user.studentId,
      dto,
    );
  }

  @Get('pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Consultar pagos pendientes',
    description:
      'Obtiene los pagos que están pendientes de verificación. Disponible para administradores y personal de recepción.',
  })
  @ApiOkResponse({
    description: 'Pagos pendientes consultados exitosamente.',
  })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o no proporcionado.',
  })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para consultar los pagos pendientes.',
  })
  findPendingPayments() {
    return this.paymentsService.findPendingPayments();
  }

  @Patch(':id/approve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Aprobar un pago',
    description:
      'Aprueba un pago pendiente y actualiza el estado de la obligación económica correspondiente.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del pago que se desea aprobar.',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({ description: 'Pago aprobado exitosamente.' })
  @ApiBadRequestResponse({
    description: 'El pago no se encuentra pendiente o no puede aprobarse.',
  })
  @ApiNotFoundResponse({ description: 'No se encontró el pago solicitado.' })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o no proporcionado.',
  })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para aprobar pagos.',
  })
  approvePayment(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.paymentsService.approvePayment(id, req.user.id);
  }

  @Patch(':id/reject')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Rechazar un pago',
    description:
      'Rechaza un pago pendiente y registra al usuario que realizó la verificación.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del pago que se desea rechazar.',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({ description: 'Pago rechazado exitosamente.' })
  @ApiBadRequestResponse({
    description: 'El pago no se encuentra pendiente o no puede rechazarse.',
  })
  @ApiNotFoundResponse({ description: 'No se encontró el pago solicitado.' })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o no proporcionado.',
  })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para rechazar pagos.',
  })
  rejectPayment(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.paymentsService.rejectPayment(id, req.user.id);
  }
}
