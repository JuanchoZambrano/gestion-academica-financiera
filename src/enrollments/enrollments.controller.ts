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
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiBody,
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
    description:
      'Registra la matrícula del estudiante autenticado en un grupo académico, validando las condiciones académicas y administrativas correspondientes.',
  })
  @ApiBody({ type: CreateEnrollmentDto })
  @ApiCreatedResponse({
    description: 'Matrícula creada exitosamente.',
  })
  @ApiBadRequestResponse({
    description:
      'No se cumplen las condiciones académicas para realizar la matrícula, existe una matrícula duplicada o se presenta un cruce de horarios.',
  })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o no proporcionado.',
  })
  @ApiForbiddenResponse({
    description:
      'El estudiante no está activo o tiene obligaciones financieras vencidas.',
  })
  @ApiNotFoundResponse({
    description: 'No se encontró el estudiante o el grupo académico.',
  })
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateEnrollmentDto) {
    return this.enrollmentsService.create(req.user.id, dto);
  }

  @Get('my')
  @Roles(UserRole.STUDENT)
  @ApiOperation({
    summary: 'Consultar las matrículas del estudiante autenticado',
  })
  @ApiOkResponse({
    description: 'Lista de matrículas del estudiante obtenida exitosamente.',
  })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o no proporcionado.',
  })
  @ApiForbiddenResponse({
    description: 'El usuario no tiene permisos para realizar esta operación.',
  })
  @ApiNotFoundResponse({
    description: 'No se encontró el estudiante asociado al usuario.',
  })
  findMyEnrollments(@Req() req: AuthenticatedRequest) {
    return this.enrollmentsService.findMyEnrollments(req.user.id);
  }

  @Get('group/:groupId')
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Consultar los estudiantes matriculados en un grupo',
    description:
      'Obtiene las matrículas activas de un grupo académico, incluyendo la información de los estudiantes.',
  })
  @ApiParam({
    name: 'groupId',
    description: 'ID del grupo académico',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Lista de estudiantes matriculados obtenida exitosamente.',
  })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o no proporcionado.',
  })
  @ApiForbiddenResponse({
    description: 'El usuario no tiene permisos para realizar esta operación.',
  })
  @ApiNotFoundResponse({
    description: 'No se encontró el grupo académico.',
  })
  findByGroup(@Param('groupId', ParseIntPipe) groupId: number) {
    return this.enrollmentsService.findByGroup(groupId);
  }
}
