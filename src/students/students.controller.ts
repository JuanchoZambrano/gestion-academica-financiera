import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { StudentsService } from './students.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../generated/prisma/client.js';

@ApiTags('Students')
@ApiBearerAuth('access-token')
@Controller('students')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.RECEPTIONIST, UserRole.ADMIN)
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  @ApiOperation({
    summary: 'Listar estudiantes',
    description:
      'Obtiene el listado de estudiantes registrados en el sistema, independientemente de su estado.',
  })
  @ApiOkResponse({
    description: 'Listado de estudiantes obtenido exitosamente.',
    schema: {
      example: [
        {
          id: 1,
          enrollmentCode: 'e319b8a5-9010-48b0-ace7-a8713519d927',
          user: {
            id: 15,
            firstName: 'Daniel',
            lastName: 'Martínez',
            email: 'daniel@example.com',
            document: '1098765432',
          },
          status: 'PENDING',
        },
      ],
    },
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token válido.',
  })
  @ApiForbiddenResponse({
    description: 'El usuario no tiene permisos para consultar estudiantes.',
  })
  findAll() {
    return this.studentsService.findAll();
  }

  @Get('pending')
  @ApiOperation({
    summary: 'Listar estudiantes pendientes',
    description:
      'Obtiene los estudiantes cuyo registro todavía está pendiente de aprobación.',
  })
  @ApiOkResponse({
    description: 'Listado de estudiantes pendientes obtenido exitosamente.',
    schema: {
      example: [
        {
          id: 1,
          enrollmentCode: 'e319b8a5-9010-48b0-ace7-a8713519d927',
          status: 'PENDING',
          user: {
            id: 15,
            firstName: 'Daniel',
            lastName: 'Martínez',
            email: 'daniel@example.com',
          },
        },
      ],
    },
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token válido.',
  })
  @ApiForbiddenResponse({
    description: 'El usuario no tiene permisos para consultar estudiantes.',
  })
  findPending() {
    return this.studentsService.findPendingStudents();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Consultar estudiante por ID',
    description:
      'Obtiene la información detallada de un estudiante mediante su identificador.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador numérico del estudiante.',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Información del estudiante obtenida exitosamente.',
    schema: {
      example: {
        id: 1,
        enrollmentCode: 'e319b8a5-9010-48b0-ace7-a8713519d927',
        status: 'PENDING',
        user: {
          id: 15,
          firstName: 'Daniel',
          lastName: 'Martínez',
          document: '1098765432',
          email: 'daniel@example.com',
          phone: '3001234567',
        },
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'El ID proporcionado no es un número válido.',
  })
  @ApiNotFoundResponse({
    description: 'No se encontró un estudiante con el ID proporcionado.',
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token válido.',
  })
  @ApiForbiddenResponse({
    description: 'El usuario no tiene permisos para consultar estudiantes.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.studentsService.findOne(id);
  }

  @Patch(':id/approve')
  @ApiOperation({
    summary: 'Aprobar registro de estudiante',
    description:
      'Aprueba el registro de un estudiante que se encuentra pendiente y permite continuar con el proceso institucional correspondiente.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador numérico del estudiante que se aprobará.',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Registro del estudiante aprobado exitosamente.',
    schema: {
      example: {
        message: 'Estudiante aprobado exitosamente.',
      },
    },
  })
  @ApiBadRequestResponse({
    description:
      'El estudiante no se encuentra en un estado que permita su aprobación.',
  })
  @ApiNotFoundResponse({
    description: 'No se encontró un estudiante con el ID proporcionado.',
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token válido.',
  })
  @ApiForbiddenResponse({
    description: 'El usuario no tiene permisos para aprobar estudiantes.',
  })
  approveStudent(@Param('id', ParseIntPipe) id: number) {
    return this.studentsService.approveStudent(id);
  }
}
