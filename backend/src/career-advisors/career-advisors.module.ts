import { Module } from '@nestjs/common';
import { CareerAdvisorsService } from './career-advisors.service';
import { CareerAdvisorsController } from './career-advisors.controller';

@Module({
  controllers: [CareerAdvisorsController],
  providers: [CareerAdvisorsService],
})
export class CareerAdvisorsModule {}
