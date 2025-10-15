import { CareerAdvisorsService } from './career-advisors.service';
export declare class CareerAdvisorsController {
    private readonly careerAdvisorsService;
    constructor(careerAdvisorsService: CareerAdvisorsService);
    findAll(): Promise<({
        user: {
            id: string;
            email: string;
            name: string;
            phone: string;
            avatar: string;
        };
        _count: {
            assignedCompanies: number;
            postedJobs: number;
            activities: number;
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
    })[]>;
    findOne(id: string): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
            phone: string;
            avatar: string;
        };
        assignedCompanies: {
            id: string;
            name: string;
            location: string;
            logo: string;
        }[];
        _count: {
            postedJobs: number;
            activities: number;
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
    }>;
    getStats(id: string): Promise<{
        advisor: {
            user: {
                id: string;
                email: string;
                name: string;
                phone: string;
                avatar: string;
            };
            assignedCompanies: {
                id: string;
                name: string;
                location: string;
                logo: string;
            }[];
            _count: {
                postedJobs: number;
                activities: number;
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
        stats: {
            totalJobsPosted: number;
            totalCandidatesHelped: number;
            successfulPlacements: number;
            jobsThisMonth: number;
            assignedCompaniesCount: number;
        };
        recentActivities: {
            id: string;
            createdAt: Date;
            advisorId: string;
            companyId: string | null;
            action: string;
            candidateId: string | null;
            details: string | null;
            jobId: string | null;
        }[];
    }>;
    getActivities(id: string, limit?: number): Promise<{
        id: string;
        createdAt: Date;
        advisorId: string;
        companyId: string | null;
        action: string;
        candidateId: string | null;
        details: string | null;
        jobId: string | null;
    }[]>;
    getAssignedCompanies(id: string): Promise<({
        _count: {
            hrs: number;
            jobs: number;
        };
    } & {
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
    })[]>;
}
