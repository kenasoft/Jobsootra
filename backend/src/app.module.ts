import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CompaniesModule } from './companies/companies.module';
import { JobsModule } from './jobs/jobs.module';
import { ApplicationsModule } from './applications/applications.module';
import { CareerAdvisorsModule } from './career-advisors/career-advisors.module';
import { CandidatesModule } from './candidates/candidates.module';
import { SavedJobsModule } from './saved-jobs/saved-jobs.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { NotificationsModule } from './notifications/notifications.module';
import { MessagesModule } from './messages/messages.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    CompaniesModule,
    JobsModule,
    ApplicationsModule,
    CareerAdvisorsModule,
    CandidatesModule,
    SavedJobsModule,
    SubscriptionsModule,
    NotificationsModule,
    MessagesModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
