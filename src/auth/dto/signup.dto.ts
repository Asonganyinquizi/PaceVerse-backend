import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  IsEnum,
  IsOptional,
  IsNotEmpty,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum Role {
  STUDENT    = 'STUDENT',
  MENTOR     = 'MENTOR',
  TUTOR      = 'TUTOR',
  INSTRUCTOR = 'INSTRUCTOR',
}

export class SignUpDto {
  // ── Identity ────────────────────────────────────────────────────
  @ApiPropertyOptional({ example: 'John Doe', description: 'Full name' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => typeof value === 'string' ? value.split(' ').map(n => n.charAt(0).toUpperCase() + n.slice(1).toLowerCase()).join(' ') : value)
  name?: string;

  @ApiProperty({ example: 'John', description: 'First name of the user', required: false })
  @IsOptional()
  @IsString({ message: 'First name must be a string' })
  @MaxLength(50, { message: 'First name cannot exceed 50 characters' })
  @Transform(({ value }) => typeof value === 'string' ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase() : value)
  firstName?: string;

  @ApiProperty({ example: 'Doe', description: 'Last name of the user', required: false })
  @IsOptional()
  @IsString({ message: 'Last name must be a string' })
  @MaxLength(50, { message: 'Last name cannot exceed 50 characters' })
  @Transform(({ value }) => typeof value === 'string' ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase() : value)
  lastName?: string;

  @ApiProperty({ example: 'john.doe@example.com' })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  @ApiProperty({ example: 'MyPassword123', minLength: 6 })
  @IsString({ message: 'Password must be a string' })
  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  @MaxLength(64, { message: 'Password cannot exceed 64 characters' })
  password: string;

  // ── Role ─────────────────────────────────────────────────────────
  @ApiProperty({
    enum: Role,
    default: Role.STUDENT,
    description: 'The role the user is signing up as',
  })
  @IsEnum(Role, {
    message: 'Role must be one of: STUDENT, MENTOR, TUTOR, INSTRUCTOR',
  })
  @IsNotEmpty({ message: 'Role is required' })
  role: Role;

  /**
   * field (area of expertise) — optional at signup; users fill this in from their profile page.
   */
  @ApiPropertyOptional({ example: 'Data Science' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  field?: string;

  /**
   * bio — optional at signup; users fill this in from their profile page.
   */
  @ApiPropertyOptional({ example: 'Experienced data scientist with 5 years...' })
  @IsOptional()
  @IsString()
  @MinLength(20, { message: 'Bio must be at least 20 characters' })
  @MaxLength(500, { message: 'Bio cannot exceed 500 characters' })
  bio?: string;

  // ── Optional for all roles ────────────────────────────────────────

  @ApiPropertyOptional({ example: 'NG', description: 'ISO 2-letter country code' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  country?: string;

  @ApiPropertyOptional({ example: 'Lagos' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  city?: string;

  @ApiPropertyOptional({ example: '+2348012345678' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ description: 'Firebase/FCM push notification token' })
  @IsOptional()
  @IsString()
  deviceToken?: string;
}