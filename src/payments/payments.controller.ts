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
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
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
@ApiBearerAuth('access-token')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('my-obligations')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT)
  findMyObligations(@Req() req: any) {
    return this.paymentsService.findMyObligations(req.user.id); //Si o si se usa el id del token
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT)
  create(@Req() req: any, @Body() dto: CreatePaymentDto) {
    return this.paymentsService.create(req.user.id, dto);
  }

  @Post('mockpay')
  @UseGuards(RegistrationTokenGuard)
  createMockPayPayment(@Req() req: any, @Body() dto: CreateMockPayPaymentDto) {
    return this.paymentsService.createRegistrationMockPayPayment(
      req.user.studentId,
      dto,
    );
  }

  @Post('mockpay/webhook')
  processMockPayWebhook(@Body() dto: MockPayWebhookDto) {
    console.log('Webhook de MockPay recibido:', dto);
    return this.paymentsService.processMockPayWebhook(dto);
  }

  @Get('registration-obligations')
  @UseGuards(RegistrationTokenGuard)
  findRegistrationObligations(@Req() req: any) {
    return this.paymentsService.findRegistrationObligations(req.user.studentId);
  }

  @Post('registration')
  @UseGuards(RegistrationTokenGuard)
  createRegistrationPayment(@Req() req: any, @Body() dto: CreatePaymentDto) {
    return this.paymentsService.createRegistrationPayment(
      req.user.studentId,
      dto,
    );
  }

  @Get('pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  findPendingPayments() {
    return this.paymentsService.findPendingPayments();
  }

  @Patch(':id/approve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  approvePayment(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.paymentsService.approvePayment(id, req.user.id);
  }

  @Patch(':id/reject')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  rejectPayment(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.paymentsService.rejectPayment(id, req.user.id);
  }
}
