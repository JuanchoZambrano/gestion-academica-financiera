import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service.js';

import { UserRole, UserStatus } from '../../generated/prisma/enums.js';

@Injectable()
export class RegistrationTokenGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const authHeader = request.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token no proporcionado');
    }

    const token = authHeader.substring(7);

    try {
      const payload = await this.jwtService.verifyAsync(token);

      if (payload.purpose !== 'REGISTRATION_PAYMENT' || !payload.sub) {
        throw new UnauthorizedException('Token inválido');
      }

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: {
          id: true,
          role: true,
          status: true,
          student: {
            select: { id: true },
          },
        },
      });

      if (
        !user ||
        user.role !== UserRole.STUDENT ||
        user.status !== UserStatus.PENDING ||
        !user.student
      ) {
        throw new UnauthorizedException(
          'El acceso de inscripción no está permitido',
        );
      }

      request.user = {
        id: user.id,
        studentId: user.student.id,
        role: user.role,
        purpose: payload.purpose,
      };

      return true;
    } catch {
      throw new UnauthorizedException(
        'Token de inscripción inválido o expirado',
      );
    }
  }
}
