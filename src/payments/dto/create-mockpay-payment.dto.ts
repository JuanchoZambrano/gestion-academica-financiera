import { IsInt, IsPositive, Min } from 'class-validator';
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
  @IsPositive({ message: 'El ID de la obligación debe ser positivo' })
  @Min(1)
  obligationId: number;

  @ApiProperty({
    description: 'Monto que se desea pagar',
    example: 50000,
    minimum: 0.01,
  })
  @Type(() => Number)
  @IsPositive({ message: 'El monto debe ser positivo' })
  amount: number;
}
