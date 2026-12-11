import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  Max,
  MaxLength,
} from 'class-validator';

export class CreateClassGroupDto {
  @ApiProperty({
    description: 'ID de la asignatura a la que pertenece el grupo',
    example: 1,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'El ID de la asignatura debe ser un número entero.' })
  @IsPositive({ message: 'El ID de la asignatura debe ser mayor a 0.' })
  subjectId!: number;

  @ApiProperty({
    description: 'ID del período académico en el que se imparte el grupo',
    example: 2,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'El ID del período debe ser un número entero.' })
  @IsPositive({ message: 'El ID del período debe ser mayor a 0.' })
  periodId!: number;

  @ApiProperty({
    description: 'ID del docente asignado al grupo',
    example: 5,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'El ID del docente debe ser un número entero.' })
  @IsPositive({ message: 'El ID del docente debe ser mayor a 0.' })
  teacherId!: number;

  @ApiProperty({
    description: 'Código identificador único del grupo',
    example: 'GRP-A1',
    maxLength: 30,
  })
  @IsString({ message: 'El código del grupo debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El código del grupo es obligatorio.' })
  @MaxLength(30, {
    message: 'El código del grupo no puede exceder los 30 caracteres.',
  })
  groupCode!: string;

  @ApiProperty({
    description: 'Aula o salón asignado para las clases del grupo',
    example: 'Bloque B - Salón 204',
    maxLength: 50,
  })
  @IsString({ message: 'El aula debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El aula es obligatoria.' })
  @MaxLength(50, {
    message: 'El aula no puede exceder los 50 caracteres.',
  })
  classroom!: string;

  @ApiProperty({
    description: 'Capacidad máxima de estudiantes permitidos en el grupo',
    example: 35,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'La capacidad debe ser un número entero.' })
  @IsPositive({ message: 'La capacidad debe ser mayor a 0.' })
  @Max(30)
  maxCapacity!: number;
}
