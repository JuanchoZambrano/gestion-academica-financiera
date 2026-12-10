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
}
