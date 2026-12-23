import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PhotoVisibility } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCollectionDto } from './dto/create-collection.dto';
import { UpdateCollectionDto } from './dto/update-collection.dto';

@Injectable()
export class CollectionsService {
  constructor(private readonly prisma: PrismaService) {}

  findMine(userId: number) {
    return this.prisma.collection.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: { select: { photos: true } },
        photos: {
          take: 4,
          orderBy: { createdAt: 'desc' },
          include: {
            photo: { select: { id: true, imageUrl: true, title: true } },
          },
        },
      },
    });
  }

  async findOne(id: number, currentUserId?: number) {
    const collection = await this.prisma.collection.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, username: true, fullName: true, avatar: true } },
        _count: { select: { photos: true } },
        photos: {
          orderBy: { createdAt: 'desc' },
          include: {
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

    if (!collection) throw new NotFoundException('Collection not found.');
    const isOwner = currentUserId === collection.userId;
    if (!collection.isPublic && !isOwner) {
      throw new ForbiddenException('This collection is private.');
    }

    // Filter private photos if viewer is not the owner of each photo
    const visiblePhotos = collection.photos
      .map((item) => item.photo)
      .filter((p) => p.visibility === PhotoVisibility.PUBLIC || p.userId === currentUserId);

    const likedSet = new Set<number>();
    if (currentUserId && visiblePhotos.length > 0) {
      const likes = await this.prisma.like.findMany({
        where: { userId: currentUserId, photoId: { in: visiblePhotos.map((p) => p.id) } },
        select: { photoId: true },
      });
      likes.forEach((l) => likedSet.add(l.photoId));
    }

    return {
      id: collection.id,
      name: collection.name,
      description: collection.description,
      isPublic: collection.isPublic,
      createdAt: collection.createdAt,
      updatedAt: collection.updatedAt,
      user: collection.user,
      isOwner,
      _count: { photos: visiblePhotos.length },
      photos: visiblePhotos.map((p) => ({ ...p, isLiked: likedSet.has(p.id) })),
    };
  }

  create(userId: number, dto: CreateCollectionDto) {
    return this.prisma.collection.create({
      data: {
        userId,
        name: dto.name.trim(),
        description: dto.description?.trim() || null,
        isPublic: dto.isPublic ?? true,
      },
      include: {
        _count: { select: { photos: true } },
        photos: { include: { photo: { select: { id: true, imageUrl: true, title: true } } } },
      },
    });
  }

  async update(id: number, userId: number, dto: UpdateCollectionDto) {
    const existing = await this.prisma.collection.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Collection not found.');
    if (existing.userId !== userId) {
      throw new ForbiddenException('You can only edit your own collections.');
    }

    return this.prisma.collection.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.description !== undefined ? { description: dto.description.trim() || null } : {}),
        ...(dto.isPublic !== undefined ? { isPublic: dto.isPublic } : {}),
      },
    });
  }

  async remove(id: number, userId: number) {
    const existing = await this.prisma.collection.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Collection not found.');
    if (existing.userId !== userId) {
      throw new ForbiddenException('You can only delete your own collections.');
    }
    await this.prisma.collection.delete({ where: { id } });
    return { message: 'Collection deleted.' };
  }

  async addPhoto(collectionId: number, userId: number, photoId: number) {
    const [collection, photo] = await Promise.all([
      this.prisma.collection.findUnique({ where: { id: collectionId } }),
      this.prisma.photo.findUnique({ where: { id: photoId } }),
    ]);
    if (!collection) throw new NotFoundException('Collection not found.');
    if (collection.userId !== userId) {
      throw new ForbiddenException('You can only modify your own collections.');
    }
    if (!photo) throw new NotFoundException('Photograph not found.');
    if (photo.visibility === PhotoVisibility.PRIVATE && photo.userId !== userId) {
      throw new ForbiddenException('Cannot add another user’s private photograph.');
    }

    await this.prisma.collectionPhoto.upsert({
      where: { collectionId_photoId: { collectionId, photoId } },
      update: {},
      create: { collectionId, photoId },
    });
    await this.prisma.collection.update({
      where: { id: collectionId },
      data: { updatedAt: new Date() },
    });
    return { message: 'Added to collection.', collectionId, photoId };
  }

  async removePhoto(collectionId: number, userId: number, photoId: number) {
    const collection = await this.prisma.collection.findUnique({ where: { id: collectionId } });
    if (!collection) throw new NotFoundException('Collection not found.');
    if (collection.userId !== userId) {
      throw new ForbiddenException('You can only modify your own collections.');
    }

    await this.prisma.collectionPhoto.deleteMany({
      where: { collectionId, photoId },
    });
    return { message: 'Removed from collection.', collectionId, photoId };
  }
}
