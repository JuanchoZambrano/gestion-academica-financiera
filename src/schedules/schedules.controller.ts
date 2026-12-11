import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../generated/prisma/client.js';
import { SchedulesService } from './schedules.service.js';
import { CreateScheduleDto } from './dto/create-schedule.dto.js';
import { UpdateScheduleDto } from './dto/update-schedule.dto.js';

@ApiTags('Schedules')
@ApiBearerAuth('access-token')
@Controller('schedules')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SchedulesController {
  constructor(private readonly schedulesService: SchedulesService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  @ApiOperation({ summary: 'Crear un horario académico' })
  @ApiBody({ type: CreateScheduleDto })
  @ApiResponse({
    status: 201,
    description: 'Horario creado exitosamente.',
  })
  @ApiResponse({
    status: 400,
    description:
      'Los datos proporcionados no son válidos o el rango de horas es incorrecto.',
  })
  @ApiResponse({
    status: 404,
    description: 'No se encontró el grupo académico indicado.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para crear horarios.',
  })
  create(@Body() dto: CreateScheduleDto) {
    return this.schedulesService.create(dto);
  }

  @Get()
  @Roles(
    UserRole.ADMIN,
    UserRole.RECEPTIONIST,
    UserRole.TEACHER,
    UserRole.STUDENT,
  )
  @ApiOperation({ summary: 'Obtener todos los horarios académicos' })
  @ApiResponse({
    status: 200,
    description: 'Lista de horarios obtenida exitosamente.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para consultar horarios.',
  })
  findAll() {
    return this.schedulesService.findAll();
  }

  @Get(':id')
  @Roles(
    UserRole.ADMIN,
    UserRole.RECEPTIONIST,
    UserRole.TEACHER,
    UserRole.STUDENT,
  )
  @ApiOperation({ summary: 'Obtener un horario por su ID' })
  @ApiParam({
    name: 'id',
    description: 'ID del horario académico',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Horario encontrado exitosamente.',
  })
  @ApiResponse({
    status: 404,
    description: 'No se encontró el horario académico.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para consultar este horario.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.schedulesService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  @ApiOperation({ summary: 'Actualizar un horario académico' })
  @ApiParam({
    name: 'id',
    description: 'ID del horario que se actualizará',
    type: Number,
    example: 1,
  })
  @ApiBody({ type: UpdateScheduleDto })
  @ApiResponse({
    status: 200,
    description: 'Horario actualizado exitosamente.',
  })
  @ApiResponse({
    status: 400,
    description:
      'Los datos proporcionados no son válidos o el rango de horas es incorrecto.',
  })
  @ApiResponse({
    status: 404,
    description: 'No se encontró el horario o el grupo académico indicado.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para actualizar horarios.',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateScheduleDto,
  ) {
    return this.schedulesService.update(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar un horario académico' })
  @ApiParam({
    name: 'id',
    description: 'ID del horario que se eliminará',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Horario eliminado exitosamente.',
  })
  @ApiResponse({
    status: 404,
    description: 'No se encontró el horario académico.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para eliminar horarios.',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.schedulesService.remove(id);
  }
}
