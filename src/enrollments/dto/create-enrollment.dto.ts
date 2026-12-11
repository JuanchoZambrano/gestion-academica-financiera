import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive } from 'class-validator';

export class CreateEnrollmentDto {
  @ApiProperty({
    description: 'ID del grupo académico en el que se desea matricular.',
    example: 1,
    type: Number,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt({
    message: 'El ID del grupo debe ser un número entero.',
  })
  @IsPositive({
    message: 'El ID del grupo debe ser mayor a 0.',
  })
  groupId!: number;
}
