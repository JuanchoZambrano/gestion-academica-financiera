import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  UserRole,
  UserStatus,
  ObligationType,
  ObligationStatus,
} from '../generated/prisma/client.js';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterStudentDto } from './dto/register-student.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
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

    const registrationFee = Number(
      this.configService.getOrThrow<string>('REGISTRATION_FEE'),
    );

    const paymentDays = Number(
      this.configService.getOrThrow<string>('REGISTRATION_PAYMENT_DAYS'),
    );

    const currency = this.configService.getOrThrow<string>('CURRENCY');

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const now = new Date();
    const dueDate = new Date(now);
    dueDate.setDate(dueDate.getDate() + paymentDays);

    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          firstName: dto.firstName,
          lastName: dto.lastName,
          document: dto.document,
          email: dto.email,
          phone: dto.phone,
          password: hashedPassword,
          role: UserRole.STUDENT,
          status: UserStatus.PENDING,

          student: {
            create: {
              enrollmentCode: randomUUID(),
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
              id: true,
              enrollmentCode: true,
            },
          },
        },
      });

      const studentId = user.student!.id;

      const obligation = await tx.economicObligation.create({
        data: {
          studentId,
          type: ObligationType.REGISTRATION,
          description: 'Deuda del registro del estudiante.',
          amount: registrationFee,
          issuedAt: now,
          currency: currency,
          dueDate,
          status: ObligationStatus.PENDING,
        },
      });

      return {
        user,
        obligation,
      };
    });

    const registrationToken = await this.generateRegistrationToken(
      result.user.id,
    );

    return {
      message: 'Estudiante registrado exitosamente',
      registrationToken,
      student: result.user.student,
      user: {
        id: result.user.id,
        firstName: result.user.firstName,
        lastName: result.user.lastName,
        email: result.user.email,
        role: result.user.role,
        status: result.user.status,
      },
      obligation: {
        id: result.obligation.id,
        type: result.obligation.type,
        amount: result.obligation.amount,
        currency: result.obligation.currency,
        status: result.obligation.status,
        dueDate: result.obligation.dueDate,
      },
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: {
        email: dto.email,
      },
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

  async createRegistrationToken(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    const passwordValid = await bcrypt.compare(dto.password, user.password);

    if (!passwordValid) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    if (user.role !== UserRole.STUDENT || user.status !== UserStatus.PENDING) {
      throw new UnauthorizedException(
        'Este acceso es exclusivo para estudiantes pendientes',
      );
    }

    const student = await this.prisma.student.findUnique({
      where: { userId: user.id },
      select: { id: true },
    });

    if (!student) {
      throw new UnauthorizedException('Perfil de estudiante no encontrado');
    }

    const accessToken = await this.generateRegistrationToken(user.id);

    return {
      message: 'Acceso temporal de inscripción generado',
      accessToken,
      expiresIn: '30m',
    };
  }

  private async generateRegistrationToken(userId: number) {
    return this.jwtService.signAsync(
      {
        sub: userId,
        purpose: 'REGISTRATION_PAYMENT',
      },
      {
        expiresIn: '30m',
      },
    );
  }
}
