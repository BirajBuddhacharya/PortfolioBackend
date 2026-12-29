import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { AdminGaController } from './ga.admin.controller';
import { GaService } from './ga.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('GaController', () => {
  let controller: AdminGaController;
  let gaService: GaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdminGaController],
      providers: [
        GaService,
        { provide: ConfigService, useValue: { get: jest.fn() } },
        { provide: PrismaService, useValue: {} },
      ],
    }).compile();

    controller = module.get<AdminGaController>(AdminGaController);
    gaService = module.get<GaService>(GaService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('delegates getContent and getContentDetail to GaService', async () => {
    const overview = {
      type: 'project' as const,
      range: {
        startDate: '2026-12-01',
        endDate: '2026-12-29',
        granularity: 'day' as const,
      },
      summary: {
        totalViews: 0,
        uniqueIps: 0,
        gaPageviews: 0,
        gaUsers: 0,
        avgEngagementTime: 0,
      },
      countries: [],
      items: [],
    };
    const detail = {
      type: 'blog' as const,
      range: overview.range,
      item: { id: 'b1', slug: 'hello', title: 'Hello' },
      summary: {
        totalViews: 0,
        uniqueIps: 0,
        gaPageviews: 0,
        gaUsers: 0,
        avgEngagementTime: 0,
        engagementRate: 0,
      },
      countries: [],
      timeseries: [],
      recentViews: [],
    };

    jest.spyOn(gaService, 'getContent').mockResolvedValue(overview);
    jest.spyOn(gaService, 'getContentDetail').mockResolvedValue(detail);

    const overviewRes = await controller.getContent({ type: 'project' });
    expect(overviewRes.data).toEqual(overview);

    const detailRes = await controller.getContentDetail('blog', 'b1', {});
    expect(detailRes.data).toEqual(detail);
  });
});
