import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UserRole } from '@prisma/client';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
export declare class UsersController {
    private readonly usersService;
    private readonly subscriptionsService;
    constructor(usersService: UsersService, subscriptionsService: SubscriptionsService);
    findAll(role?: UserRole, req?: any): Promise<{
        id: string;
        createdAt: Date;
        careerAdvisor: {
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
        candidate: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            experience: number | null;
            education: string | null;
            location: string | null;
            resume: string | null;
            skills: string[];
            currentRole: string | null;
            currentCompany: string | null;
            expectedSalary: string | null;
            noticePeriod: string | null;
            currentLocation: string | null;
            preferredLocation: string | null;
            currentCTC: number | null;
            expectedCTC: number | null;
            employmentStatus: string | null;
            workMode: string | null;
            willingToRelocate: string | null;
            lastActiveAt: Date | null;
            jobAlertEnabled: boolean;
            alertFrequency: string;
            preferredLocations: string[];
            preferredJobTypes: string[];
            userId: string;
        };
        email: string;
        name: string;
        role: import(".prisma/client").$Enums.UserRole;
        phone: string;
        avatar: string;
        isActive: boolean;
        hr: {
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
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            companyId: string;
            department: string | null;
            position: string | null;
        };
    }[]>;
    findOne(id: string): Promise<{
        careerAdvisor: {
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
        candidate: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            experience: number | null;
            education: string | null;
            location: string | null;
            resume: string | null;
            skills: string[];
            currentRole: string | null;
            currentCompany: string | null;
            expectedSalary: string | null;
            noticePeriod: string | null;
            currentLocation: string | null;
            preferredLocation: string | null;
            currentCTC: number | null;
            expectedCTC: number | null;
            employmentStatus: string | null;
            workMode: string | null;
            willingToRelocate: string | null;
            lastActiveAt: Date | null;
            jobAlertEnabled: boolean;
            alertFrequency: string;
            preferredLocations: string[];
            preferredJobTypes: string[];
            userId: string;
        };
        hr: {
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
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            companyId: string;
            department: string | null;
            position: string | null;
        };
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        name: string;
        role: import(".prisma/client").$Enums.UserRole;
        phone: string | null;
        avatar: string | null;
        isActive: boolean;
        emailVerified: boolean;
    }>;
    updateMe(req: any, updateUserDto: UpdateUserDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        name: string;
        role: import(".prisma/client").$Enums.UserRole;
        phone: string | null;
        avatar: string | null;
        isActive: boolean;
        emailVerified: boolean;
    }>;
    update(id: string, updateUserDto: UpdateUserDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        name: string;
        role: import(".prisma/client").$Enums.UserRole;
        phone: string | null;
        avatar: string | null;
        isActive: boolean;
        emailVerified: boolean;
    }>;
    remove(id: string, req: any): Promise<{
        message: string;
    }>;
    updateStatus(id: string, body: {
        isActive: boolean;
    }, req: any): Promise<{
        message: string;
    }>;
    deactivate(id: string): Promise<{
        message: string;
    }>;
    activate(id: string): Promise<{
        message: string;
    }>;
    uploadAvatar(file: Express.Multer.File, req: any): Promise<{
        url: string;
        filename: string;
        originalName: string;
        size: number;
    }>;
    changePassword(req: any, changePasswordDto: ChangePasswordDto): Promise<{
        message: string;
    }>;
}
