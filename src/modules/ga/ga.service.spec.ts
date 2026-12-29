import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { GaService } from './ga.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('GaService', () => {
  let service: GaService;
  let prisma: {
    blogPost: { findMany: jest.Mock; findFirst: jest.Mock };
    blogPostView: { findMany: jest.Mock };
    project: { findMany: jest.Mock; findFirst: jest.Mock };
    projectView: { findMany: jest.Mock };
  };

  beforeEach(async () => {
    prisma = {
      blogPost: { findMany: jest.fn(), findFirst: jest.fn() },
      blogPostView: { findMany: jest.fn() },
      project: { findMany: jest.fn(), findFirst: jest.fn() },
      projectView: { findMany: jest.fn() },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GaService,
        { provide: ConfigService, useValue: { get: jest.fn() } },
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<GaService>(GaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getContent', () => {
    it('combines first-party project views with GA page metrics', async () => {
      prisma.project.findMany.mockResolvedValue([
        { id: 'p1', slug: 'alpha', title: 'Alpha' },
        { id: 'p2', slug: 'beta', title: 'Beta' },
      ]);
      prisma.projectView.findMany.mockResolvedValue([
        { projectId: 'p1', ipAddress: '1.1.1.1', location: 'Kathmandu, Nepal' },
        { projectId: 'p1', ipAddress: '1.1.1.1', location: 'Kathmandu, Nepal' },
        { projectId: 'p1', ipAddress: '2.2.2.2', location: 'Austin, US' },
      ]);

      jest.spyOn(service as any, 'runReport').mockResolvedValue({
        rows: [
          {
            dimensionValues: [{ value: '/projects/alpha' }],
            metricValues: [{ value: '10' }, { value: '7' }, { value: '45.5' }],
          },
          {
            dimensionValues: [{ value: '/projects/beta/' }],
            metricValues: [{ value: '5' }, { value: '4' }, { value: '30' }],
          },
        ],
      });

      const result = await service.getContent({
        type: 'project',
        startDate: '2026-12-01',
        endDate: '2026-12-29',
        granularity: 'day',
      });

      expect(result.type).toBe('project');
      expect(result.summary).toEqual({
        totalViews: 3,
        uniqueIps: 2,
        gaPageviews: 15,
        gaUsers: 11,
        avgEngagementTime: 40.3,
      });
      expect(result.countries).toEqual([
        { country: 'Nepal', views: 2 },
        { country: 'US', views: 1 },
      ]);
      expect(result.items[0]).toEqual({
        id: 'p1',
        slug: 'alpha',
        title: 'Alpha',
        views: 3,
        uniqueIps: 2,
        gaPageviews: 10,
        gaUsers: 7,
        avgEngagementTime: 45.5,
      });
      expect(result.items[1]).toEqual({
        id: 'p2',
        slug: 'beta',
        title: 'Beta',
        views: 0,
        uniqueIps: 0,
        gaPageviews: 5,
        gaUsers: 4,
        avgEngagementTime: 30,
      });
    });

    it('falls back to 0s for GA metrics when GA fails', async () => {
      prisma.blogPost.findMany.mockResolvedValue([
        { id: 'b1', slug: 'post-one', title: 'Post One' },
      ]);
      prisma.blogPostView.findMany.mockResolvedValue([
        { blogPostId: 'b1', ipAddress: '3.3.3.3', location: 'London, UK' },
      ]);

      jest
        .spyOn(service as any, 'runReport')
        .mockRejectedValue(new Error('GA unavailable'));

      const result = await service.getContent({
        type: 'blog',
        startDate: '2026-12-01',
        endDate: '2026-12-29',
      });

      expect(result.summary).toEqual({
        totalViews: 1,
        uniqueIps: 1,
        gaPageviews: 0,
        gaUsers: 0,
        avgEngagementTime: 0,
      });
      expect(result.items[0].views).toBe(1);
      expect(result.items[0].gaPageviews).toBe(0);
    });
  });

  describe('getContentDetail', () => {
    it('throws NotFoundException when content item does not exist', async () => {
      prisma.project.findFirst.mockResolvedValue(null);

      await expect(
        service.getContentDetail('project', 'missing-id', {}),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws BadRequestException for invalid type', async () => {
      await expect(
        service.getContentDetail('invalid', 'id-1', {}),
      ).rejects.toThrow(BadRequestException);
    });

    it('returns detail analytics with GA fallback on error', async () => {
      prisma.blogPost.findFirst.mockResolvedValue({
        id: 'b1',
        slug: 'my-post',
        title: 'My Post',
      });
      prisma.blogPostView.findMany.mockResolvedValue([
        {
          id: 'v1',
          ipAddress: '1.2.3.4',
          location: 'Tokyo, Japan',
          userAgent: 'Mozilla/5.0',
          createdAt: new Date('2026-12-10T14:20:00.000Z'),
        },
        {
          id: 'v2',
          ipAddress: '1.2.3.4',
          location: null,
          userAgent: null,
          createdAt: new Date('2026-12-10T14:45:00.000Z'),
        },
      ]);

      jest
        .spyOn(service as any, 'runReport')
        .mockRejectedValue(new Error('GA down'));

      const result = await service.getContentDetail('blog', 'b1', {
        startDate: '2026-12-01',
        endDate: '2026-12-29',
        granularity: 'hour',
      });

      expect(result.item).toEqual({
        id: 'b1',
        slug: 'my-post',
        title: 'My Post',
      });
      expect(result.summary).toEqual({
        totalViews: 2,
        uniqueIps: 1,
        gaPageviews: 0,
        gaUsers: 0,
        avgEngagementTime: 0,
        engagementRate: 0,
      });
      expect(result.countries).toEqual([
        { country: 'Japan', views: 1 },
        { country: 'Unknown', views: 1 },
      ]);
      expect(result.timeseries).toEqual([
        { date: '2026-12-10', label: '2026-12-10 14:00', views: 2 },
      ]);
      expect(result.recentViews[0].createdAt).toBe('2026-12-10T14:20:00.000Z');
      expect(result.recentViews[1].location).toBeNull();
    });
  });
});
