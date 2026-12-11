import { Injectable } from '@nestjs/common';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UserRole, UserStatus } from '../generated/prisma/client.js';
import bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserDto) {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: dto.email }, { document: dto.document }],
      },
    });

    if (existingUser) {
      throw new ConflictException(
        'El correo o el documento ya han sido registrados.',
      );
    }

    if (dto.role === UserRole.TEACHER) {
      if (!dto.specialty || !dto.hireDate) {
        throw new BadRequestException(
          'La especialidad y la fecha de contrato es obligatoria para los profesores.',
        );
      }
    }

    if (dto.role !== UserRole.TEACHER) {
      if (dto.specialty) {
        throw new BadRequestException(
          'Solo los profesores pueden tener una especialidad.',
        );
      }
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        document: dto.document,
        email: dto.email,
        phone: dto.phone,
        password: hashedPassword,
        role: dto.role,
        status: UserStatus.ACTIVE,

        teacher:
          dto.role === UserRole.TEACHER
            ? {
                create: {
                  specialty: dto.specialty!,
                  hireDate: new Date(dto.hireDate!),
                },
              }
            : undefined,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        document: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        teacher: {
          select: {
            specialty: true,
            hireDate: true,
          },
        },
      },
    });

    return {
      message: 'Usuario creado exitosamente.',
      user,
    };
  }

  async findAll() {
    return this.prisma.user.findMany({
      where: {
        role: {
          in: [UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.TEACHER],
        },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        document: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findFirst({
      where: {
        id,
        role: {
          in: [UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.TEACHER],
        },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        document: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        teacher: {
          select: {
            specialty: true,
            hireDate: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return user;
  }
}
