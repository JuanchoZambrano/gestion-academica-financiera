import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../generated/prisma/client.js';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto.js';
import { EnrollmentsService } from './enrollments.service.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    role: UserRole;
  };
}

@ApiTags('Enrollments')
@ApiBearerAuth('access-token')
@Controller('enrollments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Post()
  @Roles(UserRole.STUDENT)
  @ApiOperation({
    summary: 'Matricular al estudiante en un grupo académico',
  })
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateEnrollmentDto) {
    return this.enrollmentsService.create(req.user.id, dto);
  }

  @Get('my')
  @Roles(UserRole.STUDENT)
  @ApiOperation({
    summary: 'Consultar las matrículas del estudiante autenticado',
  })
  findMyEnrollments(@Req() req: AuthenticatedRequest) {
    return this.enrollmentsService.findMyEnrollments(req.user.id);
  }

  @Get('group/:groupId')
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Consultar los estudiantes matriculados en un grupo',
  })
  @ApiParam({
    name: 'groupId',
    description: 'ID del grupo académico',
    example: 1,
    type: Number,
  })
  findByGroup(@Param('groupId', ParseIntPipe) groupId: number) {
    return this.enrollmentsService.findByGroup(groupId);
  }
}
