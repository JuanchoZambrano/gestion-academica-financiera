import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { UsersService } from './users.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../generated/prisma/client.js';

@ApiTags('Users')
@ApiBearerAuth('access-token')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({
    summary: 'Crear un usuario interno',
    description:
      'Registra un nuevo usuario del personal institucional. Solo permite los roles RECEPTIONIST y TEACHER. Los profesores deben incluir su especialidad y fecha de contratación.',
  })
  @ApiCreatedResponse({
    description: 'Usuario creado exitosamente.',
    schema: {
      example: {
        message: 'Usuario creado exitosamente.',
        user: {
          id: 15,
          firstName: 'Carlos',
          lastName: 'Orozco',
          document: '1234567890',
          email: 'carlos@example.com',
          phone: '3001234567',
          role: 'TEACHER',
          status: 'ACTIVE',
          createdAt: '2026-12-10T15:00:00.000Z',
          teacher: {
            specialty: 'Programación',
            hireDate: '2026-01-15T00:00:00.000Z',
          },
        },
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Datos inválidos o información obligatoria faltante.',
  })
  @ApiConflictResponse({
    description: 'El correo o el documento ya han sido registrados.',
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token válido.',
  })
  @ApiForbiddenResponse({
    description: 'El usuario no tiene permisos de administrador.',
  })
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar usuarios internos',
    description:
      'Obtiene el listado de administradores, recepcionistas y profesores. Los estudiantes no se incluyen en este listado.',
  })
  @ApiOkResponse({
    description: 'Listado de usuarios obtenido exitosamente.',
    schema: {
      example: [
        {
          id: 15,
          firstName: 'Carlos',
          lastName: 'Orozco',
          document: '1234567890',
          email: 'carlos@example.com',
          phone: '3001234567',
          role: 'TEACHER',
          status: 'ACTIVE',
          createdAt: '2026-12-10T15:00:00.000Z',
        },
      ],
    },
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token válido.',
  })
  @ApiForbiddenResponse({
    description: 'El usuario no tiene permisos de administrador.',
  })
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Consultar un usuario por ID',
    description:
      'Obtiene la información detallada de un usuario interno. No permite consultar estudiantes.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador numérico del usuario.',
    example: 15,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Información del usuario obtenida exitosamente.',
    schema: {
      example: {
        id: 15,
        firstName: 'Carlos',
        lastName: 'Orozco',
        document: '1234567890',
        email: 'carlos@example.com',
        phone: '3001234567',
        role: 'TEACHER',
        status: 'ACTIVE',
        createdAt: '2026-12-10T15:00:00.000Z',
        teacher: {
          specialty: 'Programación',
          hireDate: '2026-01-15T00:00:00.000Z',
        },
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'El ID proporcionado no es un número válido.',
  })
  @ApiNotFoundResponse({
    description: 'No se encontró un usuario interno con el ID proporcionado.',
  })
  @ApiUnauthorizedResponse({
    description: 'No se proporcionó un token válido.',
  })
  @ApiForbiddenResponse({
    description: 'El usuario no tiene permisos de administrador.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }
}
