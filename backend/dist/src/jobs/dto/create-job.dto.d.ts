export declare class CreateJobDto {
    companyId: string;
    title: string;
    description: string;
    location: string;
    salary: string;
    experience: string;
    type: string;
    skills: string[];
    benefits?: string[];
    positions?: number;
    deadline?: string;
}
