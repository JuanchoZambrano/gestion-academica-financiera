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

import { UserRole } from '../generated/prisma/client.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CreateSubjectDto } from './dto/create-subject.dto.js';
import { UpdateSubjectDto } from './dto/update-subject.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { SubjectsService } from './subjects.service.js';

@ApiTags('Subjects')
@ApiBearerAuth('access-token')
@Controller('subjects')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SubjectsController {
  constructor(private readonly subjectsService: SubjectsService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Crear una asignatura' })
  @ApiBody({ type: CreateSubjectDto })
  @ApiResponse({
    status: 201,
    description: 'Asignatura creada exitosamente.',
  })
  @ApiResponse({
    status: 400,
    description: 'Los datos proporcionados no son válidos.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para crear asignaturas.',
  })
  create(@Body() dto: CreateSubjectDto) {
    return this.subjectsService.create(dto);
  }

  @Get()
  @Roles(
    UserRole.ADMIN,
    UserRole.RECEPTIONIST,
    UserRole.TEACHER,
    UserRole.STUDENT,
  )
  @ApiOperation({ summary: 'Obtener todas las asignaturas' })
  @ApiResponse({
    status: 200,
    description: 'Lista de asignaturas obtenida exitosamente.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para consultar asignaturas.',
  })
  findAll() {
    return this.subjectsService.findAll();
  }

  @Get(':id')
  @Roles(
    UserRole.ADMIN,
    UserRole.RECEPTIONIST,
    UserRole.TEACHER,
    UserRole.STUDENT,
  )
  @ApiOperation({ summary: 'Obtener una asignatura por su ID' })
  @ApiParam({
    name: 'id',
    description: 'ID de la asignatura',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Asignatura encontrada exitosamente.',
  })
  @ApiResponse({
    status: 404,
    description: 'No se encontró la asignatura.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para consultar esta asignatura.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.subjectsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Actualizar una asignatura' })
  @ApiParam({
    name: 'id',
    description: 'ID de la asignatura que se actualizará',
    type: Number,
    example: 1,
  })
  @ApiBody({ type: UpdateSubjectDto })
  @ApiResponse({
    status: 200,
    description: 'Asignatura actualizada exitosamente.',
  })
  @ApiResponse({
    status: 400,
    description: 'Los datos proporcionados no son válidos.',
  })
  @ApiResponse({
    status: 404,
    description: 'No se encontró la asignatura.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para actualizar asignaturas.',
  })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSubjectDto) {
    return this.subjectsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar una asignatura' })
  @ApiParam({
    name: 'id',
    description: 'ID de la asignatura que se eliminará',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Asignatura eliminada exitosamente.',
  })
  @ApiResponse({
    status: 404,
    description: 'No se encontró la asignatura.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para eliminar asignaturas.',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.subjectsService.remove(id);
  }
}
