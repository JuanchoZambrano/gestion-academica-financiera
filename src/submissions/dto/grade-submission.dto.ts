import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class GradeSubmissionDto {
  @ApiProperty({
    description: 'Calificación numérica de la entrega, entre 0 y 5.',
    example: 4.5,
    minimum: 0,
    maximum: 5,
  })
  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'La calificación debe ser un número con máximo 2 decimales.' },
  )
  @Min(0, { message: 'La calificación mínima es 0.' })
  @Max(5, { message: 'La calificación máxima es 5.' })
  grade!: number;
}
