import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    description: 'Email del usuario',
    example: 'juan@test.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Contraseña del estudiante',
    example: 'contraseña123',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}
