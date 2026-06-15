import {
  IsString,
  IsOptional,
  IsEmail,
  IsUrl,
  IsArray,
} from "class-validator";

export class UpdateUserDto {
  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  country?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  state?: string;

  @IsUrl()
  @IsOptional()
  avatar?: string;

  @IsArray()
  @IsOptional()
  interests?: string[];

  // ── Details Tab Fields ──────────────────────────────────────────
  @IsString()
  @IsOptional()
  bio?: string;

  @IsString()
  @IsOptional()
  dob?: string;

  @IsString()
  @IsOptional()
  qualification?: string;

  @IsString()
  @IsOptional()
  gender?: string;

  @IsString()
  @IsOptional()
  experience?: string;

  @IsString()
  @IsOptional()
  languages?: string;

  @IsString()
  @IsOptional()
  subjects?: string;

  @IsString()
  @IsOptional()
  prefOnline?: string;

  @IsString()
  @IsOptional()
  prefOneToOne?: string;

  @IsString()
  @IsOptional()
  prefGroupSession?: string;

  @IsString()
  @IsOptional()
  prefHomeTutoring?: string;

  @IsOptional()
  availability?: any;
}
