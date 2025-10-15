import { IsString, IsOptional, IsEnum } from 'class-validator';

export class UpdateApplicationStatusDto {
  @IsEnum(['PENDING', 'REVIEWED', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'REJECTED', 'ACCEPTED'])
  status: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
