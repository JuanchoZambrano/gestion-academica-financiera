import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsString,
  IsPositive,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateAssignmentDto {
  @ApiProperty({
    description: 'ID del grupo académico al que pertenece la asignación.',
    example: 1,
    type: Number,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'El ID del grupo debe ser un número entero.' })
  @IsPositive({ message: 'El ID del grupo debe ser mayor a 0.' })
  groupId!: number;

  @ApiProperty({
    description: 'Título de la asignación.',
    example: 'Investigación sobre bases de datos',
    maxLength: 150,
  })
  @IsString({ message: 'El título debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El título es obligatorio.' })
  @MaxLength(150, {
    message: 'El título no puede exceder los 150 caracteres.',
  })
  title!: string;

  @ApiProperty({
    description: 'Instrucciones de la asignación.',
    example: 'Investigar los fundamentos de las bases de datos relacionales.',
  })
  @IsString({ message: 'Las instrucciones deben ser una cadena de texto.' })
  @IsNotEmpty({ message: 'Las instrucciones son obligatorias.' })
  @MaxLength(2000, {
    message: 'Las instrucciones no pueden exceder los 2000 caracteres.',
  })
  instructions!: string;

  @ApiProperty({
    description: 'Fecha y hora límite de entrega en formato ISO 8601.',
    example: '2027-02-15T23:59:00.000Z',
  })
  @IsDateString(
    {},
    { message: 'La fecha límite debe tener un formato de fecha válido.' },
  )
  dueDate!: string;
}
