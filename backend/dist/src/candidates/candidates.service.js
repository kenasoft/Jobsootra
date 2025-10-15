"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CandidatesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let CandidatesService = class CandidatesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getProfile(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                candidate: {
                    include: {
                        experiences: {
                            orderBy: { startDate: 'desc' },
                        },
                        educations: {
                            orderBy: { startYear: 'desc' },
                        },
                    },
                },
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (user.candidate) {
            await this.prisma.candidate.update({
                where: { userId },
                data: { lastActiveAt: new Date() },
            });
        }
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
    async updateProfile(userId, updateCandidateDto) {
        const existingCandidate = await this.prisma.candidate.findUnique({
            where: { userId },
        });
        if (existingCandidate) {
            return this.prisma.candidate.update({
                where: { userId },
                data: updateCandidateDto,
                include: {
                    user: {
                        select: {
                            id: true,
                            email: true,
                            name: true,
                            phone: true,
                            avatar: true,
                            role: true,
                        },
                    },
                },
            });
        }
        else {
            return this.prisma.candidate.create({
                data: {
                    userId,
                    ...updateCandidateDto,
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            email: true,
                            name: true,
                            phone: true,
                            avatar: true,
                            role: true,
                        },
                    },
                },
            });
        }
    }
    async getSkillsSuggestions(query) {
        const allSkills = [
            'React', 'Angular', 'Vue.js', 'Next.js', 'Nuxt.js', 'Svelte',
            'TypeScript', 'JavaScript', 'HTML5', 'CSS3',
            'TailwindCSS', 'Bootstrap', 'Material-UI', 'Sass', 'Less',
            'Redux', 'MobX', 'Context API', 'Zustand', 'Recoil',
            'Webpack', 'Vite', 'Babel', 'ESLint', 'Prettier',
            'Node.js', 'Express.js', 'NestJS', 'Fastify', 'Koa',
            'Python', 'Django', 'Flask', 'FastAPI',
            'Java', 'Spring Boot', 'Hibernate',
            '.NET', 'C#', 'ASP.NET', 'Entity Framework',
            'PHP', 'Laravel', 'Symfony', 'CodeIgniter',
            'Ruby', 'Ruby on Rails',
            'Go', 'Gin', 'Echo',
            'Rust', 'Actix',
            'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch',
            'SQL Server', 'Oracle', 'SQLite', 'DynamoDB', 'Cassandra',
            'Prisma', 'TypeORM', 'Sequelize', 'Mongoose', 'Knex',
            'AWS', 'Azure', 'Google Cloud', 'DigitalOcean', 'Heroku',
            'Docker', 'Kubernetes', 'Docker Compose',
            'CI/CD', 'Jenkins', 'GitHub Actions', 'GitLab CI', 'CircleCI',
            'Terraform', 'Ansible', 'Chef', 'Puppet',
            'Nginx', 'Apache', 'Linux', 'Ubuntu', 'CentOS',
            'React Native', 'Flutter', 'Ionic',
            'iOS', 'Swift', 'SwiftUI', 'Objective-C',
            'Android', 'Kotlin', 'Java',
            'Jest', 'Mocha', 'Chai', 'Jasmine', 'Karma',
            'Cypress', 'Selenium', 'Playwright', 'Puppeteer',
            'JUnit', 'TestNG', 'PyTest', 'PHPUnit',
            'Git', 'GitHub', 'GitLab', 'Bitbucket',
            'REST API', 'GraphQL', 'gRPC', 'WebSocket',
            'Microservices', 'System Design', 'Design Patterns',
            'Agile', 'Scrum', 'Kanban', 'Jira', 'Trello',
            'Figma', 'Adobe XD', 'Sketch',
            'OAuth', 'JWT', 'Security', 'Authentication',
            'Performance Optimization', 'SEO', 'Accessibility',
            'Machine Learning', 'AI', 'Data Science', 'TensorFlow', 'PyTorch',
            'Blockchain', 'Web3', 'Solidity', 'Ethereum',
        ];
        if (query && query.length > 0) {
            const lowerQuery = query.toLowerCase();
            return allSkills.filter(skill => skill.toLowerCase().includes(lowerQuery)).slice(0, 20);
        }
        return allSkills;
    }
    calculateProfileCompletion(user, candidate, experienceCount = 0, educationCount = 0) {
        let score = 0;
        if (user.name)
            score += 5;
        if (user.email)
            score += 5;
        if (user.phone)
            score += 5;
        if (candidate?.location)
            score += 5;
        if (candidate?.currentRole)
            score += 5;
        if (candidate?.experience !== null && candidate?.experience !== undefined)
            score += 5;
        if (candidate?.expectedSalary)
            score += 5;
        if (candidate?.noticePeriod)
            score += 5;
        if (experienceCount >= 1)
            score += 15;
        if (educationCount >= 1)
            score += 15;
        if (candidate?.skills && candidate.skills.length >= 3)
            score += 15;
        if (candidate?.resume)
            score += 15;
        return Math.round(score);
    }
    async createExperience(userId, createExperienceDto) {
        const candidate = await this.prisma.candidate.findUnique({
            where: { userId },
        });
        if (!candidate) {
            throw new common_1.NotFoundException('Candidate profile not found');
        }
        return this.prisma.experience.create({
            data: {
                title: createExperienceDto.title,
                company: createExperienceDto.company,
                location: createExperienceDto.location,
                startDate: new Date(createExperienceDto.startDate),
                endDate: createExperienceDto.endDate ? new Date(createExperienceDto.endDate) : null,
                isCurrent: createExperienceDto.isCurrent || false,
                description: createExperienceDto.description,
                candidateId: candidate.id,
            },
        });
    }
    async getExperiences(userId) {
        const candidate = await this.prisma.candidate.findUnique({
            where: { userId },
        });
        if (!candidate) {
            throw new common_1.NotFoundException('Candidate profile not found');
        }
        return this.prisma.experience.findMany({
            where: { candidateId: candidate.id },
            orderBy: { startDate: 'desc' },
        });
    }
    async updateExperience(userId, experienceId, updateExperienceDto) {
        const candidate = await this.prisma.candidate.findUnique({
            where: { userId },
        });
        if (!candidate) {
            throw new common_1.NotFoundException('Candidate profile not found');
        }
        const experience = await this.prisma.experience.findFirst({
            where: { id: experienceId, candidateId: candidate.id },
        });
        if (!experience) {
            throw new common_1.NotFoundException('Experience not found');
        }
        return this.prisma.experience.update({
            where: { id: experienceId },
            data: {
                ...(updateExperienceDto.title && { title: updateExperienceDto.title }),
                ...(updateExperienceDto.company && { company: updateExperienceDto.company }),
                ...(updateExperienceDto.location !== undefined && { location: updateExperienceDto.location }),
                ...(updateExperienceDto.startDate && { startDate: new Date(updateExperienceDto.startDate) }),
                ...(updateExperienceDto.endDate !== undefined && {
                    endDate: updateExperienceDto.endDate ? new Date(updateExperienceDto.endDate) : null
                }),
                ...(updateExperienceDto.isCurrent !== undefined && { isCurrent: updateExperienceDto.isCurrent }),
                ...(updateExperienceDto.description !== undefined && { description: updateExperienceDto.description }),
            },
        });
    }
    async deleteExperience(userId, experienceId) {
        const candidate = await this.prisma.candidate.findUnique({
            where: { userId },
        });
        if (!candidate) {
            throw new common_1.NotFoundException('Candidate profile not found');
        }
        const experience = await this.prisma.experience.findFirst({
            where: { id: experienceId, candidateId: candidate.id },
        });
        if (!experience) {
            throw new common_1.NotFoundException('Experience not found');
        }
        return this.prisma.experience.delete({
            where: { id: experienceId },
        });
    }
    async createEducation(userId, createEducationDto) {
        const candidate = await this.prisma.candidate.findUnique({
            where: { userId },
        });
        if (!candidate) {
            throw new common_1.NotFoundException('Candidate profile not found');
        }
        return this.prisma.education.create({
            data: {
                ...createEducationDto,
                candidateId: candidate.id,
            },
        });
    }
    async getEducations(userId) {
        const candidate = await this.prisma.candidate.findUnique({
            where: { userId },
        });
        if (!candidate) {
            throw new common_1.NotFoundException('Candidate profile not found');
        }
        return this.prisma.education.findMany({
            where: { candidateId: candidate.id },
            orderBy: { startYear: 'desc' },
        });
    }
    async updateEducation(userId, educationId, updateEducationDto) {
        const candidate = await this.prisma.candidate.findUnique({
            where: { userId },
        });
        if (!candidate) {
            throw new common_1.NotFoundException('Candidate profile not found');
        }
        const education = await this.prisma.education.findFirst({
            where: { id: educationId, candidateId: candidate.id },
        });
        if (!education) {
            throw new common_1.NotFoundException('Education not found');
        }
        return this.prisma.education.update({
            where: { id: educationId },
            data: updateEducationDto,
        });
    }
    async deleteEducation(userId, educationId) {
        const candidate = await this.prisma.candidate.findUnique({
            where: { userId },
        });
        if (!candidate) {
            throw new common_1.NotFoundException('Candidate profile not found');
        }
        const education = await this.prisma.education.findFirst({
            where: { id: educationId, candidateId: candidate.id },
        });
        if (!education) {
            throw new common_1.NotFoundException('Education not found');
        }
        return this.prisma.education.delete({
            where: { id: educationId },
        });
    }
    async getCertifications(userId) {
        const candidate = await this.prisma.candidate.findUnique({
            where: { userId },
        });
        if (!candidate) {
            throw new common_1.NotFoundException('Candidate profile not found');
        }
        return this.prisma.certification.findMany({
            where: { candidateId: candidate.id },
            orderBy: { issueDate: 'desc' },
        });
    }
    async createCertification(userId, createCertificationDto) {
        const candidate = await this.prisma.candidate.findUnique({
            where: { userId },
        });
        if (!candidate) {
            throw new common_1.NotFoundException('Candidate profile not found');
        }
        return this.prisma.certification.create({
            data: {
                candidateId: candidate.id,
                ...createCertificationDto,
                issueDate: new Date(createCertificationDto.issueDate),
                expiryDate: createCertificationDto.expiryDate
                    ? new Date(createCertificationDto.expiryDate)
                    : null,
            },
        });
    }
    async updateCertification(userId, certificationId, updateCertificationDto) {
        const candidate = await this.prisma.candidate.findUnique({
            where: { userId },
        });
        if (!candidate) {
            throw new common_1.NotFoundException('Candidate profile not found');
        }
        const certification = await this.prisma.certification.findFirst({
            where: { id: certificationId, candidateId: candidate.id },
        });
        if (!certification) {
            throw new common_1.NotFoundException('Certification not found');
        }
        return this.prisma.certification.update({
            where: { id: certificationId },
            data: {
                ...updateCertificationDto,
                issueDate: updateCertificationDto.issueDate
                    ? new Date(updateCertificationDto.issueDate)
                    : undefined,
                expiryDate: updateCertificationDto.expiryDate
                    ? new Date(updateCertificationDto.expiryDate)
                    : null,
            },
        });
    }
    async deleteCertification(userId, certificationId) {
        const candidate = await this.prisma.candidate.findUnique({
            where: { userId },
        });
        if (!candidate) {
            throw new common_1.NotFoundException('Candidate profile not found');
        }
        const certification = await this.prisma.certification.findFirst({
            where: { id: certificationId, candidateId: candidate.id },
        });
        if (!certification) {
            throw new common_1.NotFoundException('Certification not found');
        }
        return this.prisma.certification.delete({
            where: { id: certificationId },
        });
    }
};
exports.CandidatesService = CandidatesService;
exports.CandidatesService = CandidatesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CandidatesService);
//# sourceMappingURL=candidates.service.js.map