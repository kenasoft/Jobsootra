import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UserRole } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { 
      email, 
      password, 
      name, 
      role,
      companyName,
      industry,
      companySize,
      website,
      location,
      description,
    } = registerDto;

    // Normalize email to lowercase
    const normalizedEmail = email.toLowerCase().trim();

    // Check if user exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      throw new ConflictException(
        `This email is already registered as a ${existingUser.role.toLowerCase()}. Please use a different email or login with your existing account.`
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email: normalizedEmail,
        password: hashedPassword,
        name,
        role: (role as UserRole) || UserRole.CANDIDATE,
      },
    });

    // Create role-specific profile
    if (user.role === 'CANDIDATE') {
      await this.prisma.candidate.create({
        data: { userId: user.id },
      });
    } else if (user.role === 'COMPANY_ADMIN') {
      // Create a company profile for the company admin with provided details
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

    // Generate token
    const token = this.generateToken(user);

    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // Normalize email to lowercase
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
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Your account has been deactivated. Please contact your administrator for assistance.');
    }

    const token = this.generateToken(user);

    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  async validateUser(userId: string) {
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

  private generateToken(user: any) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return this.jwtService.sign(payload);
  }

  async googleLogin(googleUser: any) {
    const { email, firstName, lastName, avatar, providerId } = googleUser;
    
    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();
    
    // Check if user exists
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
      // Create new user with Google account
      const newUser = await this.prisma.user.create({
        data: {
          email: normalizedEmail,
          name: `${firstName} ${lastName}`,
          password: '', // No password for OAuth users
          role: UserRole.CANDIDATE, // Default role
          avatar: avatar,
          isActive: true,
        },
      });
      
      // Create candidate profile
      await this.prisma.candidate.create({
        data: { userId: newUser.id },
      });
      
      // Fetch user with relations
      user = await this.prisma.user.findUnique({
        where: { id: newUser.id },
        include: {
          candidate: true,
          hr: { include: { company: true } },
          company: true,
          careerAdvisor: true,
        },
      });
    } else {
      // Update avatar if changed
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
      throw new UnauthorizedException('Your account has been deactivated. Please contact your administrator for assistance.');
    }
    
    const token = this.generateToken(user);
    
    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  private sanitizeUser(user: any) {
    const { password, ...result } = user;
    return result;
  }
}
