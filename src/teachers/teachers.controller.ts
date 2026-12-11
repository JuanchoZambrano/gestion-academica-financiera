import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Delete,
  Body,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
  ApiBody,
  ApiParam,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';

import { TeachersService } from './teachers.service.js';
import { UpdateTeacherDto } from './dto/update-teacher.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../generated/prisma/client.js';

@ApiTags('Teachers')
@ApiBearerAuth('access-token')
@Controller('teachers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TeachersController {
  constructor(private readonly teachersService: TeachersService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  @ApiOperation({
    summary: 'Consultar todos los docentes',
    description:
      'Obtiene el listado de docentes registrados, incluyendo sus datos personales y grupos académicos asignados.',
  })
  @ApiOkResponse({
    description: 'Lista de docentes obtenida exitosamente.',
  })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o no proporcionado.',
  })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para consultar los docentes.',
  })
  findAll() {
    return this.teachersService.findAll();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Consultar un docente por ID',
    description:
      'Obtiene la información de un docente, incluyendo sus datos de usuario y grupos académicos.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del docente',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Información del docente obtenida exitosamente.',
  })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o no proporcionado.',
  })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para consultar este docente.',
  })
  @ApiNotFoundResponse({
    description: 'No se encontró el docente solicitado.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.teachersService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Actualizar información de un docente',
    description:
      'Permite modificar la especialidad y la fecha de contratación de un docente.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del docente que se desea actualizar',
    example: 1,
    type: Number,
  })
  @ApiBody({ type: UpdateTeacherDto })
  @ApiOkResponse({
    description: 'Información del docente actualizada exitosamente.',
  })
  @ApiBadRequestResponse({
    description: 'Los datos proporcionados no son válidos.',
  })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o no proporcionado.',
  })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para actualizar docentes.',
  })
  @ApiNotFoundResponse({
    description: 'No se encontró el docente solicitado.',
  })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTeacherDto) {
    return this.teachersService.updateTeacher(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Desactivar un docente',
    description:
      'Desactiva la cuenta de usuario del docente sin eliminar su perfil ni sus relaciones académicas.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del docente que se desea desactivar',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Docente desactivado exitosamente.',
  })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o no proporcionado.',
  })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para desactivar docentes.',
  })
  @ApiNotFoundResponse({
    description: 'No se encontró el docente solicitado.',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.teachersService.remove(id);
  }
}
