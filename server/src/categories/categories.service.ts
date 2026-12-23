import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PhotoVisibility } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: {
            photos: { where: { visibility: PhotoVisibility.PUBLIC } },
          },
        },
      },
    });
  }

  async create(dto: CreateCategoryDto) {
    const slug = toSlug(dto.name);
    const existing = await this.prisma.category.findFirst({
      where: { OR: [{ name: dto.name.trim() }, { slug }] },
    });
    if (existing) {
      throw new ConflictException('A category with this name already exists.');
    }
    return this.prisma.category.create({
      data: {
        name: dto.name.trim(),
        slug,
        description: dto.description?.trim() || null,
        coverImage: dto.coverImage?.trim() || null,
      },
    });
  }

  async remove(id: number) {
    const cat = await this.prisma.category.findUnique({ where: { id } });
    if (!cat) throw new NotFoundException('Category not found.');
    await this.prisma.category.delete({ where: { id } });
    return { message: 'Category deleted.' };
  }
}
