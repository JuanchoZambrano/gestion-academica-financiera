import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateSubjectDto {
  @ApiProperty({
    description: 'Nombre único de la materia',
    example: 'Cálculo Diferencial',
    minLength: 3,
    maxLength: 100,
  })
  @IsString({
    message: 'El nombre de la materia debe ser una cadena de texto.',
  })
  @IsNotEmpty({ message: 'El nombre de la materia es obligatorio.' })
  @MinLength(3, {
    message: 'El nombre de la materia debe tener al menos 3 caracteres.',
  })
  @MaxLength(100, {
    message: 'El nombre de la materia no puede exceder los 100 caracteres.',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name!: string;

  @ApiPropertyOptional({
    description: 'Descripción detallada de la materia',
    example: 'Introducción a límites, derivadas y aplicaciones.',
    maxLength: 5000,
  })
  @IsOptional()
  @IsString({ message: 'La descripción debe ser una cadena de texto.' })
  @MaxLength(5000, {
    message: 'La descripción no puede exceder los 5000 caracteres.',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description?: string;

  @ApiProperty({
    description: 'Cantidad de créditos académicos de la materia',
    example: 4,
    minimum: 1,
    maximum: 20,
    type: Number,
  })
  @Type(() => Number)
  @IsInt({ message: 'Los créditos deben ser un número entero.' })
  @IsPositive({ message: 'Los créditos deben ser mayores a 0.' })
  @Max(20, { message: 'Los créditos no pueden ser mayores a 20.' })
  credits!: number;

  @ApiProperty({
    description: 'Costo de matrícula en valor entero',
    example: 150000,
    minimum: 0,
    maximum: 99999999,
    type: Number,
  })
  @Type(() => Number)
  @IsInt({ message: 'El costo de matrícula debe ser un número entero.' })
  @Min(0, { message: 'El costo de matrícula no puede ser negativo.' })
  @Max(99999999, {
    message:
      'El costo de matrícula excede el límite permitido (máximo 8 dígitos).',
  })
  registrationCost!: number;

  @ApiProperty({
    description: 'Costo mensual en valor entero',
    example: 120000,
    minimum: 0,
    maximum: 99999999,
    type: Number,
  })
  @Type(() => Number)
  @IsInt({ message: 'El costo mensual debe ser un número entero.' })
  @Min(0, { message: 'El costo mensual no puede ser negativo.' })
  @Max(99999999, {
    message: 'El costo mensual excede el límite permitido (máximo 8 dígitos).',
  })
  monthlyCost!: number;
}
