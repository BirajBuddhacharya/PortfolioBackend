import { Test, TestingModule } from '@nestjs/testing';
import { BlogService } from './blog.service';
import { PrismaService } from '../../prisma/prisma.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { BlogStatus } from 'generated/prisma/enums';

describe('BlogService (tag filtering)', () => {
  let service: BlogService;
  let prisma: {
    blogPost: {
      findMany: jest.Mock;
      count: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      blogPost: {
        findMany: jest.fn(),
        count: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [BlogService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<BlogService>(BlogService);
  });

  it('filters public blog posts by tagSlug', async () => {
    prisma.blogPost.findMany.mockResolvedValue([]);

    await service.findPublic(new PaginationDto(false), undefined, 'nextjs');

    expect(prisma.blogPost.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: BlogStatus.ACTIVE,
          deletedAt: null,
          tags: { some: { slug: 'nextjs' } },
        },
      }),
    );
  });

  it('filters public blog posts by tagId', async () => {
    prisma.blogPost.findMany.mockResolvedValue([]);

    await service.findPublic(new PaginationDto(false), 'tag-123');

    expect(prisma.blogPost.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: BlogStatus.ACTIVE,
          deletedAt: null,
          tags: { some: { id: 'tag-123' } },
        },
      }),
    );
  });
});
