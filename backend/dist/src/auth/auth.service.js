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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = require("bcrypt");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let AuthService = class AuthService {
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
    }
    async register(registerDto) {
        const { email, password, name, role, companyName, industry, companySize, website, location, description, } = registerDto;
        const normalizedEmail = email.toLowerCase().trim();
        const existingUser = await this.prisma.user.findUnique({
            where: { email: normalizedEmail },
        });
        if (existingUser) {
            throw new common_1.ConflictException(`This email is already registered as a ${existingUser.role.toLowerCase()}. Please use a different email or login with your existing account.`);
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await this.prisma.user.create({
            data: {
                email: normalizedEmail,
                password: hashedPassword,
                name,
                role: role || client_1.UserRole.CANDIDATE,
            },
        });
        if (user.role === 'CANDIDATE') {
            await this.prisma.candidate.create({
                data: { userId: user.id },
            });
        }
        else if (user.role === 'COMPANY_ADMIN') {
            await this.prisma.company.create({
                data: {
                    userId: user.id,
                    name: companyName || `${name}'s Company`,
                    description: description || 'Company description to be updated',
                    industry: industry || 'Technology',
                    size: companySize || '1-10',
                    website: website || '',
                    location: location || 'Location to be updated',
                },
            });
        }
        const token = this.generateToken(user);
        return {
            user: this.sanitizeUser(user),
            token,
        };
    }
    async login(loginDto) {
        const { email, password } = loginDto;
        const normalizedEmail = email.toLowerCase().trim();
        const user = await this.prisma.user.findUnique({
            where: { email: normalizedEmail },
            include: {
                candidate: true,
                hr: { include: { company: true } },
                company: true,
                careerAdvisor: true,
            },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        if (!user.isActive) {
            throw new common_1.UnauthorizedException('Your account has been deactivated. Please contact your administrator for assistance.');
        }
        const token = this.generateToken(user);
        return {
            user: this.sanitizeUser(user),
            token,
        };
    }
    async validateUser(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                candidate: true,
                hr: { include: { company: true } },
                company: true,
                careerAdvisor: true,
            },
        });
        if (!user || !user.isActive) {
            return null;
        }
        return this.sanitizeUser(user);
    }
    generateToken(user) {
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
        };
        return this.jwtService.sign(payload);
    }
    async googleLogin(googleUser) {
        const { email, firstName, lastName, avatar, providerId } = googleUser;
        const normalizedEmail = email.toLowerCase().trim();
        let user = await this.prisma.user.findUnique({
            where: { email: normalizedEmail },
            include: {
                candidate: true,
                hr: { include: { company: true } },
                company: true,
                careerAdvisor: true,
            },
        });
        if (!user) {
            const newUser = await this.prisma.user.create({
                data: {
                    email: normalizedEmail,
                    name: `${firstName} ${lastName}`,
                    password: '',
                    role: client_1.UserRole.CANDIDATE,
                    avatar: avatar,
                    isActive: true,
                },
            });
            await this.prisma.candidate.create({
                data: { userId: newUser.id },
            });
            user = await this.prisma.user.findUnique({
                where: { id: newUser.id },
                include: {
                    candidate: true,
                    hr: { include: { company: true } },
                    company: true,
                    careerAdvisor: true,
                },
            });
        }
        else {
            if (avatar && user.avatar !== avatar) {
                user = await this.prisma.user.update({
                    where: { id: user.id },
                    data: { avatar },
                    include: {
                        candidate: true,
                        hr: { include: { company: true } },
                        company: true,
                        careerAdvisor: true,
                    },
                });
            }
        }
        if (!user.isActive) {
            throw new common_1.UnauthorizedException('Your account has been deactivated. Please contact your administrator for assistance.');
        }
        const token = this.generateToken(user);
        return {
            user: this.sanitizeUser(user),
            token,
        };
    }
    sanitizeUser(user) {
        const { password, ...result } = user;
        return result;
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map