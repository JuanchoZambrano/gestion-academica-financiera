import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class GradeSubmissionDto {
  @ApiProperty({
    description: 'Calificación numérica de la entrega',
    example: 4.5,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  grade!: number;
}
