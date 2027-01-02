import { ConfigService } from '@nestjs/config';
import { BlogStatus } from '../../../../generated/prisma/enums';
import { MCP_SERVER_INSTRUCTIONS } from '../mcp.strategy';
import { PortfolioMcpToolsController } from './portfolio-mcp.tools';

describe('PortfolioMcpToolsController (blogs shareUrl)', () => {
  const createController = (
    frontendUrl = 'https://www.birajbuddhacharya.com.np/',
  ) => {
    const blogService = {
      findAllAdmin: jest.fn(),
      findBySlug: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };
    const configService = {
      get: jest.fn((key: string, fallback?: string) =>
        key === 'app.frontendUrl' ? frontendUrl : fallback,
      ),
    } as unknown as ConfigService;

    const controller = new PortfolioMcpToolsController(
      {} as never,
      blogService as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      configService,
    );

    return { controller, blogService };
  };

  const parseText = (res: { content: Array<{ type: string; text: string }> }) =>
    JSON.parse(res.content[0].text) as Record<string, unknown>;

  it('adds shareUrl without double slash for PRIVATE_SHARED on create', async () => {
    const { controller, blogService } = createController();
    blogService.create.mockResolvedValue({
      id: 'post-1',
      slug: 'private-note',
      status: BlogStatus.PRIVATE_SHARED,
      shareToken: 'tok-123',
    });

    const data = parseText(
      await controller.createBlog({
        title: 'Private Note',
        slug: 'private-note',
        status: BlogStatus.PRIVATE_SHARED,
      }),
    );

    expect(data.shareUrl).toBe(
      'https://www.birajbuddhacharya.com.np/share/tok-123',
    );
  });

  it('omits shareUrl for DRAFT and ACTIVE posts on create and update', async () => {
    const { controller, blogService } = createController(
      'https://www.birajbuddhacharya.com.np',
    );
    blogService.create.mockResolvedValue({
      id: 'post-2',
      slug: 'draft-note',
      status: BlogStatus.DRAFT,
      shareToken: null,
    });
    blogService.update.mockResolvedValue({
      id: 'post-3',
      slug: 'active-note',
      status: BlogStatus.ACTIVE,
      shareToken: 'old-token',
    });

    const created = parseText(
      await controller.createBlog({ title: 'Draft', slug: 'draft-note' }),
    );
    const updated = parseText(
      await controller.updateBlog({ id: 'post-3', status: BlogStatus.ACTIVE }),
    );

    expect(created.shareUrl).toBeUndefined();
    expect(updated.shareUrl).toBeUndefined();
  });

  it('adds shareUrl on blogs_get and blogs_list only for PRIVATE_SHARED posts', async () => {
    const { controller, blogService } = createController(
      'https://www.birajbuddhacharya.com.np',
    );
    blogService.findBySlug.mockResolvedValue({
      id: 'post-1',
      slug: 'private-note',
      status: BlogStatus.PRIVATE_SHARED,
      shareToken: 'tok-abc',
    });
    blogService.findAllAdmin.mockResolvedValue({
      total: 2,
      result: [
        {
          id: 'post-1',
          slug: 'private-note',
          status: BlogStatus.PRIVATE_SHARED,
          shareToken: 'tok-abc',
        },
        {
          id: 'post-2',
          slug: 'public-note',
          status: BlogStatus.ACTIVE,
          shareToken: null,
        },
      ],
    });

    const single = parseText(
      await controller.getBlog({ slug: 'private-note' }),
    );
    const list = parseText(await controller.listBlogs({})) as {
      result: Array<Record<string, unknown>>;
    };

    expect(single.shareUrl).toBe(
      'https://www.birajbuddhacharya.com.np/share/tok-abc',
    );
    expect(list.result[0].shareUrl).toBe(
      'https://www.birajbuddhacharya.com.np/share/tok-abc',
    );
    expect(list.result[1].shareUrl).toBeUndefined();
  });

  it('exposes server instructions mentioning private share URL and built-in markdown blocks', () => {
    expect(MCP_SERVER_INSTRUCTIONS).toContain('PRIVATE_SHARED');
    expect(MCP_SERVER_INSTRUCTIONS).toContain('/share/<shareToken>');
    expect(MCP_SERVER_INSTRUCTIONS).toContain('metrics');
    expect(MCP_SERVER_INSTRUCTIONS).toContain('mermaid');
    expect(MCP_SERVER_INSTRUCTIONS).toContain('xychart-beta');
    expect(MCP_SERVER_INSTRUCTIONS).toContain('katex');
  });
});
