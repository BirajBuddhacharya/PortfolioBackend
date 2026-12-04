import { Controller, Get, Param, Post, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { BlogService } from './blog.service';
import { SkipAuthCheck } from '../../decorators/public.decorator';
import { ResponseDto } from '../../common/response/response.dto';
import { PaginationSortQuery } from '../../decorators/pagination.decorator';
import { RequireSwaggerPaginationSort } from '../../decorators/swagger-pagination.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';

@ApiTags('Blog')
@Controller('public/blog')
@SkipAuthCheck()
export class BlogPublicController {
  constructor(private blogService: BlogService) {}

  @Get()
  @RequireSwaggerPaginationSort()
  async findAll(@PaginationSortQuery() pagination: PaginationDto) {
    return new ResponseDto(await this.blogService.findPublic(pagination));
  }

  @Get('share/:shareToken')
  async findShared(@Param('shareToken') shareToken: string) {
    return new ResponseDto(
      await this.blogService.findPublicByShareToken(shareToken),
    );
  }

  @Get(':slug')
  async findOne(@Param('slug') slug: string) {
    return new ResponseDto(await this.blogService.findPublicBySlug(slug));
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
      await this.blogService.recordView(
        slug,
        ipAddress,
        userAgent,
        req.headers,
      ),
    );
  }
}
