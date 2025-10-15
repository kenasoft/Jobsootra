import { IsString, IsArray, IsOptional, IsInt, IsDateString, Min } from 'class-validator';

export class CreateJobDto {
  @IsString()
  companyId: string;

  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsString()
  location: string;

  @IsString()
  salary: string;

  @IsString()
  experience: string;

  @IsString()
  type: string;

  @IsArray()
  skills: string[];

  @IsOptional()
  @IsArray()
  benefits?: string[];

  @IsOptional()
  @IsInt()
  @Min(1)
  positions?: number;

  @IsOptional()
  @IsDateString()
  deadline?: string;
}
