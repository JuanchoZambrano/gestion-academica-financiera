import { IsInt, IsNumber, IsPositive, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMockPayPaymentDto {
  @ApiProperty({
    description: 'ID de la obligación que se desea pagar',
    example: 1,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'La obligación debe ser un número entero' })
  @Min(1, { message: 'El ID de la obligación debe ser mayor o igual a 1' })
  obligationId: number;

  @ApiProperty({
    description: 'Monto que se desea pagar',
    example: 50000,
    minimum: 0.01,
  })
  @Type(() => Number)
  @IsNumber({}, { message: 'El monto debe ser un número válido' })
  @IsPositive({ message: 'El monto debe ser positivo' })
  @Min(0.01, { message: 'El monto mínimo debe ser 0.01' })
  amount: number;
}
