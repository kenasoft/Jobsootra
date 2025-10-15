import { PrismaService } from '../prisma/prisma.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { InviteHrDto } from './dto/invite-hr.dto';
import { UpdateHrDto } from './dto/update-hr.dto';
export declare class CompaniesService {
    private prisma;
    constructor(prisma: PrismaService);
    create(userId: string, createCompanyDto: CreateCompanyDto): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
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
    }>;
    findAll(search?: string): Promise<({
        user: {
            id: string;
            email: string;
            name: string;
        };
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
    findByUserId(userId: string): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
        };
        advisor: {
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
        hrs: ({
            user: {
                id: string;
                email: string;
                name: string;
                isActive: boolean;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            companyId: string;
            department: string | null;
            position: string | null;
        })[];
        jobs: {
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
        }[];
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
    }>;
    findOne(id: string): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
        };
        advisor: {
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
        hrs: ({
            user: {
                id: string;
                email: string;
                name: string;
                isActive: boolean;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            companyId: string;
            department: string | null;
            position: string | null;
        })[];
        jobs: {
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
        }[];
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
    }>;
    update(id: string, userId: string, updateCompanyDto: UpdateCompanyDto): Promise<{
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
    }>;
    remove(id: string, userId: string): Promise<{
        message: string;
    }>;
    inviteHr(companyId: string, userId: string, inviteHrDto: InviteHrDto): Promise<{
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
    }>;
    assignAdvisor(companyId: string, advisorId: string): Promise<{
        advisor: {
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
    }>;
    updateHr(hrId: string, companyId: string, userId: string, updateHrDto: UpdateHrDto): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
            isActive: boolean;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        companyId: string;
        department: string | null;
        position: string | null;
    }>;
}
