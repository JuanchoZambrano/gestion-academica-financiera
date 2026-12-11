import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class UpdateTeacherDto {
  @ApiPropertyOptional({
    description: 'Especialidad del docente',
    example: 'Programación',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  specialty?: string;

  @ApiPropertyOptional({
    description: 'Fecha de contratación del docente',
    example: '2026-01-15',
  })
  @IsOptional()
  @IsDateString()
  hireDate?: string;
}
