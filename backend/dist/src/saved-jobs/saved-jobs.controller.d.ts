import { SavedJobsService } from './saved-jobs.service';
import { CreateSavedJobDto } from './dto/create-saved-job.dto';
export declare class SavedJobsController {
    private readonly savedJobsService;
    constructor(savedJobsService: SavedJobsService);
    saveJob(req: any, createSavedJobDto: CreateSavedJobDto): Promise<{
        job: {
            company: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                email: string | null;
                name: string;
                phone: string | null;
                industry: string | null;
                website: string | null;
                location: string | null;
                description: string | null;
                userId: string;
                logo: string | null;
                size: string | null;
                approvalStatus: import(".prisma/client").$Enums.CompanyApprovalStatus;
                rejectionReason: string | null;
                advisorId: string | null;
                subscriptionId: string | null;
            };
        } & {
            id: string;
            status: import(".prisma/client").$Enums.JobStatus;
            createdAt: Date;
            updatedAt: Date;
            experience: string;
            location: string;
            description: string;
            skills: string[];
            companyId: string;
            postedByHrId: string | null;
            postedByAdvisorId: string | null;
            title: string;
            salary: string;
            type: string;
            benefits: string[];
            positions: number;
            deadline: Date | null;
            views: number;
            expiresAt: Date | null;
        };
    } & {
        id: string;
        candidateId: string;
        jobId: string;
        savedAt: Date;
    }>;
    getMySavedJobs(req: any): Promise<({
        job: {
            company: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                email: string | null;
                name: string;
                phone: string | null;
                industry: string | null;
                website: string | null;
                location: string | null;
                description: string | null;
                userId: string;
                logo: string | null;
                size: string | null;
                approvalStatus: import(".prisma/client").$Enums.CompanyApprovalStatus;
                rejectionReason: string | null;
                advisorId: string | null;
                subscriptionId: string | null;
            };
        } & {
            id: string;
            status: import(".prisma/client").$Enums.JobStatus;
            createdAt: Date;
            updatedAt: Date;
            experience: string;
            location: string;
            description: string;
            skills: string[];
            companyId: string;
            postedByHrId: string | null;
            postedByAdvisorId: string | null;
            title: string;
            salary: string;
            type: string;
            benefits: string[];
            positions: number;
            deadline: Date | null;
            views: number;
            expiresAt: Date | null;
        };
    } & {
        id: string;
        candidateId: string;
        jobId: string;
        savedAt: Date;
    })[]>;
    checkIfSaved(req: any, jobId: string): Promise<{
        isSaved: boolean;
    }>;
    unsaveJob(req: any, id: string): Promise<{
        message: string;
    }>;
}
