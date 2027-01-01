import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ProjectService } from './project.service';
import { PrismaService } from '../../prisma/prisma.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { ProjectStatus } from 'generated/prisma/enums';

describe('ProjectService (views)', () => {
  let service: ProjectService;
  let prisma: {
    project: { findFirst: jest.Mock; findMany: jest.Mock; count: jest.Mock };
    projectView: {
      create: jest.Mock;
      findMany: jest.Mock;
      count: jest.Mock;
      groupBy: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      project: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
      },
      projectView: {
        create: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        groupBy: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [ProjectService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<ProjectService>(ProjectService);
  });

  describe('recordView', () => {
    it('records a view for an active project and resolves local IP location', async () => {
      prisma.project.findFirst.mockResolvedValue({ id: 'p1' });
      prisma.projectView.create.mockResolvedValue({ id: 'v1' });

      const result = await service.recordView(
        'my-project',
        '127.0.0.1',
        'TestAgent/1.0',
      );

      expect(result).toEqual({ recorded: true });
      expect(prisma.project.findFirst).toHaveBeenCalledWith({
        where: {
          slug: 'my-project',
          deletedAt: null,
          status: ProjectStatus.ACTIVE,
        },
        select: { id: true },
      });
      expect(prisma.projectView.create).toHaveBeenCalledWith({
        data: {
          projectId: 'p1',
          ipAddress: '127.0.0.1',
          location: 'Localhost',
          userAgent: 'TestAgent/1.0',
        },
      });
    });

    it('throws NotFoundException when project is missing or inactive', async () => {
      prisma.project.findFirst.mockResolvedValue(null);

      await expect(service.recordView('missing', '127.0.0.1')).rejects.toThrow(
        NotFoundException,
      );
      expect(prisma.projectView.create).not.toHaveBeenCalled();
    });
  });

  describe('findViews', () => {
    it('returns totalViews, uniqueIps, and views for an existing project', async () => {
      const createdAt = new Date('2026-12-20T10:00:00.000Z');
      prisma.project.findFirst.mockResolvedValue({ id: 'p1' });
      prisma.projectView.findMany.mockResolvedValue([
        {
          id: 'v1',
          ipAddress: '127.0.0.1',
          location: 'Localhost',
          userAgent: 'UA',
          createdAt,
        },
      ]);
      prisma.projectView.count.mockResolvedValue(3);
      prisma.projectView.groupBy.mockResolvedValue([
        { ipAddress: '127.0.0.1' },
        { ipAddress: '10.0.0.2' },
      ]);

      const result = await service.findViews('p1');

      expect(result).toEqual({
        totalViews: 3,
        uniqueIps: 2,
        views: [
          {
            id: 'v1',
            ipAddress: '127.0.0.1',
            location: 'Localhost',
            userAgent: 'UA',
            createdAt,
          },
        ],
      });
    });

    it('throws NotFoundException when project does not exist', async () => {
      prisma.project.findFirst.mockResolvedValue(null);

      await expect(service.findViews('missing')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findBySlug', () => {
    it('flattens _count.views into viewCount', async () => {
      prisma.project.findFirst.mockResolvedValue({
        id: 'p1',
        slug: 'alpha',
        title: 'Alpha',
        tags: [],
        _count: { views: 7 },
      });

      const result = await service.findBySlug('alpha');
      expect(result).toMatchObject({ id: 'p1', slug: 'alpha', viewCount: 7 });
      expect('_count' in result).toBe(false);
    });
  });

  describe('findAll', () => {
    it('filters active projects by tagSlug while keeping tagId support', async () => {
      prisma.project.findMany.mockResolvedValue([]);

      await service.findAll(
        new PaginationDto(false),
        undefined,
        ProjectStatus.ACTIVE,
        undefined,
        'nextjs',
      );

      expect(prisma.project.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            deletedAt: null,
            status: ProjectStatus.ACTIVE,
            tags: { some: { slug: 'nextjs' } },
          },
        }),
      );

      await service.findAll(
        new PaginationDto(false),
        undefined,
        ProjectStatus.ACTIVE,
        'tag-1',
        undefined,
      );

      expect(prisma.project.findMany).toHaveBeenLastCalledWith(
        expect.objectContaining({
          where: {
            deletedAt: null,
            status: ProjectStatus.ACTIVE,
            tags: { some: { id: 'tag-1' } },
          },
        }),
      );
    });
  });
});
