import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PhotoVisibility, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  async listByPhoto(photoId: number, currentUserId?: number) {
    const photo = await this.prisma.photo.findUnique({
      where: { id: photoId },
      select: { id: true, userId: true, visibility: true },
    });
    if (!photo) throw new NotFoundException('Photograph not found.');
    if (photo.visibility === PhotoVisibility.PRIVATE && photo.userId !== currentUserId) {
      throw new ForbiddenException('You do not have access to this photograph.');
    }

    return this.prisma.comment.findMany({
      where: { photoId },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, username: true, fullName: true, avatar: true },
        },
      },
    });
  }

  async create(userId: number, photoId: number, dto: CreateCommentDto) {
    const photo = await this.prisma.photo.findUnique({
      where: { id: photoId },
      select: { id: true, userId: true, visibility: true },
    });
    if (!photo) throw new NotFoundException('Photograph not found.');
    if (photo.visibility === PhotoVisibility.PRIVATE && photo.userId !== userId) {
      throw new ForbiddenException('You cannot comment on a private photograph.');
    }

    return this.prisma.comment.create({
      data: {
        userId,
        photoId,
        content: dto.content.trim(),
      },
      include: {
        user: {
          select: { id: true, username: true, fullName: true, avatar: true },
        },
      },
    });
  }

  async remove(commentId: number, userId: number, role: UserRole) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
      select: { id: true, userId: true },
    });
    if (!comment) throw new NotFoundException('Comment not found.');
    if (comment.userId !== userId && role !== UserRole.ADMIN) {
      throw new ForbiddenException('You can only delete your own comments.');
    }

    await this.prisma.comment.delete({ where: { id: commentId } });
    return { message: 'Comment deleted.' };
  }
}
