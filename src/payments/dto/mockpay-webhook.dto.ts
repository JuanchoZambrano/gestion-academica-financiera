import {
  IsDateString,
  IsIn,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class MockPayMetadataDto {
  @ApiProperty({ example: '15' })
  @IsString()
  order_id: string;
}

export class MockPayWebhookDto {
  @ApiProperty({
    enum: ['payment.succeeded', 'payment.failed'],
  })
  @IsIn(['payment.succeeded', 'payment.failed'])
  event: string;

  @ApiProperty({
    example: 'd640e69d-46b7-4d2b-ac32-9f8e85718060',
  })
  @IsUUID()
  id: string;

  @ApiProperty({ example: 50000 })
  @IsNumber()
  amount: number;

  @ApiProperty({ example: 'COP' })
  @IsString()
  currency: string;

  @ApiProperty({ enum: ['SUCCEEDED', 'FAILED'] })
  @IsIn(['SUCCEEDED', 'FAILED'])
  status: string;

  @ApiProperty({
    example: null,
    required: false,
  })
  @IsOptional()
  @IsString()
  failure_reason?: string | null;

  @ApiProperty({
    type: MockPayMetadataDto,
  })
  @IsObject()
  @ValidateNested()
  @Type(() => MockPayMetadataDto)
  metadata: MockPayMetadataDto;

  @ApiProperty({
    example: '2026-12-10T12:00:00Z',
  })
  @IsDateString()
  created_at: string;

  @ApiProperty({ example: 'Visa', required: false })
  @IsOptional()
  @IsString()
  card_brand?: string;

  @ApiProperty({ example: '4242', required: false })
  @IsOptional()
  @IsString()
  last4?: string;

  @ApiProperty({ example: '+1 234 567 8900', required: false })
  @IsOptional()
  @IsString()
  customer_phone?: string;

  @ApiProperty({ example: '123 Fake St, NY', required: false })
  @IsOptional()
  @IsString()
  customer_address?: string;

  @ApiProperty({ example: '10001', required: false })
  @IsOptional()
  @IsString()
  customer_zip?: string;
}
