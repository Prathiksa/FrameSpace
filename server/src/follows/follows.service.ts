import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FollowsService {
  constructor(private readonly prisma: PrismaService) {}

  async follow(followerId: number, followingId: number) {
    if (followerId === followingId) {
      throw new BadRequestException('You cannot follow yourself.');
    }

    const target = await this.prisma.user.findUnique({
      where: { id: followingId },
      select: { id: true, isSuspended: true },
    });
    if (!target || target.isSuspended) {
      throw new NotFoundException('Photographer not found.');
    }

    await this.prisma.follow.upsert({
      where: { followerId_followingId: { followerId, followingId } },
      update: {},
      create: { followerId, followingId },
    });

    const followersCount = await this.prisma.follow.count({ where: { followingId } });
    return { following: true, followersCount };
  }

  async unfollow(followerId: number, followingId: number) {
    await this.prisma.follow.deleteMany({
      where: { followerId, followingId },
    });
    const followersCount = await this.prisma.follow.count({ where: { followingId } });
    return { following: false, followersCount };
  }
}
