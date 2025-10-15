import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateCandidateDto } from './dto/update-candidate.dto';
import { CreateExperienceDto } from './dto/create-experience.dto';
import { UpdateExperienceDto } from './dto/update-experience.dto';
import { CreateEducationDto } from './dto/create-education.dto';
import { UpdateEducationDto } from './dto/update-education.dto';

@Injectable()
export class CandidatesService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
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
      throw new NotFoundException('User not found');
    }

    // Update lastActiveAt when candidate views their profile
    if (user.candidate) {
      await this.prisma.candidate.update({
        where: { userId },
        data: { lastActiveAt: new Date() },
      });
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async updateProfile(userId: string, updateCandidateDto: UpdateCandidateDto) {
    // Check if candidate profile exists
    const existingCandidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (existingCandidate) {
      // Update existing candidate profile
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
    } else {
      // Create new candidate profile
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

  async getSkillsSuggestions(query?: string) {
    const allSkills = [
      // Frontend
      'React', 'Angular', 'Vue.js', 'Next.js', 'Nuxt.js', 'Svelte',
      'TypeScript', 'JavaScript', 'HTML5', 'CSS3',
      'TailwindCSS', 'Bootstrap', 'Material-UI', 'Sass', 'Less',
      'Redux', 'MobX', 'Context API', 'Zustand', 'Recoil',
      'Webpack', 'Vite', 'Babel', 'ESLint', 'Prettier',
      
      // Backend
      'Node.js', 'Express.js', 'NestJS', 'Fastify', 'Koa',
      'Python', 'Django', 'Flask', 'FastAPI',
      'Java', 'Spring Boot', 'Hibernate',
      '.NET', 'C#', 'ASP.NET', 'Entity Framework',
      'PHP', 'Laravel', 'Symfony', 'CodeIgniter',
      'Ruby', 'Ruby on Rails',
      'Go', 'Gin', 'Echo',
      'Rust', 'Actix',
      
      // Database
      'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch',
      'SQL Server', 'Oracle', 'SQLite', 'DynamoDB', 'Cassandra',
      'Prisma', 'TypeORM', 'Sequelize', 'Mongoose', 'Knex',
      
      // Cloud & DevOps
      'AWS', 'Azure', 'Google Cloud', 'DigitalOcean', 'Heroku',
      'Docker', 'Kubernetes', 'Docker Compose',
      'CI/CD', 'Jenkins', 'GitHub Actions', 'GitLab CI', 'CircleCI',
      'Terraform', 'Ansible', 'Chef', 'Puppet',
      'Nginx', 'Apache', 'Linux', 'Ubuntu', 'CentOS',
      
      // Mobile
      'React Native', 'Flutter', 'Ionic',
      'iOS', 'Swift', 'SwiftUI', 'Objective-C',
      'Android', 'Kotlin', 'Java',
      
      // Testing
      'Jest', 'Mocha', 'Chai', 'Jasmine', 'Karma',
      'Cypress', 'Selenium', 'Playwright', 'Puppeteer',
      'JUnit', 'TestNG', 'PyTest', 'PHPUnit',
      
      // Tools & Others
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
      return allSkills.filter(skill => 
        skill.toLowerCase().includes(lowerQuery)
      ).slice(0, 20); // Return max 20 suggestions
    }

    return allSkills;
  }

  calculateProfileCompletion(user: any, candidate: any, experienceCount: number = 0, educationCount: number = 0): number {
    let score = 0;

    // Basic Info (20%)
    if (user.name) score += 5;
    if (user.email) score += 5;
    if (user.phone) score += 5;
    if (candidate?.location) score += 5;

    // Professional Details (20%)
    if (candidate?.currentRole) score += 5;
    if (candidate?.experience !== null && candidate?.experience !== undefined) score += 5;
    if (candidate?.expectedSalary) score += 5;
    if (candidate?.noticePeriod) score += 5;

    // Experience (15%)
    if (experienceCount >= 1) score += 15;

    // Education (15%)
    if (educationCount >= 1) score += 15;

    // Skills (15%)
    if (candidate?.skills && candidate.skills.length >= 3) score += 15;

    // Resume (15%)
    if (candidate?.resume) score += 15;

    return Math.round(score);
  }

  // Experience Management
  async createExperience(userId: string, createExperienceDto: CreateExperienceDto) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (!candidate) {
      throw new NotFoundException('Candidate profile not found');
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

  async getExperiences(userId: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (!candidate) {
      throw new NotFoundException('Candidate profile not found');
    }

    return this.prisma.experience.findMany({
      where: { candidateId: candidate.id },
      orderBy: { startDate: 'desc' },
    });
  }

  async updateExperience(userId: string, experienceId: string, updateExperienceDto: UpdateExperienceDto) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (!candidate) {
      throw new NotFoundException('Candidate profile not found');
    }

    // Verify experience belongs to this candidate
    const experience = await this.prisma.experience.findFirst({
      where: { id: experienceId, candidateId: candidate.id },
    });

    if (!experience) {
      throw new NotFoundException('Experience not found');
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

  async deleteExperience(userId: string, experienceId: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (!candidate) {
      throw new NotFoundException('Candidate profile not found');
    }

    // Verify experience belongs to this candidate
    const experience = await this.prisma.experience.findFirst({
      where: { id: experienceId, candidateId: candidate.id },
    });

    if (!experience) {
      throw new NotFoundException('Experience not found');
    }

    return this.prisma.experience.delete({
      where: { id: experienceId },
    });
  }

  // Education Management
  async createEducation(userId: string, createEducationDto: CreateEducationDto) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (!candidate) {
      throw new NotFoundException('Candidate profile not found');
    }

    return this.prisma.education.create({
      data: {
        ...createEducationDto,
        candidateId: candidate.id,
      },
    });
  }

  async getEducations(userId: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (!candidate) {
      throw new NotFoundException('Candidate profile not found');
    }

    return this.prisma.education.findMany({
      where: { candidateId: candidate.id },
      orderBy: { startYear: 'desc' },
    });
  }

  async updateEducation(userId: string, educationId: string, updateEducationDto: UpdateEducationDto) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (!candidate) {
      throw new NotFoundException('Candidate profile not found');
    }

    // Verify education belongs to this candidate
    const education = await this.prisma.education.findFirst({
      where: { id: educationId, candidateId: candidate.id },
    });

    if (!education) {
      throw new NotFoundException('Education not found');
    }

    return this.prisma.education.update({
      where: { id: educationId },
      data: updateEducationDto,
    });
  }

  async deleteEducation(userId: string, educationId: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (!candidate) {
      throw new NotFoundException('Candidate profile not found');
    }

    // Verify education belongs to this candidate
    const education = await this.prisma.education.findFirst({
      where: { id: educationId, candidateId: candidate.id },
    });

    if (!education) {
      throw new NotFoundException('Education not found');
    }

    return this.prisma.education.delete({
      where: { id: educationId },
    });
  }

  // Certifications
  async getCertifications(userId: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (!candidate) {
      throw new NotFoundException('Candidate profile not found');
    }

    return this.prisma.certification.findMany({
      where: { candidateId: candidate.id },
      orderBy: { issueDate: 'desc' },
    });
  }

  async createCertification(userId: string, createCertificationDto: any) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (!candidate) {
      throw new NotFoundException('Candidate profile not found');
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

  async updateCertification(userId: string, certificationId: string, updateCertificationDto: any) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (!candidate) {
      throw new NotFoundException('Candidate profile not found');
    }

    // Verify certification belongs to this candidate
    const certification = await this.prisma.certification.findFirst({
      where: { id: certificationId, candidateId: candidate.id },
    });

    if (!certification) {
      throw new NotFoundException('Certification not found');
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

  async deleteCertification(userId: string, certificationId: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { userId },
    });

    if (!candidate) {
      throw new NotFoundException('Candidate profile not found');
    }

    // Verify certification belongs to this candidate
    const certification = await this.prisma.certification.findFirst({
      where: { id: certificationId, candidateId: candidate.id },
    });

    if (!certification) {
      throw new NotFoundException('Certification not found');
    }

    return this.prisma.certification.delete({
      where: { id: certificationId },
    });
  }
}
