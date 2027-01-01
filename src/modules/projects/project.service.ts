import { Injectable, NotFoundException } from '@nestjs/common';
import type { IncomingHttpHeaders } from 'http';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { Prisma } from './entity/project.entity';
import { ProjectStatus } from 'generated/prisma/enums';
import { resolveIpLocation } from '../blog/ip-location.util';

@Injectable()
export class ProjectService {
  constructor(private prisma: PrismaService) {}

  private toResponse<T extends { _count?: { views?: number } }>(project: T) {
    const { _count, ...rest } = project;
    return {
      ...rest,
      ...(_count?.views !== undefined ? { viewCount: _count.views } : {}),
    };
  }

  async findAll(
    pagination: PaginationDto,
    search?: string,
    status?: ProjectStatus,
    tagId?: string,
    tagSlug?: string,
  ) {
    const where: Prisma.ProjectWhereInput = {
      deletedAt: null,
      ...(status ? { status } : {}),
      ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
      ...(tagId || tagSlug
        ? {
            tags: {
              some: {
                ...(tagId ? { id: tagId } : {}),
                ...(tagSlug ? { slug: tagSlug } : {}),
              },
            },
          }
        : {}),
    };
    const orderBy: Prisma.ProjectOrderByWithRelationInput = { year: 'desc' };
    const include = {
      tags: true,
      _count: { select: { views: true } },
    };

    if (pagination.pagination) {
      const [result, total] = await Promise.all([
        this.prisma.project.findMany({
          where,
          orderBy,
          skip: pagination.skip,
          take: pagination.take,
          include,
        }),
        this.prisma.project.count({ where }),
      ]);
      return { result: result.map((p) => this.toResponse(p)), total };
    }

    const result = await this.prisma.project.findMany({
      where,
      orderBy,
      include,
    });
    return {
      result: result.map((p) => this.toResponse(p)),
      total: result.length,
    };
  }

  async findBySlug(slug: string, status?: ProjectStatus) {
    const project = await this.prisma.project.findFirst({
      where: { slug, deletedAt: null, status },
      include: { tags: true, _count: { select: { views: true } } },
    });
    if (!project) throw new NotFoundException('Requested data not found');
    return this.toResponse(project);
  }

  async findById(id: string) {
    const project = await this.prisma.project.findFirst({
      where: { id, deletedAt: null },
      include: { tags: true, _count: { select: { views: true } } },
    });
    if (!project) throw new NotFoundException('Requested data not found');
    return this.toResponse(project);
  }

  async recordView(
    slug: string,
    ipAddress: string,
    userAgent?: string,
    headers?: IncomingHttpHeaders,
  ) {
    const project = await this.prisma.project.findFirst({
      where: {
        slug,
        deletedAt: null,
        status: ProjectStatus.ACTIVE,
      },
      select: { id: true },
    });
    if (!project) throw new NotFoundException('Requested data not found');

    const location = await resolveIpLocation(ipAddress, headers);

    await this.prisma.projectView.create({
      data: {
        projectId: project.id,
        ipAddress,
        ...(location ? { location } : {}),
        ...(userAgent ? { userAgent } : {}),
      },
    });
    return { recorded: true };
  }

  async findViews(id: string) {
    const existing = await this.prisma.project.findFirst({
      where: { id, deletedAt: null },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('Requested data not found');

    const [rawViews, totalViews, uniqueIpGroups] = await Promise.all([
      this.prisma.projectView.findMany({
        where: { projectId: id },
        orderBy: { createdAt: 'desc' },
        take: 200,
        select: {
          id: true,
          ipAddress: true,
          location: true,
          userAgent: true,
          createdAt: true,
        },
      }),
      this.prisma.projectView.count({ where: { projectId: id } }),
      this.prisma.projectView.groupBy({
        by: ['ipAddress'],
        where: { projectId: id },
      }),
    ]);

    const views = await Promise.all(
      rawViews.map(async (v) => ({
        ...v,
        location: v.location ?? (await resolveIpLocation(v.ipAddress)),
      })),
    );

    return {
      totalViews,
      uniqueIps: uniqueIpGroups.length,
      views,
    };
  }

  private async uniqueSlug(base: string, excludeId?: string): Promise<string> {
    let slug = base;
    let n = 1;
    while (true) {
      const existing = await this.prisma.project.findFirst({
        where: { slug, deletedAt: null },
      });
      if (!existing || existing.id === excludeId) return slug;
      slug = `${base}-${++n}`;
    }
  }

  async create(dto: CreateProjectDto) {
    const { tagIds, ...rest } = dto;
    const slug = await this.uniqueSlug(rest.slug);
    return this.prisma.project.create({
      data: {
        ...rest,
        slug,
        gallery: rest.gallery ?? [],
        coverHeight: rest.coverHeight ?? 260,
        coverAccent: rest.coverAccent ?? '#FF6B6B',
        coverColor: rest.coverColor ?? '#141418',
        status: rest.status ?? ProjectStatus.ACTIVE,
        ...(tagIds?.length
          ? { tags: { connect: tagIds.map((id) => ({ id })) } }
          : {}),
      },
      include: { tags: true },
    });
  }

  async update(id: string, dto: UpdateProjectDto) {
    const existing = await this.findById(id);
    const { tagIds, ...rest } = dto;
    const slug =
      rest.slug && rest.slug !== existing.slug
        ? await this.uniqueSlug(rest.slug, id)
        : rest.slug;
    return this.prisma.project.update({
      where: { id },
      data: {
        ...(rest as any),
        ...(slug ? { slug } : {}),
        ...(tagIds !== undefined
          ? { tags: { set: tagIds.map((tid) => ({ id: tid })) } }
          : {}),
      },
      include: { tags: true },
    });
  }

  async softDelete(id: string) {
    await this.findById(id);
    return this.prisma.project.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
