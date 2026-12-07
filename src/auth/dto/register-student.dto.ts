import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterStudentDto {
  @ApiProperty({
    description: 'Nombre del estudiante',
    example: 'Juan',
  })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MinLength(3, { message: 'El nombre debe tener mínimo 3 caracteres' })
  @MaxLength(100, {
    message: 'El nombre no puede superar los $constraint1 caracteres',
  })
  firstName: string;

  @ApiProperty({
    description: 'Apellido del estudiante',
    example: 'Orozco',
  })
  @IsString()
  @IsNotEmpty({ message: 'El apellido es obligatorio' })
  @MinLength(3, { message: 'El apellido debe tener mínimo 3 caracteres' })
  @MaxLength(100, {
    message: 'El apellido no puede superar los $constraint1 caracteres',
  })
  lastName: string;

  @ApiProperty({
    description: 'Documento del estudiante',
    example: '1234567890',
  })
  @IsString()
  @IsNotEmpty({ message: 'El documento es obligatorio' })
  @MinLength(10, { message: 'El documento debe tener mínimo 10 caracteres' })
  @MaxLength(30, {
    message: 'El documento no puede superar los $constraint1 caracteres',
  })
  document: string;

  @ApiProperty({
    description: 'Email del estudiante',
    example: 'juan@gmail.com',
  })
  @IsEmail({}, { message: 'El correo no tiene un formato válido' })
  @IsNotEmpty({ message: 'El correo es obligatorio' })
  @MaxLength(120, {
    message: 'El correo no puede superar los $constraint1 caracteres',
  })
  email: string;

  @ApiProperty({
    description: 'Contraseña del estudiante',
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
  password: string;

  @IsOptional()
  @IsString()
  phone?: string;
}
