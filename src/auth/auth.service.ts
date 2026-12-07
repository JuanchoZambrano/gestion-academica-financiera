import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRole, UserStatus } from '../generated/prisma/client.js';
import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterStudentDto } from './dto/register-student.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async registerStudent(dto: RegisterStudentDto) {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: dto.email }, { document: dto.document }],
      },
    });

    if (existingUser) {
      throw new ConflictException('El correo o el documento ya existen.');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const student = await this.prisma.user.create({
      data: {
        ...dto,
        password: hashedPassword,
        role: UserRole.STUDENT,
        status: UserStatus.PENDING,
        student: {
          create: {
            enrollmentCode: `STU-${randomUUID().slice(0, 8).toUpperCase()}`,
          },
        },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        status: true,
        student: {
          select: {
            enrollmentCode: true,
          },
        },
      },
    });

    return {
      message: 'Estudiante registrado exitosamente, pendiente por aprobar.',
      student,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Credenciales Invalidas.');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.password);

    if (!passwordMatches) {
      throw new UnauthorizedException('Credenciales invalidas.');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Su cuenta no está activa.');
    }

    const token = await this.jwtService.signAsync({
      sub: user.id,
      role: user.role,
    });

    return {
      message: `Bienvenido(a) ${user.firstName} ${user.lastName}`,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }
}
