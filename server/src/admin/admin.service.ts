import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ReportStatus } from '@prisma/client';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  AdminUpdatePhotoDto,
  AdminUpdateReportDto,
  AdminUpdateUserDto,
} from './dto/admin-actions.dto';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  async getStats() {
    const now = new Date();
    const [totalUsers, totalPhotos, totalComments, activeChallenges, pendingReports, totalCollections] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.photo.count(),
        this.prisma.comment.count(),
        this.prisma.challenge.count({
          where: { startDate: { lte: now }, endDate: { gte: now } },
        }),
        this.prisma.report.count({ where: { status: ReportStatus.PENDING } }),
        this.prisma.collection.count(),
      ]);

    return {
      totalUsers,
      totalPhotos,
      totalComments,
      activeChallenges,
      pendingReports,
      totalCollections,
    };
  }

  async listUsers(q?: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const where = q?.trim()
      ? {
          OR: [
            { username: { contains: q.trim() } },
            { email: { contains: q.trim() } },
            { fullName: { contains: q.trim() } },
          ],
        }
      : {};

    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          username: true,
          email: true,
          fullName: true,
          avatar: true,
          role: true,
          isSuspended: true,
          createdAt: true,
          _count: { select: { photos: true, comments: true, followers: true } },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
  }

  async updateUser(targetId: number, currentAdminId: number, dto: AdminUpdateUserDto) {
    if (targetId === currentAdminId && dto.isSuspended) {
      throw new BadRequestException('You cannot suspend your own account.');
    }
    if (targetId === currentAdminId && dto.role && dto.role !== 'ADMIN') {
      throw new BadRequestException('You cannot remove your own admin role.');
    }
    const existing = await this.prisma.user.findUnique({ where: { id: targetId } });
    if (!existing) throw new NotFoundException('User not found.');

    return this.prisma.user.update({
      where: { id: targetId },
      data: {
        ...(dto.role !== undefined ? { role: dto.role } : {}),
        ...(dto.isSuspended !== undefined ? { isSuspended: dto.isSuspended } : {}),
      },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        role: true,
        isSuspended: true,
        updatedAt: true,
      },
    });
  }

  async listPhotos(q?: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const where = q?.trim()
      ? {
          OR: [
            { title: { contains: q.trim() } },
            { user: { username: { contains: q.trim() } } },
          ],
        }
      : {};

    const [items, total] = await Promise.all([
      this.prisma.photo.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          user: { select: { id: true, username: true, avatar: true } },
          category: { select: { id: true, name: true } },
          _count: { select: { likes: true, comments: true, reports: true } },
        },
      }),
      this.prisma.photo.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
  }

  async updatePhoto(id: number, dto: AdminUpdatePhotoDto) {
    const existing = await this.prisma.photo.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Photograph not found.');
    return this.prisma.photo.update({
      where: { id },
      data: {
        ...(dto.isFeatured !== undefined ? { isFeatured: dto.isFeatured } : {}),
        ...(dto.visibility !== undefined ? { visibility: dto.visibility } : {}),
      },
    });
  }

  async deletePhoto(id: number) {
    const existing = await this.prisma.photo.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Photograph not found.');
    await this.prisma.photo.delete({ where: { id } });
    await this.cloudinary.deleteImage(existing.publicId);
    return { message: 'Photograph removed by moderator.' };
  }

  async listReports(status?: ReportStatus, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const where = status ? { status } : {};

    const [items, total] = await Promise.all([
      this.prisma.report.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          reporter: { select: { id: true, username: true, email: true } },
          photo: {
            select: {
              id: true,
              title: true,
              imageUrl: true,
              visibility: true,
              user: { select: { id: true, username: true } },
            },
          },
        },
      }),
      this.prisma.report.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
  }

  async updateReport(id: number, dto: AdminUpdateReportDto) {
    const existing = await this.prisma.report.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Report not found.');

    return this.prisma.report.update({
      where: { id },
      data: {
        status: dto.status,
        ...(dto.adminNote !== undefined ? { adminNote: dto.adminNote.trim() || null } : {}),
      },
    });
  }
}
