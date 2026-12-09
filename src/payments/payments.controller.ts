import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PaymentsService } from './payments.service.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../generated/prisma/enums.js';
import { RegistrationTokenGuard } from '../auth/guards/registration-token.guard.js';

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
}
