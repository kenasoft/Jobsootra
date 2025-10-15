import { IsString, IsNotEmpty } from 'class-validator';

export class CreateSavedJobDto {
  @IsString()
  @IsNotEmpty()
  jobId: string;
}
