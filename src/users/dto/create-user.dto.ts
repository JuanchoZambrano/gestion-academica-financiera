import {
  IsDateString,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';
import { UserRole } from '../../generated/prisma/client.js';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    description: 'Nombre del usuario',
    example: 'Juan',
  })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MinLength(3, { message: 'El nombre debe tener mínimo 3 caracteres' })
  @MaxLength(100, {
    message: 'El nombre no puede superar los $constraint1 caracteres',
  })
  firstName!: string;

  @ApiProperty({
    description: 'Apellido del usuario',
    example: 'Orozco',
  })
  @IsString()
  @IsNotEmpty({ message: 'El apellido es obligatorio' })
  @MinLength(3, { message: 'El apellido debe tener mínimo 3 caracteres' })
  @MaxLength(100, {
    message: 'El apellido no puede superar los $constraint1 caracteres',
  })
  lastName!: string;

  @ApiProperty({
    description: 'Documento del usuario',
    example: '1234567890',
  })
  @IsString()
  @IsNotEmpty({ message: 'El documento es obligatorio' })
  @MinLength(10, { message: 'El documento debe tener mínimo 10 caracteres' })
  @MaxLength(30, {
    message: 'El documento no puede superar los $constraint1 caracteres',
  })
  document!: string;

  @ApiProperty({
    description: 'Email del usuario',
    example: 'juan@gmail.com',
  })
  @IsEmail({}, { message: 'El correo no tiene un formato válido' })
  @IsNotEmpty({ message: 'El correo es obligatorio' })
  @MaxLength(120, {
    message: 'El correo no puede superar los $constraint1 caracteres',
  })
  email!: string;

  @ApiProperty({
    description: 'Telefono del usuario',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    description: 'Contraseña del usuario',
    example: 'contraseña123',
  })
  @IsString()
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  @MinLength(8, {
    message: 'La contraseña debe tener mínimo 8 caracteres',
  })
  @MaxLength(255, {
    message: 'La contraseña no puede superar los $constraint1 caracteres',
  })
  password!: string;

  @ApiProperty({
    description: 'Rol del usuario',
    enum: [UserRole.RECEPTIONIST, UserRole.TEACHER],
    example: UserRole.TEACHER,
  })
  @IsIn([UserRole.RECEPTIONIST, UserRole.TEACHER], {
    message: 'Solo se permite crear usuarios con rol RECEPTIONIST o TEACHER',
  })
  role!: UserRole;

  @ApiProperty({
    description: 'Especialidad del profesor',
    example: 'Programacion',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  specialty?: string;

  @ApiProperty({
    description: 'Fecha de contrato',
    example: '2026-01-15',
  })
  @IsOptional()
  @IsDateString()
  hireDate?: string;
}
