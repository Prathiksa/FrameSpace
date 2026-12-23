import { Injectable, NotFoundException } from '@nestjs/common';
import { PhotoVisibility } from '@prisma/client';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

const PUBLIC_USER_SELECT = {
  id: true,
  username: true,
  fullName: true,
  bio: true,
  location: true,
  website: true,
  avatar: true,
  role: true,
  createdAt: true,
};

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  async getFeatured(limit = 6, currentUserId?: number) {
    const users = await this.prisma.user.findMany({
      where: { isSuspended: false },
      select: {
        ...PUBLIC_USER_SELECT,
        _count: {
          select: {
            photos: { where: { visibility: PhotoVisibility.PUBLIC } },
            followers: true,
            following: true,
          },
        },
        photos: {
          where: { visibility: PhotoVisibility.PUBLIC },
          take: 3,
          orderBy: { createdAt: 'desc' },
          select: { id: true, imageUrl: true, title: true },
        },
      },
      orderBy: [{ followers: { _count: 'desc' } }, { photos: { _count: 'desc' } }],
      take: limit,
    });

    const followingSet = new Set<number>();
    if (currentUserId && users.length > 0) {
      const follows = await this.prisma.follow.findMany({
        where: {
          followerId: currentUserId,
          followingId: { in: users.map((u) => u.id) },
        },
        select: { followingId: true },
      });
      follows.forEach((f) => followingSet.add(f.followingId));
    }

    return users.map((u) => ({
      ...u,
      isFollowing: followingSet.has(u.id),
    }));
  }

  async searchUsers(query?: string, page = 1, limit = 12) {
    const q = query?.trim();
    const skip = (page - 1) * limit;
    const where = {
      isSuspended: false,
      ...(q
        ? {
            OR: [
              { username: { contains: q } },
              { fullName: { contains: q } },
              { location: { contains: q } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: {
          ...PUBLIC_USER_SELECT,
          _count: {
            select: {
              photos: { where: { visibility: PhotoVisibility.PUBLIC } },
              followers: true,
              following: true,
            },
          },
        },
        orderBy: { followers: { _count: 'desc' } },
        skip,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getByUsername(username: string, currentUserId?: number) {
    const user = await this.prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      select: {
        ...PUBLIC_USER_SELECT,
        isSuspended: true,
        _count: {
          select: {
            followers: true,
            following: true,
            photos: {
              where:
                currentUserId !== undefined
                  ? {}
                  : { visibility: PhotoVisibility.PUBLIC },
            },
            collections: { where: { isPublic: true } },
          },
        },
      },
    });

    if (!user || user.isSuspended) {
      throw new NotFoundException('Photographer not found.');
    }

    const isOwner = currentUserId === user.id;
    const [photoCount, collectionCount, followRecord] = await Promise.all([
      this.prisma.photo.count({
        where: {
          userId: user.id,
          ...(isOwner ? {} : { visibility: PhotoVisibility.PUBLIC }),
        },
      }),
      this.prisma.collection.count({
        where: {
          userId: user.id,
          ...(isOwner ? {} : { isPublic: true }),
        },
      }),
      currentUserId && !isOwner
        ? this.prisma.follow.findUnique({
            where: {
              followerId_followingId: {
                followerId: currentUserId,
                followingId: user.id,
              },
            },
          })
        : Promise.resolve(null),
    ]);

    const { isSuspended: _ignored, ...safe } = user;
    return {
      ...safe,
      _count: {
        followers: user._count.followers,
        following: user._count.following,
        photos: photoCount,
        collections: collectionCount,
      },
      isFollowing: Boolean(followRecord),
      isOwner,
    };
  }

  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const data: Record<string, string | null> = {};
    if (dto.fullName !== undefined) data.fullName = dto.fullName.trim() || null;
    if (dto.bio !== undefined) data.bio = dto.bio.trim() || null;
    if (dto.location !== undefined) data.location = dto.location.trim() || null;
    if (dto.website !== undefined) data.website = dto.website.trim() || null;

    return this.prisma.user.update({
      where: { id: userId },
      data,
      select: {
        ...PUBLIC_USER_SELECT,
        email: true,
        updatedAt: true,
      },
    });
  }

  async updateAvatar(userId: number, file: Express.Multer.File) {
    this.cloudinary.validateImageFile(file, 5 * 1024 * 1024);
    const existing = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { avatarPublicId: true },
    });

    const uploaded = await this.cloudinary.uploadImage(file, 'framespace/avatars');
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        avatar: uploaded.imageUrl,
        avatarPublicId: uploaded.publicId,
      },
      select: {
        ...PUBLIC_USER_SELECT,
        email: true,
        updatedAt: true,
      },
    });

    if (existing?.avatarPublicId) {
      await this.cloudinary.deleteImage(existing.avatarPublicId);
    }

    return updated;
  }

  async getFollowers(username: string, currentUserId?: number) {
    const user = await this.prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      select: { id: true },
    });
    if (!user) throw new NotFoundException('Photographer not found.');

    const rows = await this.prisma.follow.findMany({
      where: { followingId: user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        follower: {
          select: {
            ...PUBLIC_USER_SELECT,
            _count: { select: { photos: { where: { visibility: PhotoVisibility.PUBLIC } }, followers: true } },
          },
        },
      },
    });

    const followingIds = new Set<number>();
    if (currentUserId && rows.length > 0) {
      const myFollows = await this.prisma.follow.findMany({
        where: {
          followerId: currentUserId,
          followingId: { in: rows.map((r) => r.follower.id) },
        },
        select: { followingId: true },
      });
      myFollows.forEach((f) => followingIds.add(f.followingId));
    }

    return rows.map((r) => ({
      ...r.follower,
      isFollowing: followingIds.has(r.follower.id),
    }));
  }

  async getFollowing(username: string, currentUserId?: number) {
    const user = await this.prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      select: { id: true },
    });
    if (!user) throw new NotFoundException('Photographer not found.');

    const rows = await this.prisma.follow.findMany({
      where: { followerId: user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        following: {
          select: {
            ...PUBLIC_USER_SELECT,
            _count: { select: { photos: { where: { visibility: PhotoVisibility.PUBLIC } }, followers: true } },
          },
        },
      },
    });

    const followingIds = new Set<number>();
    if (currentUserId && rows.length > 0) {
      const myFollows = await this.prisma.follow.findMany({
        where: {
          followerId: currentUserId,
          followingId: { in: rows.map((r) => r.following.id) },
        },
        select: { followingId: true },
      });
      myFollows.forEach((f) => followingIds.add(f.followingId));
    }

    return rows.map((r) => ({
      ...r.following,
      isFollowing: followingIds.has(r.following.id),
    }));
  }

  async getUserPhotos(username: string, currentUserId?: number) {
    const user = await this.prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      select: { id: true },
    });
    if (!user) throw new NotFoundException('Photographer not found.');

    const isOwner = currentUserId === user.id;
    const photos = await this.prisma.photo.findMany({
      where: {
        userId: user.id,
        ...(isOwner ? {} : { visibility: PhotoVisibility.PUBLIC }),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, username: true, fullName: true, avatar: true } },
        category: { select: { id: true, name: true, slug: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    const likedSet = new Set<number>();
    if (currentUserId && photos.length > 0) {
      const likes = await this.prisma.like.findMany({
        where: { userId: currentUserId, photoId: { in: photos.map((p) => p.id) } },
        select: { photoId: true },
      });
      likes.forEach((l) => likedSet.add(l.photoId));
    }

    return photos.map((p) => ({
      ...p,
      isLiked: likedSet.has(p.id),
    }));
  }

  async getUserCollections(username: string, currentUserId?: number) {
    const user = await this.prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      select: { id: true },
    });
    if (!user) throw new NotFoundException('Photographer not found.');

    const isOwner = currentUserId === user.id;
    return this.prisma.collection.findMany({
      where: {
        userId: user.id,
        ...(isOwner ? {} : { isPublic: true }),
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        user: { select: { id: true, username: true, fullName: true, avatar: true } },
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
}
