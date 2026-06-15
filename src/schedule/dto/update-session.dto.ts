import { IsString, IsOptional } from "class-validator";

export class UpdateSessionDto {
  @IsString()
  @IsOptional()
  dateTime?: string;

  @IsString()
  @IsOptional()
  student?: string;

  @IsString()
  @IsOptional()
  subject?: string;

  @IsString()
  @IsOptional()
  type?: string;

  @IsString()
  @IsOptional()
  duration?: string;

  @IsString()
  @IsOptional()
  status?: string;
}
