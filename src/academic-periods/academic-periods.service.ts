import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAcademicPeriodDto } from './dto/create-academic-period.dto.js';
import { UpdateAcademicPeriodDto } from './dto/update-academic-period.dto.js';

@Injectable()
export class AcademicPeriodsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAcademicPeriodDto) {
    return this.prisma.academicPeriod.create({
      data: {
        ...dto,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
      },
    });
  }

  async findAll() {
    return this.prisma.academicPeriod.findMany({
      orderBy: {
        startDate: 'desc',
      },
    });
  }

  async findOne(id: number) {
    const period = await this.prisma.academicPeriod.findUnique({
      where: { id },
    });

    if (!period) {
      throw new NotFoundException('Período académico no encontrado');
    }
    return period;
  }

  async update(id: number, dto: UpdateAcademicPeriodDto) {
    await this.findOne(id);

    return this.prisma.academicPeriod.update({
      where: { id },
      data: {
        ...dto,
        ...(dto.startDate && {
          startDate: new Date(dto.startDate),
        }),
        ...(dto.endDate && {
          endDate: new Date(dto.endDate),
        }),
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.academicPeriod.delete({
      where: { id },
    });
  }
}
