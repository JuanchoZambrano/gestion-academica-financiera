import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import bcrypt from 'bcrypt';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Starting database seed...');

  const password = await bcrypt.hash('Password123!', 10);

  // USERS
  const admin = await prisma.user.upsert({
    where: { email: 'admin@test.com' },
    update: {},
    create: {
      firstName: 'System',
      lastName: 'Administrator',
      document: '100000001',
      email: 'admin@test.com',
      password,
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  const receptionist = await prisma.user.upsert({
    where: { email: 'receptionist@test.com' },
    update: {},
    create: {
      firstName: 'Laura',
      lastName: 'Receptionist',
      document: '100000002',
      email: 'receptionist@test.com',
      password,
      role: 'RECEPTIONIST',
      status: 'ACTIVE',
    },
  });

  const teacherUser = await prisma.user.upsert({
    where: { email: 'teacher@test.com' },
    update: {},
    create: {
      firstName: 'Carlos',
      lastName: 'Teacher',
      document: '100000003',
      email: 'teacher@test.com',
      password,
      role: 'TEACHER',
      status: 'ACTIVE',
    },
  });

  const studentUser = await prisma.user.upsert({
    where: { email: 'student@test.com' },
    update: {},
    create: {
      firstName: 'Juan',
      lastName: 'Student',
      document: '100000004',
      email: 'student@test.com',
      password,
      role: 'STUDENT',
      status: 'ACTIVE',
    },
  });

  const pendingStudentUser = await prisma.user.upsert({
    where: { email: 'pending@test.com' },
    update: {},
    create: {
      firstName: 'Pedro',
      lastName: 'Pending',
      document: '100000005',
      email: 'pending@test.com',
      password,
      role: 'STUDENT',
      status: 'PENDING',
    },
  });

  // STUDENT PROFILES
  const student = await prisma.student.upsert({
    where: { userId: studentUser.id },
    update: {},
    create: {
      userId: studentUser.id,
      enrollmentCode: 'STU-0001',
    },
  });

  await prisma.student.upsert({
    where: { userId: pendingStudentUser.id },
    update: {},
    create: {
      userId: pendingStudentUser.id,
      enrollmentCode: 'STU-0002',
    },
  });

  // TEACHER PROFILE
  const teacher = await prisma.teacher.upsert({
    where: { userId: teacherUser.id },
    update: {},
    create: {
      userId: teacherUser.id,
      specialty: 'Software Development',
      hireDate: new Date('2025-01-15'),
    },
  });

  // ACADEMIC PERIOD
  let period = await prisma.academicPeriod.findFirst({
    where: { name: '2026 - First Semester' },
  });

  if (!period) {
    period = await prisma.academicPeriod.create({
      data: {
        name: '2026 - First Semester',
        startDate: new Date('2026-01-15'),
        endDate: new Date('2026-06-30'),
        maxCredits: 20,
        status: 'ACTIVE',
      },
    });
  }

  // SUBJECT
  const subject = await prisma.subject.upsert({
    where: { name: 'Database Fundamentals' },
    update: {},
    create: {
      name: 'Database Fundamentals',
      description: 'Introduction to relational databases and SQL.',
      credits: 4,
      registrationCost: 100000,
      monthlyCost: 150000,
    },
  });

  // CLASS GROUP
  const group = await prisma.classGroup.upsert({
    where: {
      periodId_groupCode: {
        periodId: period.id,
        groupCode: 'DB-01',
      },
    },
    update: {},
    create: {
      subjectId: subject.id,
      periodId: period.id,
      teacherId: teacher.id,
      groupCode: 'DB-01',
      classroom: 'Room 101',
      maxCapacity: 30,
    },
  });

  // SCHEDULE
  const scheduleExists = await prisma.schedule.findFirst({
    where: {
      groupId: group.id,
      weekDay: 'MONDAY',
      startTime: new Date('1970-01-01T08:00:00.000Z'),
    },
  });

  if (!scheduleExists) {
    await prisma.schedule.create({
      data: {
        groupId: group.id,
        weekDay: 'MONDAY',
        startTime: new Date('1970-01-01T08:00:00.000Z'),
        endTime: new Date('1970-01-01T10:00:00.000Z'),
      },
    });
  }

  // ENROLLMENT
  await prisma.enrollment.upsert({
    where: {
      studentId_groupId: {
        studentId: student.id,
        groupId: group.id,
      },
    },
    update: {},
    create: {
      studentId: student.id,
      groupId: group.id,
      status: 'ACTIVE',
    },
  });

  // ASSIGNMENT
  let assignment = await prisma.assignment.findFirst({
    where: {
      groupId: group.id,
      title: 'First Database Assignment',
    },
  });

  if (!assignment) {
    assignment = await prisma.assignment.create({
      data: {
        groupId: group.id,
        title: 'First Database Assignment',
        instructions:
          'Create a relational database and explain its relationships.',
        dueDate: new Date('2027-01-15T23:59:00.000Z'),
      },
    });
  }

  // SUBMISSION
  await prisma.submission.upsert({
    where: {
      assignmentId_studentId: {
        assignmentId: assignment.id,
        studentId: student.id,
      },
    },
    update: {},
    create: {
      assignmentId: assignment.id,
      studentId: student.id,
      textResponse: 'This is a test submission for the database assignment.',
    },
  });

  // ECONOMIC OBLIGATION
  let obligation = await prisma.economicObligation.findFirst({
    where: {
      studentId: student.id,
      periodId: period.id,
      type: 'MONTHLY_FEE',
      description: 'Test monthly fee',
    },
  });

  if (!obligation) {
    obligation = await prisma.economicObligation.create({
      data: {
        studentId: student.id,
        periodId: period.id,
        type: 'MONTHLY_FEE',
        description: 'Test monthly fee',
        amount: 150000,
        issuedAt: new Date(),
        dueDate: new Date('2027-01-15'),
        status: 'PAID',
      },
    });
  }

  // PAYMENT
  const paymentExists = await prisma.payment.findFirst({
    where: {
      reference: 'SEED-PAY-001',
    },
  });

  if (!paymentExists) {
    await prisma.payment.create({
      data: {
        studentId: student.id,
        obligationId: obligation.id,
        paymentMethod: 'BANK_TRANSFER',
        amount: 150000,
        status: 'APPROVED',
        reference: 'SEED-PAY-001',
        verifiedById: receptionist.id,
        paymentDate: new Date(),
        verifiedAt: new Date(),
      },
    });
  }

  console.log('Database seed completed successfully!');
  console.log('Test accounts:');
  console.log('Admin: admin@test.com');
  console.log('Receptionist: receptionist@test.com');
  console.log('Teacher: teacher@test.com');
  console.log('Student: student@test.com');
  console.log('Pending student: pending@test.com');
  console.log('Password: Password123!');
}

main()
  .catch((error) => {
    console.error('Error executing seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
