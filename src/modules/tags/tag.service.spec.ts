import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { TagService } from './tag.service';
import { PrismaService } from '../../prisma/prisma.service';
import { BlogStatus, ProjectStatus } from 'generated/prisma/enums';
import { slugifyTag } from './tag-slug.util';

describe('TagService', () => {
  let service: TagService;
  let prisma: {
    tag: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      create: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      tag: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [TagService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<TagService>(TagService);
  });

  describe('slugifyTag', () => {
    it('normalizes names into URL-safe lowercase slugs', () => {
      expect(slugifyTag('Data Processing')).toBe('data-processing');
      expect(slugifyTag('C++ / ML & AI!')).toBe('c-ml-ai');
      expect(slugifyTag('  Next.js  ')).toBe('next-js');
      expect(slugifyTag('---')).toBe('tag');
    });
  });

  describe('create', () => {
    it('auto-generates a unique slug from name when creating a new tag', async () => {
      prisma.tag.findUnique
        .mockResolvedValueOnce(null) // existing by name
        .mockResolvedValueOnce(null); // slug check
      prisma.tag.create.mockResolvedValue({
        id: 't1',
        name: 'Data Processing',
        slug: 'data-processing',
        color: '#2563EB',
      });

      const result = await service.create({
        name: 'Data Processing',
        color: '#2563EB',
      });

      expect(result.slug).toBe('data-processing');
      expect(prisma.tag.create).toHaveBeenCalledWith({
        data: {
          name: 'Data Processing',
          slug: 'data-processing',
          color: '#2563EB',
        },
      });
    });

    it('appends a numeric suffix when the generated slug already exists', async () => {
      prisma.tag.findUnique
        .mockResolvedValueOnce(null) // existing by name
        .mockResolvedValueOnce({ id: 'other' }) // 'ml-ai' taken
        .mockResolvedValueOnce(null); // 'ml-ai-2' free
      prisma.tag.create.mockResolvedValue({
        id: 't2',
        name: 'ML & AI',
        slug: 'ml-ai-2',
        color: null,
      });

      const result = await service.create({ name: 'ML & AI' });

      expect(result.slug).toBe('ml-ai-2');
      expect(prisma.tag.create).toHaveBeenCalledWith({
        data: {
          name: 'ML & AI',
          slug: 'ml-ai-2',
          color: undefined,
        },
      });
    });

    it('returns the existing tag without creating a duplicate when name matches', async () => {
      const existing = {
        id: 't1',
        name: 'RAG',
        slug: 'rag',
        color: null,
      };
      prisma.tag.findUnique.mockResolvedValueOnce(existing);

      const result = await service.create({ name: 'RAG' });

      expect(result).toBe(existing);
      expect(prisma.tag.create).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('restricts _count to ACTIVE non-deleted projects and blog posts for public queries', async () => {
      prisma.tag.findMany.mockResolvedValue([]);

      await service.findAll(undefined, undefined, true);

      expect(prisma.tag.findMany).toHaveBeenCalledWith({
        where: undefined,
        include: {
          _count: {
            select: {
              projects: {
                where: { status: ProjectStatus.ACTIVE, deletedAt: null },
              },
              blogPosts: {
                where: { status: BlogStatus.ACTIVE, deletedAt: null },
              },
            },
          },
        },
        orderBy: undefined,
      });
    });
  });

  describe('findPublicBySlug', () => {
    it('returns tag with slug and active-only counts when found', async () => {
      const tag = {
        id: 't1',
        name: 'NextJS',
        slug: 'nextjs',
        color: '#FF6B6B',
        createdAt: new Date('2026-10-04T08:39:53.655Z'),
        _count: { projects: 2, blogPosts: 1 },
      };
      prisma.tag.findUnique.mockResolvedValue(tag);

      const result = await service.findPublicBySlug('nextjs');

      expect(result).toEqual(tag);
      expect(prisma.tag.findUnique).toHaveBeenCalledWith({
        where: { slug: 'nextjs' },
        select: {
          id: true,
          name: true,
          slug: true,
          color: true,
          createdAt: true,
          _count: {
            select: {
              projects: {
                where: { status: ProjectStatus.ACTIVE, deletedAt: null },
              },
              blogPosts: {
                where: { status: BlogStatus.ACTIVE, deletedAt: null },
              },
            },
          },
        },
      });
    });

    it('throws NotFoundException when slug does not exist', async () => {
      prisma.tag.findUnique.mockResolvedValue(null);

      await expect(service.findPublicBySlug('missing-tag')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
