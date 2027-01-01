import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { TagsOrderEnum } from './enum/tags-order.enum';
import { Prisma } from 'generated/prisma/browser';
import { BlogStatus, ProjectStatus } from 'generated/prisma/enums';
import { slugifyTag } from './tag-slug.util';

const PUBLIC_COUNT_SELECT = {
  projects: {
    where: { status: ProjectStatus.ACTIVE, deletedAt: null },
  },
  blogPosts: {
    where: { status: BlogStatus.ACTIVE, deletedAt: null },
  },
};

@Injectable()
export class TagService {
  constructor(private prisma: PrismaService) {}

  private async uniqueSlug(base: string, excludeId?: string): Promise<string> {
    const normalized = slugifyTag(base);
    let slug = normalized;
    let n = 1;
    while (true) {
      const existing = await this.prisma.tag.findUnique({
        where: { slug },
        select: { id: true },
      });
      if (!existing || existing.id === excludeId) return slug;
      slug = `${normalized}-${++n}`;
    }
  }

  async findAll(search?: string, orderBy?: TagsOrderEnum, publicOnly = false) {
    const buildSort = (
      orderBy?: TagsOrderEnum,
    ):
      | Prisma.TagOrderByWithRelationInput
      | Prisma.TagOrderByWithRelationInput[]
      | undefined => {
      if (orderBy === TagsOrderEnum.PROJECT) {
        return { projects: { _count: 'desc' } };
      } else if (orderBy === TagsOrderEnum.BLOG) {
        return { blogPosts: { _count: 'desc' } };
      }
      return undefined;
    };

    return await this.prisma.tag.findMany({
      where: search
        ? { name: { contains: search, mode: 'insensitive' } }
        : undefined,
      include: {
        _count: {
          select: publicOnly
            ? PUBLIC_COUNT_SELECT
            : { projects: true, blogPosts: true },
        },
      },
      orderBy: buildSort(orderBy),
    });
  }

  async findPublicBySlug(slug: string) {
    const tag = await this.prisma.tag.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        color: true,
        createdAt: true,
        _count: { select: PUBLIC_COUNT_SELECT },
      },
    });
    if (!tag) throw new NotFoundException('Requested data not found');
    return tag;
  }

  async create(dto: CreateTagDto) {
    const existing = await this.prisma.tag.findUnique({
      where: { name: dto.name },
    });
    if (existing) return existing;

    const slug = await this.uniqueSlug(dto.slug ?? dto.name);
    return this.prisma.tag.create({
      data: { name: dto.name, slug, color: dto.color },
    });
  }

  delete(id: string) {
    return this.prisma.tag.delete({ where: { id } });
  }
}
