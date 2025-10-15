import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSavedJobDto } from './dto/create-saved-job.dto';

@Injectable()
export class SavedJobsService {
  constructor(private prisma: PrismaService) {}

  async saveJob(userId: string, createSavedJobDto: CreateSavedJobDto) {
    const { jobId } = createSavedJobDto;

    // Check if user is a candidate
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { candidate: true },
    });

    if (!user || !user.candidate) {
      throw new ForbiddenException('Only candidates can save jobs');
    }

    // Check if job exists
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    // Check if already saved
    const existing = await this.prisma.savedJob.findUnique({
      where: {
        candidateId_jobId: {
          candidateId: user.candidate.id,
          jobId,
        },
      },
    });

    if (existing) {
      throw new ConflictException('Job already saved');
    }

    // Save the job
    return this.prisma.savedJob.create({
      data: {
        candidateId: user.candidate.id,
        jobId,
      },
      include: {
        job: {
          include: {
            company: true,
          },
        },
      },
    });
  }

  async getMySavedJobs(userId: string) {
    // Get candidate profile
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { candidate: true },
    });

    if (!user || !user.candidate) {
      throw new ForbiddenException('Only candidates can view saved jobs');
    }

    return this.prisma.savedJob.findMany({
      where: {
        candidateId: user.candidate.id,
      },
      include: {
        job: {
          include: {
            company: true,
          },
        },
      },
      orderBy: {
        savedAt: 'desc',
      },
    });
  }

  async unsaveJob(userId: string, savedJobId: string) {
    // Get candidate profile
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { candidate: true },
    });

    if (!user || !user.candidate) {
      throw new ForbiddenException('Only candidates can unsave jobs');
    }

    // Check if saved job exists and belongs to user
    const savedJob = await this.prisma.savedJob.findUnique({
      where: { id: savedJobId },
    });

    if (!savedJob) {
      throw new NotFoundException('Saved job not found');
    }

    if (savedJob.candidateId !== user.candidate.id) {
      throw new ForbiddenException('You can only unsave your own saved jobs');
    }

    await this.prisma.savedJob.delete({
      where: { id: savedJobId },
    });

    return { message: 'Job unsaved successfully' };
  }

  async checkIfSaved(userId: string, jobId: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { candidate: true },
    });

    if (!user || !user.candidate) {
      return false;
    }

    const savedJob = await this.prisma.savedJob.findUnique({
      where: {
        candidateId_jobId: {
          candidateId: user.candidate.id,
          jobId,
        },
      },
    });

    return !!savedJob;
  }
}
