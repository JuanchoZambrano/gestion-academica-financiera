import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller.js';
import { PaymentsService } from './payments.service.js';
import { AuthModule } from '../auth/auth.module.js';
import { RegistrationTokenGuard } from '../auth/guards/registration-token.guard.js';

@Module({
  imports: [AuthModule],
  controllers: [PaymentsController],
  providers: [PaymentsService, RegistrationTokenGuard],
})
export class PaymentsModule {}
