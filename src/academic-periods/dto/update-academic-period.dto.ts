import { PartialType } from '@nestjs/swagger';
import { CreateAcademicPeriodDto } from './create-academic-period.dto.js';

export class UpdateAcademicPeriodDto extends PartialType(
  CreateAcademicPeriodDto,
) {}
