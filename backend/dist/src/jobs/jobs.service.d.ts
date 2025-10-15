import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { FilterJobsDto } from './dto/filter-jobs.dto';
export declare class JobsService {
    private prisma;
    private subscriptionsService;
    constructor(prisma: PrismaService, subscriptionsService: SubscriptionsService);
    create(userId: string, userRole: string, createJobDto: CreateJobDto): Promise<{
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
        postedByHr: {
            user: {
                id: string;
                email: string;
                name: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            companyId: string;
            department: string | null;
            position: string | null;
        };
        postedByAdvisor: {
            user: {
                id: string;
                email: string;
                name: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            specialization: string | null;
            bio: string | null;
            jobsPosted: number;
            candidatesHelped: number;
            successfulPlacements: number;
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
    }>;
    findAll(filterDto: FilterJobsDto): Promise<{
        jobs: ({
            company: {
                id: string;
                name: string;
                location: string;
                logo: string;
            };
            _count: {
                applications: number;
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
        })[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<{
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
        _count: {
            applications: number;
        };
        postedByHr: {
            user: {
                id: string;
                email: string;
                name: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            companyId: string;
            department: string | null;
            position: string | null;
        };
        postedByAdvisor: {
            user: {
                id: string;
                email: string;
                name: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            specialization: string | null;
            bio: string | null;
            jobsPosted: number;
            candidatesHelped: number;
            successfulPlacements: number;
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
    }>;
    update(id: string, userId: string, userRole: string, updateJobDto: UpdateJobDto): Promise<{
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
    }>;
    remove(id: string, userId: string, userRole: string): Promise<{
        message: string;
    }>;
    updateStatus(id: string, userId: string, userRole: string, status: string): Promise<{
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
    }>;
    bulkUploadJobs(file: Express.Multer.File, advisorUserId: string): Promise<{
        successful: number;
        failed: number;
        errors: string[];
    }>;
}
