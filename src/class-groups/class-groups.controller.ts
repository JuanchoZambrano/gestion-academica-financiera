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
import { ClassGroupsService } from './class-groups.service.js';
import { CreateClassGroupDto } from './dto/create-class-group.dto.js';
import { UpdateClassGroupDto } from './dto/update-class-group.dto.js';

@ApiTags('Class Groups')
@ApiBearerAuth('access-token')
@Controller('class-groups')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ClassGroupsController {
  constructor(private readonly classGroupsService: ClassGroupsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  @ApiOperation({ summary: 'Crear un grupo académico' })
  @ApiBody({ type: CreateClassGroupDto })
  @ApiResponse({
    status: 201,
    description: 'Grupo académico creado exitosamente.',
  })
  @ApiResponse({
    status: 404,
    description: 'La asignatura, período académico o docente no existe.',
  })
  @ApiResponse({
    status: 409,
    description: 'Ya existe un grupo con ese código en el período académico.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para realizar esta acción.',
  })
  create(@Body() dto: CreateClassGroupDto) {
    return this.classGroupsService.create(dto);
  }

  @Get()
  @Roles(
    UserRole.ADMIN,
    UserRole.RECEPTIONIST,
    UserRole.TEACHER,
    UserRole.STUDENT,
  )
  @ApiOperation({ summary: 'Obtener todos los grupos académicos' })
  @ApiResponse({
    status: 200,
    description: 'Lista de grupos académicos obtenida exitosamente.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para consultar los grupos.',
  })
  findAll() {
    return this.classGroupsService.findAll();
  }

  @Get(':id')
  @Roles(
    UserRole.ADMIN,
    UserRole.RECEPTIONIST,
    UserRole.TEACHER,
    UserRole.STUDENT,
  )
  @ApiOperation({ summary: 'Obtener un grupo académico por su ID' })
  @ApiParam({
    name: 'id',
    description: 'ID del grupo académico',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Grupo académico encontrado exitosamente.',
  })
  @ApiResponse({
    status: 404,
    description: 'No se encontró el grupo académico.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para consultar este grupo.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.classGroupsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  @ApiOperation({ summary: 'Actualizar un grupo académico' })
  @ApiParam({
    name: 'id',
    description: 'ID del grupo académico que se actualizará',
    type: Number,
    example: 1,
  })
  @ApiBody({ type: UpdateClassGroupDto })
  @ApiResponse({
    status: 200,
    description: 'Grupo académico actualizado exitosamente.',
  })
  @ApiResponse({
    status: 404,
    description: 'No se encontró el grupo o alguna relación indicada.',
  })
  @ApiResponse({
    status: 409,
    description: 'Ya existe un grupo con ese código en el período académico.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para realizar esta acción.',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateClassGroupDto,
  ) {
    return this.classGroupsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar un grupo académico' })
  @ApiParam({
    name: 'id',
    description: 'ID del grupo académico que se eliminará',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Grupo académico eliminado exitosamente.',
  })
  @ApiResponse({
    status: 404,
    description: 'No se encontró el grupo académico.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para realizar esta acción.',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.classGroupsService.remove(id);
  }
}
