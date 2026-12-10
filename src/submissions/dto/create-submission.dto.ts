import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateSubmissionDto {
  @ApiProperty({
    description: 'ID de la asignación',
    example: 2,
  })
  @IsInt()
  @Min(1)
  assignmentId!: number;

  @ApiPropertyOptional({
    description: 'Respuesta escrita del estudiante',
    example: 'This is my database design...',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  textResponse?: string;

  @ApiPropertyOptional({
    description: 'URL o ruta del archivo entregado',
    example: 'https://example.com/submissions/database-design.pdf',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  fileUrl?: string;
}
