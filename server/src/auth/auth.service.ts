import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const SAFE_USER_SELECT = {
  id: true,
  username: true,
  email: true,
  fullName: true,
  bio: true,
  location: true,
  website: true,
  avatar: true,
  role: true,
  isSuspended: true,
  createdAt: true,
  updatedAt: true,
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match.');
    }

    const email = dto.email.trim().toLowerCase();
    const username = dto.username.trim().toLowerCase();

    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
      select: { email: true, username: true },
    });

    if (existing) {
      if (existing.email === email) {
        throw new ConflictException('An account with this email already exists.');
      }
      throw new ConflictException('This username is already taken.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await this.prisma.user.create({
      data: {
        email,
        username,
        fullName: dto.fullName?.trim() || dto.username.trim(),
        passwordHash,
      },
      select: SAFE_USER_SELECT,
    });

    const accessToken = await this.signToken(user.id, user.username, user.role);

    return {
      accessToken,
      user,
    };
  }

  async login(dto: LoginDto) {
    const identifier = dto.identifier.trim().toLowerCase();

    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials. Please check your login details.');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials. Please check your login details.');
    }

    if (user.isSuspended) {
      throw new ForbiddenException('This account has been suspended by an administrator.');
    }

    const accessToken = await this.signToken(user.id, user.username, user.role);

    const { passwordHash: _ignored, avatarPublicId: _pubId, ...safeUser } = user;
    return {
      accessToken,
      user: safeUser,
    };
  }

  async getMe(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        ...SAFE_USER_SELECT,
        _count: {
          select: {
            photos: true,
            followers: true,
            following: true,
            collections: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Account not found.');
    }
    return user;
  }

  private async signToken(userId: number, username: string, role: string): Promise<string> {
    const expiresIn = this.configService.get<string>('JWT_EXPIRES_IN') || '7d';
    return this.jwtService.signAsync(
      { sub: userId, username, role },
      {
        secret: this.configService.get<string>('JWT_SECRET'),
        expiresIn: expiresIn as any,
      },
    );
  }
}
