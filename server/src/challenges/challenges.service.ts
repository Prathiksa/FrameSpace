import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PhotoVisibility, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateChallengeDto, UpdateChallengeDto } from './dto/challenge.dto';

export type ChallengeStatus = 'active' | 'upcoming' | 'completed';

function computeStatus(startDate: Date, endDate: Date): ChallengeStatus {
  const now = new Date();
  if (now < startDate) return 'upcoming';
  if (now > endDate) return 'completed';
  return 'active';
}

@Injectable()
export class ChallengesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(statusFilter?: string) {
    const now = new Date();
    const where: Record<string, any> = {};

    if (statusFilter === 'active') {
      where.startDate = { lte: now };
      where.endDate = { gte: now };
    } else if (statusFilter === 'upcoming') {
      where.startDate = { gt: now };
    } else if (statusFilter === 'completed') {
      where.endDate = { lt: now };
    }

    const challenges = await this.prisma.challenge.findMany({
      where,
      orderBy: [{ startDate: 'desc' }],
      include: {
        _count: { select: { entries: true } },
        entries: {
          take: 3,
          orderBy: { createdAt: 'desc' },
          include: {
            photo: { select: { id: true, imageUrl: true, title: true } },
          },
        },
      },
    });

    return challenges.map((c) => ({
      ...c,
      status: computeStatus(c.startDate, c.endDate),
    }));
  }

  async findOne(id: number, currentUserId?: number) {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id },
      include: {
        _count: { select: { entries: true } },
        entries: {
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { id: true, username: true, fullName: true, avatar: true } },
            photo: {
              include: {
                user: { select: { id: true, username: true, fullName: true, avatar: true } },
                category: { select: { id: true, name: true, slug: true } },
                _count: { select: { likes: true, comments: true } },
              },
            },
          },
        },
      },
    });

    if (!challenge) throw new NotFoundException('Challenge not found.');

    const visibleEntries = challenge.entries.filter(
      (e) => e.photo.visibility === PhotoVisibility.PUBLIC || e.photo.userId === currentUserId,
    );

    const likedSet = new Set<number>();
    if (currentUserId && visibleEntries.length > 0) {
      const likes = await this.prisma.like.findMany({
        where: {
          userId: currentUserId,
          photoId: { in: visibleEntries.map((e) => e.photo.id) },
        },
        select: { photoId: true },
      });
      likes.forEach((l) => likedSet.add(l.photoId));
    }

    return {
      ...challenge,
      status: computeStatus(challenge.startDate, challenge.endDate),
      entries: visibleEntries.map((e) => ({
        ...e,
        photo: { ...e.photo, isLiked: likedSet.has(e.photo.id) },
      })),
    };
  }

  async create(dto: CreateChallengeDto) {
    const startDate = new Date(dto.startDate);
    const endDate = new Date(dto.endDate);
    if (endDate <= startDate) {
      throw new BadRequestException('End date must be after start date.');
    }

    const challenge = await this.prisma.challenge.create({
      data: {
        title: dto.title.trim(),
        theme: dto.theme.trim(),
        description: dto.description.trim(),
        coverImage: dto.coverImage?.trim() || null,
        startDate,
        endDate,
      },
    });
    return { ...challenge, status: computeStatus(challenge.startDate, challenge.endDate) };
  }

  async update(id: number, dto: UpdateChallengeDto) {
    const existing = await this.prisma.challenge.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Challenge not found.');

    const startDate = dto.startDate ? new Date(dto.startDate) : existing.startDate;
    const endDate = dto.endDate ? new Date(dto.endDate) : existing.endDate;
    if (endDate <= startDate) {
      throw new BadRequestException('End date must be after start date.');
    }

    const updated = await this.prisma.challenge.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.theme !== undefined ? { theme: dto.theme.trim() } : {}),
        ...(dto.description !== undefined ? { description: dto.description.trim() } : {}),
        ...(dto.coverImage !== undefined ? { coverImage: dto.coverImage.trim() || null } : {}),
        startDate,
        endDate,
      },
    });
    return { ...updated, status: computeStatus(updated.startDate, updated.endDate) };
  }

  async remove(id: number) {
    const existing = await this.prisma.challenge.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Challenge not found.');
    await this.prisma.challenge.delete({ where: { id } });
    return { message: 'Challenge deleted.' };
  }

  async submitEntry(challengeId: number, userId: number, photoId: number) {
    const [challenge, photo] = await Promise.all([
      this.prisma.challenge.findUnique({ where: { id: challengeId } }),
      this.prisma.photo.findUnique({ where: { id: photoId } }),
    ]);

    if (!challenge) throw new NotFoundException('Challenge not found.');
    const status = computeStatus(challenge.startDate, challenge.endDate);
    if (status !== 'active') {
      throw new BadRequestException(
        status === 'upcoming'
          ? 'This challenge has not started yet.'
          : 'This challenge has already ended.',
      );
    }

    if (!photo) throw new NotFoundException('Photograph not found.');
    if (photo.userId !== userId) {
      throw new ForbiddenException('You can only submit your own photographs.');
    }
    if (photo.visibility !== PhotoVisibility.PUBLIC) {
      throw new BadRequestException('Only public photographs can be submitted to a challenge.');
    }

    const existing = await this.prisma.challengeEntry.findUnique({
      where: { challengeId_photoId: { challengeId, photoId } },
    });
    if (existing) {
      throw new ConflictException('This photograph has already been submitted to this challenge.');
    }

    return this.prisma.challengeEntry.create({
      data: { challengeId, photoId, userId },
      include: {
        user: { select: { id: true, username: true, fullName: true, avatar: true } },
        photo: {
          include: {
            user: { select: { id: true, username: true, fullName: true, avatar: true } },
            category: { select: { id: true, name: true, slug: true } },
            _count: { select: { likes: true, comments: true } },
          },
        },
      },
    });
  }

  async removeEntry(challengeId: number, photoId: number, userId: number, role: UserRole) {
    const entry = await this.prisma.challengeEntry.findUnique({
      where: { challengeId_photoId: { challengeId, photoId } },
    });
    if (!entry) throw new NotFoundException('Challenge entry not found.');
    if (entry.userId !== userId && role !== UserRole.ADMIN) {
      throw new ForbiddenException('You can only withdraw your own entries.');
    }
    await this.prisma.challengeEntry.delete({ where: { id: entry.id } });
    return { message: 'Entry withdrawn.' };
  }
}
