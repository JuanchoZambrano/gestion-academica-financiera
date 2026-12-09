import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  IsInt,
  Min,
  IsNotEmpty,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

import { PaymentMethod } from '../../generated/prisma/enums.js';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaymentDto {
  @ApiProperty({
    description: 'ID de la deuda',
    example: 1,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'La obligación debe ser un número entero' })
  @Min(1, { message: 'El ID de la obligación debe ser mayor o igual a 1' })
  obligationId: number;

  @ApiProperty({
    description: 'Metodo de pago',
    enum: PaymentMethod,
    example: PaymentMethod.BANK_TRANSFER,
  })
  @IsEnum(PaymentMethod, {
    message: `El método de pago debe ser uno de los siguientes: ${Object.values(PaymentMethod).join(', ')}`,
  })
  paymentMethod: PaymentMethod;

  @ApiProperty({
    description: 'Monto de pago',
    example: 50000,
    minimum: 10000,
  })
  @Type(() => Number)
  @IsNumber()
  @IsPositive({ message: 'El monto debe ser positivo' })
  @Min(0.01, { message: 'El monto mínimo a pagar es 10000' })
  amount: number;

  @ApiProperty({
    description: 'Referencia bancaria o de transacción',
    example: 'TRX-123456',
    required: false,
    maxLength: 100,
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'La referencia debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La referencia no puede estar vacía si se envía' })
  @MaxLength(100, {
    message: 'La referencia no puede superar los 100 caracteres',
  })
  reference?: string;
}
