import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SubmissionsService } from './submissions.service.js';
import { CreateSubmissionDto } from './dto/create-submission.dto.js';
import { GradeSubmissionDto } from './dto/grade-submission.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../generated/prisma/client.js';

interface AuthenticatedRequest {
  user: {
    id: number;
    role: UserRole;
  };
}

@ApiTags('Submissions')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('submissions')
export class SubmissionsController {
  constructor(private readonly submissionsService: SubmissionsService) {}

  @Post()
  @Roles(UserRole.STUDENT)
  @ApiOperation({ summary: 'Crear una entrega de una asignación' })
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateSubmissionDto) {
    return this.submissionsService.create(req.user.id, dto);
  }

  @Get('my-submissions')
  @Roles(UserRole.STUDENT)
  @ApiOperation({ summary: 'Consultar mis entregas' })
  findMySubmissions(@Req() req: AuthenticatedRequest) {
    return this.submissionsService.findMySubmissions(req.user.id);
  }

  @Get('assignment/:assignmentId')
  @Roles(UserRole.TEACHER)
  @ApiOperation({
    summary: 'Consultar las entregas de una asignación',
  })
  findByAssignment(
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.submissionsService.findByAssignment(assignmentId, req.user.id);
  }

  @Patch(':id/grade')
  @Roles(UserRole.TEACHER)
  @ApiOperation({ summary: 'Calificar una entrega' })
  grade(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
    @Body() dto: GradeSubmissionDto,
  ) {
    return this.submissionsService.grade(id, req.user.id, dto);
  }
}
