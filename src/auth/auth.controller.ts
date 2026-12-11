import { Body, Controller, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { AuthService } from './auth.service.js';
import { RegisterStudentDto } from './dto/register-student.dto.js';
import { LoginDto } from './dto/login.dto.js';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({
    summary: 'Registrar estudiante',
    description:
      'Registra un nuevo estudiante, crea su cuenta de usuario en estado PENDING y genera su obligación económica de inscripción.',
  })
  @ApiCreatedResponse({
    description: 'Estudiante registrado exitosamente.',
    schema: {
      example: {
        message: 'Estudiante registrado exitosamente',
        student: {
          id: 1,
          enrollmentCode: 'e319b8a5-9010-48b0-ace7-a8713519d927',
        },
        user: {
          id: 15,
          firstName: 'Daniel',
          lastName: 'Martínez',
          email: 'daniel@example.com',
          status: 'PENDING',
        },
        registrationToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Los datos proporcionados no son válidos.',
  })
  @ApiConflictResponse({
    description: 'El correo o documento ya se encuentra registrado.',
  })
  registerStudent(@Body() dto: RegisterStudentDto) {
    return this.authService.registerStudent(dto);
  }

  @Post('login')
  @ApiOperation({
    summary: 'Iniciar sesión',
    description:
      'Autentica un usuario activo y genera un token de acceso JWT para utilizar los endpoints protegidos.',
  })
  @ApiOkResponse({
    description: 'Autenticación exitosa.',
    schema: {
      example: {
        access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        user: {
          id: 15,
          firstName: 'Daniel',
          lastName: 'Martínez',
          email: 'daniel@example.com',
          role: 'STUDENT',
        },
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Los datos enviados no son válidos.',
  })
  @ApiUnauthorizedResponse({
    description: 'Correo o contraseña incorrectos, o cuenta inactiva.',
  })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('registration-access')
  @ApiOperation({
    summary: 'Obtener acceso al proceso de inscripción',
    description:
      'Valida las credenciales de un estudiante pendiente y genera un token temporal para consultar y pagar su obligación de inscripción sin activar todavía su cuenta.',
  })
  @ApiOkResponse({
    description: 'Token temporal generado exitosamente.',
    schema: {
      example: {
        registrationToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        expiresIn: '30m',
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Los datos proporcionados no son válidos.',
  })
  @ApiUnauthorizedResponse({
    description:
      'Credenciales incorrectas o usuario no autorizado para este proceso.',
  })
  createRegistrationToken(@Body() dto: LoginDto) {
    return this.authService.createRegistrationToken(dto);
  }
}
