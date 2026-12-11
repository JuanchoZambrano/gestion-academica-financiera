import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule } from '@nestjs/config';
import { envValidationSchema } from './config/env.validation.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { StudentsModule } from './students/students.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { AcademicPeriodsModule } from './academic-periods/academic-periods.module.js';
import { SubjectsModule } from './subjects/subjects.module.js';
import { ClassGroupsModule } from './class-groups/class-groups.module.js';
import { SchedulesModule } from './schedules/schedules.module.js';
import { EnrollmentsModule } from './enrollments/enrollments.module.js';
import { AssignmentsService } from './assignments/assignments.service.js';
import { AssignmentsModule } from './assignments/assignments.module.js';
import { SubmissionsModule } from './submissions/submissions.module.js';
import { TeachersModule } from './teachers/teachers.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
      validationOptions: {
        libraryOptions: {
          allowUnknown: true,
          abortEarly: false,
        },
      },
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    StudentsModule,
    PaymentsModule,
    AcademicPeriodsModule,
    SubjectsModule,
    ClassGroupsModule,
    SchedulesModule,
    EnrollmentsModule,
    AssignmentsModule,
    SubmissionsModule,
    TeachersModule,
  ],
  controllers: [AppController],
  providers: [AppService, AssignmentsService],
})
export class AppModule {}
