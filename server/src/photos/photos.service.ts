import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PhotoVisibility, Prisma, UserRole } from '@prisma/client';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePhotoDto } from './dto/create-photo.dto';
import { QueryPhotosDto } from './dto/query-photos.dto';
import { UpdatePhotoDto } from './dto/update-photo.dto';

function normalizeTags(raw?: string): string | null {
  if (!raw) return null;
  const cleaned = Array.from(
    new Set(
      raw
        .split(',')
        .map((t) => t.trim().toLowerCase().replace(/^#+/, ''))
        .filter((t) => t.length > 0 && t.length <= 40),
    ),
  );
  return cleaned.length > 0 ? cleaned.slice(0, 12).join(',') : null;
}

@Injectable()
export class PhotosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  private readonly photoInclude = {
    user: {
      select: {
        id: true,
        username: true,
        fullName: true,
        avatar: true,
      },
    },
    category: {
      select: {
        id: true,
        name: true,
        slug: true,
      },
    },
    _count: {
      select: {
        likes: true,
        comments: true,
      },
    },
  } satisfies Prisma.PhotoInclude;

  private async attachLikedFlag<T extends { id: number }>(
    photos: T[],
    currentUserId?: number,
  ): Promise<(T & { isLiked: boolean })[]> {
    if (!currentUserId || photos.length === 0) {
      return photos.map((p) => ({ ...p, isLiked: false }));
    }
    const likes = await this.prisma.like.findMany({
      where: {
        userId: currentUserId,
        photoId: { in: photos.map((p) => p.id) },
      },
      select: { photoId: true },
    });
    const set = new Set(likes.map((l) => l.photoId));
    return photos.map((p) => ({ ...p, isLiked: set.has(p.id) }));
  }

  async findAll(query: QueryPhotosDto, currentUserId?: number) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const skip = (page - 1) * limit;

    const where: Prisma.PhotoWhereInput = {
      visibility: PhotoVisibility.PUBLIC,
      user: { isSuspended: false },
    };

    if (query.category && query.category.toLowerCase() !== 'all') {
      const numericId = Number(query.category);
      where.category = Number.isInteger(numericId) && numericId > 0
        ? { id: numericId }
        : { slug: query.category.toLowerCase() };
    }

    if (query.tag?.trim()) {
      where.tags = { contains: query.tag.trim().toLowerCase() };
    }

    if (query.q?.trim()) {
      const q = query.q.trim();
      where.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
        { tags: { contains: q.toLowerCase() } },
        { user: { username: { contains: q } } },
        { user: { fullName: { contains: q } } },
      ];
    }

    const orderBy: Prisma.PhotoOrderByWithRelationInput[] =
      query.sort === 'popular'
        ? [{ likes: { _count: 'desc' } }, { views: 'desc' }, { createdAt: 'desc' }]
        : [{ createdAt: 'desc' }];

    const [items, total] = await Promise.all([
      this.prisma.photo.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: this.photoInclude,
      }),
      this.prisma.photo.count({ where }),
    ]);

    const enriched = await this.attachLikedFlag(items, currentUserId);

    return {
      items: enriched,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      hasMore: skip + items.length < total,
    };
  }

  async getFeatured(limit = 8, currentUserId?: number) {
    const items = await this.prisma.photo.findMany({
      where: {
        visibility: PhotoVisibility.PUBLIC,
        user: { isSuspended: false },
      },
      orderBy: [{ isFeatured: 'desc' }, { likes: { _count: 'desc' } }, { createdAt: 'desc' }],
      take: limit,
      include: this.photoInclude,
    });
    return this.attachLikedFlag(items, currentUserId);
  }

  async getCommunityStats() {
    const now = new Date();
    const [photographers, photographs, collections, activeChallenges] = await Promise.all([
      this.prisma.user.count({ where: { isSuspended: false } }),
      this.prisma.photo.count({ where: { visibility: PhotoVisibility.PUBLIC } }),
      this.prisma.collection.count({ where: { isPublic: true } }),
      this.prisma.challenge.count({
        where: { startDate: { lte: now }, endDate: { gte: now } },
      }),
    ]);

    return { photographers, photographs, collections, activeChallenges };
  }

  async findOne(id: number, currentUserId?: number, currentUserRole?: UserRole) {
    const photo = await this.prisma.photo.findUnique({
      where: { id },
      include: {
        ...this.photoInclude,
        user: {
          select: {
            id: true,
            username: true,
            fullName: true,
            avatar: true,
            bio: true,
            location: true,
            _count: { select: { followers: true, photos: { where: { visibility: PhotoVisibility.PUBLIC } } } },
          },
        },
        comments: {
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { id: true, username: true, fullName: true, avatar: true } },
          },
        },
      },
    });

    if (!photo) {
      throw new NotFoundException('Photograph not found.');
    }

    const isOwner = currentUserId === photo.userId;
    const isAdmin = currentUserRole === UserRole.ADMIN;
    if (photo.visibility === PhotoVisibility.PRIVATE && !isOwner && !isAdmin) {
      throw new ForbiddenException('This photograph is private.');
    }

    // Increment views without blocking on failure
    if (!isOwner) {
      await this.prisma.photo.update({
        where: { id },
        data: { views: { increment: 1 } },
      }).catch(() => undefined);
    }

    const [likeRecord, followRecord, related] = await Promise.all([
      currentUserId
        ? this.prisma.like.findUnique({
            where: { userId_photoId: { userId: currentUserId, photoId: id } },
          })
        : Promise.resolve(null),
      currentUserId && !isOwner
        ? this.prisma.follow.findUnique({
            where: {
              followerId_followingId: {
                followerId: currentUserId,
                followingId: photo.userId,
              },
            },
          })
        : Promise.resolve(null),
      this.prisma.photo.findMany({
        where: {
          id: { not: id },
          visibility: PhotoVisibility.PUBLIC,
          user: { isSuspended: false },
          ...(photo.categoryId ? { categoryId: photo.categoryId } : {}),
        },
        orderBy: [{ likes: { _count: 'desc' } }, { createdAt: 'desc' }],
        take: 4,
        include: this.photoInclude,
      }),
    ]);

    const relatedWithLikes = await this.attachLikedFlag(related, currentUserId);

    return {
      ...photo,
      views: isOwner ? photo.views : photo.views + 1,
      isLiked: Boolean(likeRecord),
      isFollowingAuthor: Boolean(followRecord),
      isOwner,
      related: relatedWithLikes,
    };
  }

  async create(userId: number, file: Express.Multer.File, dto: CreatePhotoDto) {
    if (dto.categoryId) {
      const cat = await this.prisma.category.findUnique({ where: { id: dto.categoryId } });
      if (!cat) {
        throw new NotFoundException('Selected category does not exist.');
      }
    }

    const uploaded = await this.cloudinary.uploadImage(file, 'framespace/photos');

    try {
      const photo = await this.prisma.photo.create({
        data: {
          userId,
          categoryId: dto.categoryId ?? null,
          title: dto.title.trim(),
          description: dto.description?.trim() || null,
          imageUrl: uploaded.imageUrl,
          publicId: uploaded.publicId,
          width: uploaded.width,
          height: uploaded.height,
          tags: normalizeTags(dto.tags),
          visibility: dto.visibility ?? PhotoVisibility.PUBLIC,
        },
        include: this.photoInclude,
      });
      return { ...photo, isLiked: false };
    } catch (err) {
      await this.cloudinary.deleteImage(uploaded.publicId);
      throw err;
    }
  }

  async update(id: number, userId: number, role: UserRole, dto: UpdatePhotoDto) {
    const existing = await this.prisma.photo.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Photograph not found.');
    if (existing.userId !== userId && role !== UserRole.ADMIN) {
      throw new ForbiddenException('You can only edit your own photographs.');
    }

    if (dto.categoryId) {
      const cat = await this.prisma.category.findUnique({ where: { id: dto.categoryId } });
      if (!cat) throw new NotFoundException('Selected category does not exist.');
    }

    const data: Prisma.PhotoUpdateInput = {};
    if (dto.title !== undefined) data.title = dto.title.trim();
    if (dto.description !== undefined) data.description = dto.description.trim() || null;
    if (dto.tags !== undefined) data.tags = normalizeTags(dto.tags);
    if (dto.visibility !== undefined) data.visibility = dto.visibility;
    if (dto.categoryId !== undefined) {
      data.category = dto.categoryId
        ? { connect: { id: dto.categoryId } }
        : { disconnect: true };
    }

    const updated = await this.prisma.photo.update({
      where: { id },
      data,
      include: this.photoInclude,
    });
    const [enriched] = await this.attachLikedFlag([updated], userId);
    return enriched;
  }

  async remove(id: number, userId: number, role: UserRole) {
    const existing = await this.prisma.photo.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Photograph not found.');
    if (existing.userId !== userId && role !== UserRole.ADMIN) {
      throw new ForbiddenException('You can only delete your own photographs.');
    }

    await this.prisma.photo.delete({ where: { id } });
    await this.cloudinary.deleteImage(existing.publicId);

    return { message: 'Photograph deleted successfully.' };
  }
}
