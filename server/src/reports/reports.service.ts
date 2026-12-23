import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(reporterId: number, dto: CreateReportDto) {
    const photo = await this.prisma.photo.findUnique({
      where: { id: dto.photoId },
      select: { id: true },
    });
    if (!photo) throw new NotFoundException('Photograph not found.');

    return this.prisma.report.create({
      data: {
        reporterId,
        photoId: dto.photoId,
        reason: dto.reason.trim(),
      },
      select: {
        id: true,
        photoId: true,
        reason: true,
        status: true,
        createdAt: true,
      },
    });
  }
}
