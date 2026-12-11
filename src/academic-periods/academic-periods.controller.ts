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
import { AcademicPeriodsService } from './academic-periods.service.js';
import { CreateAcademicPeriodDto } from './dto/create-academic-period.dto.js';
import { UpdateAcademicPeriodDto } from './dto/update-academic-period.dto.js';

@ApiTags('Academic Periods')
@ApiBearerAuth('access-token')
@Controller('academic-periods')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AcademicPeriodsController {
  constructor(
    private readonly academicPeriodsService: AcademicPeriodsService,
  ) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  @ApiOperation({ summary: 'Crear un período académico' })
  @ApiBody({ type: CreateAcademicPeriodDto })
  @ApiResponse({
    status: 201,
    description: 'Período académico creado exitosamente.',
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
    description: 'No tienes permisos para realizar esta acción.',
  })
  create(@Body() dto: CreateAcademicPeriodDto) {
    return this.academicPeriodsService.create(dto);
  }

  @Get()
  @Roles(
    UserRole.ADMIN,
    UserRole.RECEPTIONIST,
    UserRole.TEACHER,
    UserRole.STUDENT,
  )
  @ApiOperation({ summary: 'Obtener todos los períodos académicos' })
  @ApiResponse({
    status: 200,
    description: 'Lista de períodos académicos obtenida exitosamente.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para consultar los períodos académicos.',
  })
  findAll() {
    return this.academicPeriodsService.findAll();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.TEACHER)
  @ApiOperation({ summary: 'Obtener un período académico por su ID' })
  @ApiParam({
    name: 'id',
    description: 'ID del período académico',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Período académico encontrado exitosamente.',
  })
  @ApiResponse({
    status: 404,
    description: 'No se encontró el período académico.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para consultar este período.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.academicPeriodsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.RECEPTIONIST)
  @ApiOperation({ summary: 'Actualizar un período académico' })
  @ApiParam({
    name: 'id',
    description: 'ID del período académico que se actualizará',
    type: Number,
    example: 1,
  })
  @ApiBody({ type: UpdateAcademicPeriodDto })
  @ApiResponse({
    status: 200,
    description: 'Período académico actualizado exitosamente.',
  })
  @ApiResponse({
    status: 400,
    description: 'Los datos proporcionados no son válidos.',
  })
  @ApiResponse({
    status: 404,
    description: 'No se encontró el período académico.',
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
    @Body() dto: UpdateAcademicPeriodDto,
  ) {
    return this.academicPeriodsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar un período académico' })
  @ApiParam({
    name: 'id',
    description: 'ID del período académico que se eliminará',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Período académico eliminado exitosamente.',
  })
  @ApiResponse({
    status: 404,
    description: 'No se encontró el período académico.',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado.',
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permisos para eliminar períodos académicos.',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.academicPeriodsService.remove(id);
  }
}
