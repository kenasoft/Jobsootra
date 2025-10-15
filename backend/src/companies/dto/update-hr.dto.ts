import { IsOptional, IsString } from 'class-validator';

export class UpdateHrDto {
  @IsOptional()
  @IsString()
  department?: string;

  @IsOptional()
  @IsString()
  position?: string;
}
