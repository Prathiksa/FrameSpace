import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PhotoVisibility } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LikesService {
  constructor(private readonly prisma: PrismaService) {}

  async like(userId: number, photoId: number) {
    const photo = await this.prisma.photo.findUnique({
      where: { id: photoId },
      select: { id: true, userId: true, visibility: true },
    });
    if (!photo) throw new NotFoundException('Photograph not found.');
    if (photo.visibility === PhotoVisibility.PRIVATE && photo.userId !== userId) {
      throw new ForbiddenException('You cannot like a private photograph.');
    }

    await this.prisma.like.upsert({
      where: { userId_photoId: { userId, photoId } },
      update: {},
      create: { userId, photoId },
    });

    const likesCount = await this.prisma.like.count({ where: { photoId } });
    return { liked: true, likesCount };
  }

  async unlike(userId: number, photoId: number) {
    await this.prisma.like.deleteMany({
      where: { userId, photoId },
    });
    const likesCount = await this.prisma.like.count({ where: { photoId } });
    return { liked: false, likesCount };
  }
}
