import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { WeekDay } from '../../generated/prisma/client.js';

export class CreateScheduleDto {
  @ApiProperty({
    description: 'ID del grupo académico al que pertenece el horario.',
    example: 1,
    type: Number,
  })
  @Type(() => Number)
  @IsInt({ message: 'El ID del grupo debe ser un número entero.' })
  @IsPositive({ message: 'El ID del grupo debe ser mayor a 0.' })
  groupId!: number;

  @ApiProperty({
    description: 'Día de la semana en el que se impartirá la clase.',
    enum: WeekDay,
    example: WeekDay.MONDAY,
  })
  @IsEnum(WeekDay, {
    message: 'El día seleccionado no es válido.',
  })
  weekDay!: WeekDay;

  @ApiProperty({
    description: 'Hora de inicio de la clase en formato HH:mm.',
    example: '08:00',
    type: String,
  })
  @IsString({ message: 'La hora de inicio debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'La hora de inicio es obligatoria.' })
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'La hora de inicio debe tener el formato HH:mm.',
  })
  startTime!: string;

  @ApiProperty({
    description: 'Hora de finalización de la clase en formato HH:mm.',
    example: '10:00',
    type: String,
  })
  @IsString({
    message: 'La hora de finalización debe ser una cadena de texto.',
  })
  @IsNotEmpty({ message: 'La hora de finalización es obligatoria.' })
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'La hora de finalización debe tener el formato HH:mm.',
  })
  endTime!: string;
}
