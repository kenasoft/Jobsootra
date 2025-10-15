import { IsString, IsOptional, IsBoolean, IsInt, Min, Max } from 'class-validator';

export class CreateEducationDto {
  @IsString()
  degree: string;

  @IsString()
  field: string;

  @IsString()
  institution: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsInt()
  @Min(1950)
  @Max(2100)
  startYear: number;

  @IsOptional()
  @IsInt()
  @Min(1950)
  @Max(2100)
  endYear?: number;

  @IsOptional()
  @IsBoolean()
  isCurrent?: boolean;

  @IsOptional()
  @IsString()
  grade?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
