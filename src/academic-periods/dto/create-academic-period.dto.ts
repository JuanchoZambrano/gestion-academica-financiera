import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  Equals,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PeriodStatus } from '../../generated/prisma/client.js';
import { Type } from 'class-transformer';

export class CreateAcademicPeriodDto {
  @ApiProperty({
    description: 'Nombre identificador del periodo académico',
    example: '2026-1',
    maxLength: 50,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'El nombre debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El nombre del periodo es obligatorio.' })
  @MaxLength(50, { message: 'El nombre no puede superar los 50 caracteres.' })
  name: string;

  @ApiProperty({
    description: 'Fecha de inicio del periodo',
    example: '2026-02-01',
  })
  @IsDateString(
    {},
    {
      message:
        'La fecha de inicio debe tener un formato de fecha válido (YYYY-MM-DD).',
    },
  )
  startDate: string;

  @ApiProperty({
    description: 'Fecha de finalización del periodo',
    example: '2026-06-30',
  })
  @IsDateString(
    {},
    {
      message:
        'La fecha de finalización debe tener un formato de fecha válido (YYYY-MM-DD).',
    },
  )
  endDate: string;

  @ApiProperty({
    description:
      'Cantidad máxima de créditos permitidos para matricular en el periodo',
    example: 20,
    minimum: 1,
    maximum: 20,
  })
  @Type(() => Number)
  @IsInt({
    message: 'La cantidad máxima de créditos debe ser un número entero.',
  })
  @Min(1, { message: 'La cantidad máxima de créditos debe ser al menos 1.' })
  @Max(20, {
    message: 'La cantidad máxima de créditos no puede superar los 20.',
  })
  maxCredits: number;

  @ApiPropertyOptional({
    description: 'Estado inicial del periodo académico',
    enum: PeriodStatus,
    example: PeriodStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(PeriodStatus, {
    message: `El estado debe ser uno de los valores permitidos: ${Object.values(PeriodStatus).join(', ')}.`,
  })
  status?: PeriodStatus;

  @Equals(true, {
    message:
      'La fecha de finalización debe ser posterior a la fecha de inicio.',
  })
  get isValidDateRange(): boolean {
    if (!this.startDate || !this.endDate) return true;
    return new Date(this.endDate) > new Date(this.startDate);
  }
}
