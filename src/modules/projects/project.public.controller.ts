import { Controller, Get, Param, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { ProjectService } from './project.service';
import { SkipAuthCheck } from '../../decorators/public.decorator';
import { ResponseDto } from '../../common/response/response.dto';
import { PaginationSortQuery } from '../../decorators/pagination.decorator';
import { RequireSwaggerPaginationSort } from '../../decorators/swagger-pagination.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PublicGetProjectsDto } from './dto/get-projects.dto';
import { ProjectStatus } from 'generated/prisma/enums';

@ApiTags('Projects')
@ApiBearerAuth()
@Controller('public/projects')
@SkipAuthCheck()
export class PublicProjectController {
  constructor(private projectService: ProjectService) {}

  @Get()
  @RequireSwaggerPaginationSort()
  async findAll(
    @PaginationSortQuery() pagination: PaginationDto,
    @Query() query: PublicGetProjectsDto,
  ) {
    return new ResponseDto(
      await this.projectService.findAll(
        pagination,
        query.search,
        ProjectStatus.ACTIVE,
        query.tagId,
        query.tagSlug,
      ),
    );
  }

  @Get(':slug')
  async findOne(@Param('slug') slug: string) {
    return new ResponseDto(
      await this.projectService.findBySlug(slug, ProjectStatus.ACTIVE),
    );
  }

  @Post(':slug/view')
  async recordView(@Param('slug') slug: string, @Req() req: Request) {
    const forwarded = req.headers['x-forwarded-for'];
    const forwardedIp = Array.isArray(forwarded)
      ? forwarded[0]
      : typeof forwarded === 'string'
        ? forwarded.split(',')[0]?.trim()
        : undefined;
    const ipAddress =
      forwardedIp || req.ip || req.socket?.remoteAddress || 'unknown';
    const userAgent =
      typeof req.headers['user-agent'] === 'string'
        ? req.headers['user-agent']
        : undefined;

    return new ResponseDto(
      await this.projectService.recordView(
        slug,
        ipAddress,
        userAgent,
        req.headers,
      ),
    );
  }
}
