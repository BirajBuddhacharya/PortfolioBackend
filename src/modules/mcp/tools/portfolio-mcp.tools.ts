import { ConfigService } from '@nestjs/config';
import { McpController, Tool } from '@rekog/mcp-nest';
import { Payload } from '@nestjs/microservices';
import { z } from 'zod';
import {
  BlogStatus,
  ContactStatusEnum,
  ProjectStatus,
  ResumeSectionEnum,
} from '../../../../generated/prisma/enums';
import { SkipAuthCheck } from '../../../decorators/public.decorator';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { ProjectService } from '../../projects/project.service';
import { BlogService } from '../../blog/blog.service';
import { ProfileService } from '../../profile/profile.service';
import { ContactLinkService } from '../../contact/contact-link.service';
import { ContactBaseService } from '../../contact/common/contact.base.service';
import { ResumeService } from '../../resume/resume.service';
import { TagService } from '../../tags/tag.service';
import { TagsOrderEnum } from '../../tags/enum/tags-order.enum';
import { GalleryService } from '../../gallery/gallery.service';
import { DashboardService } from '../../dashboard/dashboard.service';
import { GaService } from '../../ga/ga.service';

const toResult = (data: unknown) => ({
  content: [
    {
      type: 'text' as const,
      text: JSON.stringify(data, null, 2),
    },
  ],
});

const paginationSchema = {
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
};

function toPagination(page?: number, limit?: number): PaginationDto {
  const safeLimit = limit ?? 20;
  const safePage = page ?? 1;
  return new PaginationDto(true, (safePage - 1) * safeLimit, safeLimit);
}

const MARKDOWN_COMPONENTS_HINT =
  'Supports built-in markdown blocks (use when helpful even if unspecified): ```metrics / ```stats (`Value | Label` KPI strip), ```mermaid (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`, `erDiagram`, `xychart-beta` — keep labels concise, `pie`, `quadrantChart`, `gantt`, `mindmap`, `gitGraph`), ```katex / ```math + inline `$...$`/`$$...$$`, GFM tables, blockquotes, headings (auto-TOC), zoomable images, and highlighted code blocks.';

const PRIVATE_SHARE_HINT =
  'Status PRIVATE_SHARED hides the post publicly, generates shareToken, and exposes it at <FRONTEND_URL>/share/<shareToken> (live: https://www.birajbuddhacharya.com.np/share/<shareToken>), returned as shareUrl.';

const gaQuerySchema = z.object({
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  granularity: z.enum(['hour', 'day']).optional(),
});

@McpController()
@SkipAuthCheck()
export class PortfolioMcpToolsController {
  constructor(
    private readonly projectService: ProjectService,
    private readonly blogService: BlogService,
    private readonly profileService: ProfileService,
    private readonly contactLinkService: ContactLinkService,
    private readonly contactBaseService: ContactBaseService,
    private readonly resumeService: ResumeService,
    private readonly tagService: TagService,
    private readonly galleryService: GalleryService,
    private readonly dashboardService: DashboardService,
    private readonly gaService: GaService,
    private readonly configService: ConfigService,
  ) {}

  private withShareUrl<
    T extends { status?: BlogStatus; shareToken?: string | null },
  >(post: T): T & { shareUrl?: string } {
    if (post.status !== BlogStatus.PRIVATE_SHARED || !post.shareToken) {
      return post;
    }
    const baseUrl = (
      this.configService.get<string>('app.frontendUrl') ??
      'http://localhost:3000'
    ).replace(/\/+$/, '');
    return {
      ...post,
      shareUrl: `${baseUrl}/share/${post.shareToken}`,
    };
  }

  private withShareUrls<
    T extends {
      result: Array<{
        status?: BlogStatus;
        shareToken?: string | null;
      }>;
    },
  >(page: T) {
    return {
      ...page,
      result: page.result.map((post) => this.withShareUrl(post)),
    };
  }

  // ── Projects ──────────────────────────────────────────────────────────────

  @Tool({
    name: 'projects_list',
    description: 'List projects with optional search, status, and tag filter.',
    parameters: z.object({
      ...paginationSchema,
      search: z.string().optional(),
      status: z.enum(ProjectStatus).optional(),
      tagId: z.string().optional(),
    }),
  })
  async listProjects(
    @Payload()
    args: {
      page?: number;
      limit?: number;
      search?: string;
      status?: ProjectStatus;
      tagId?: string;
    },
  ) {
    return toResult(
      await this.projectService.findAll(
        toPagination(args.page, args.limit),
        args.search,
        args.status,
        args.tagId,
      ),
    );
  }

  @Tool({
    name: 'projects_get',
    description: 'Get a single project by slug.',
    parameters: z.object({ slug: z.string().min(1) }),
  })
  async getProject(@Payload() args: { slug: string }) {
    return toResult(await this.projectService.findBySlug(args.slug));
  }

  @Tool({
    name: 'projects_create',
    description: `Create a new portfolio project. ${MARKDOWN_COMPONENTS_HINT}`,
    parameters: z.object({
      title: z.string().min(1),
      slug: z.string().min(1),
      blurb: z.string().optional(),
      summary: z.string().optional(),
      content: z.string().optional(),
      year: z.string().optional(),
      status: z.enum(ProjectStatus).optional(),
      tagIds: z.array(z.string()).optional(),
      gallery: z.array(z.string()).optional(),
      live: z.string().url().optional(),
      repo: z.string().optional(),
      coverImage: z.string().url().optional(),
      coverHeight: z.number().int().min(0).optional(),
      coverAccent: z.string().optional(),
      coverColor: z.string().optional(),
    }),
  })
  async createProject(
    @Payload() args: Parameters<ProjectService['create']>[0],
  ) {
    return toResult(await this.projectService.create(args));
  }

  @Tool({
    name: 'projects_update',
    description: `Update an existing project by ID. ${MARKDOWN_COMPONENTS_HINT}`,
    parameters: z.object({
      id: z.string().min(1),
      title: z.string().optional(),
      slug: z.string().optional(),
      blurb: z.string().optional(),
      summary: z.string().optional(),
      content: z.string().optional(),
      year: z.string().optional(),
      status: z.enum(ProjectStatus).optional(),
      tagIds: z.array(z.string()).optional(),
      gallery: z.array(z.string()).optional(),
      live: z.string().url().optional(),
      repo: z.string().optional(),
      coverImage: z.string().url().optional(),
      coverHeight: z.number().int().min(0).optional(),
      coverAccent: z.string().optional(),
      coverColor: z.string().optional(),
    }),
  })
  async updateProject(@Payload() args: { id: string; [key: string]: any }) {
    const { id, ...dto } = args;
    return toResult(await this.projectService.update(id, dto));
  }

  @Tool({
    name: 'projects_delete',
    description: 'Soft-delete a project by ID.',
    parameters: z.object({ id: z.string().min(1) }),
  })
  async deleteProject(@Payload() args: { id: string }) {
    return toResult(await this.projectService.softDelete(args.id));
  }

  // ── Blogs ─────────────────────────────────────────────────────────────────

  @Tool({
    name: 'blogs_list',
    description: `List all blog posts (admin view, including drafts and private-shared posts). ${PRIVATE_SHARE_HINT}`,
    parameters: z.object({
      ...paginationSchema,
      search: z.string().optional(),
      status: z.string().optional(),
    }),
  })
  async listBlogs(
    @Payload()
    args: {
      page?: number;
      limit?: number;
      search?: string;
      status?: string;
    },
  ) {
    return toResult(
      this.withShareUrls(
        await this.blogService.findAllAdmin(
          toPagination(args.page, args.limit),
          args.search,
          args.status,
        ),
      ),
    );
  }

  @Tool({
    name: 'blogs_get',
    description: `Get a single blog post by slug. ${PRIVATE_SHARE_HINT}`,
    parameters: z.object({ slug: z.string().min(1) }),
  })
  async getBlog(@Payload() args: { slug: string }) {
    return toResult(
      this.withShareUrl(await this.blogService.findBySlug(args.slug)),
    );
  }

  @Tool({
    name: 'blogs_create',
    description: `Create a new blog post. ${PRIVATE_SHARE_HINT} ${MARKDOWN_COMPONENTS_HINT}`,
    parameters: z.object({
      title: z.string().min(1),
      slug: z.string().min(1),
      excerpt: z.string().optional(),
      content: z.string().optional(),
      tagIds: z.array(z.string()).optional(),
      status: z.enum(BlogStatus).optional(),
      coverImage: z.string().optional(),
      publishedAt: z.string().optional(),
    }),
  })
  async createBlog(@Payload() args: Parameters<BlogService['create']>[0]) {
    return toResult(this.withShareUrl(await this.blogService.create(args)));
  }

  @Tool({
    name: 'blogs_update',
    description: `Update an existing blog post by ID. ${PRIVATE_SHARE_HINT} ${MARKDOWN_COMPONENTS_HINT}`,
    parameters: z.object({
      id: z.string().min(1),
      title: z.string().optional(),
      slug: z.string().optional(),
      excerpt: z.string().optional(),
      content: z.string().optional(),
      tagIds: z.array(z.string()).optional(),
      status: z.enum(BlogStatus).optional(),
      coverImage: z.string().optional(),
      publishedAt: z.string().optional(),
    }),
  })
  async updateBlog(@Payload() args: { id: string; [key: string]: any }) {
    const { id, ...dto } = args;
    return toResult(this.withShareUrl(await this.blogService.update(id, dto)));
  }

  @Tool({
    name: 'blogs_delete',
    description: 'Delete a blog post by ID.',
    parameters: z.object({ id: z.string().min(1) }),
  })
  async deleteBlog(@Payload() args: { id: string }) {
    return toResult(await this.blogService.remove(args.id));
  }

  // ── Profile & Contact Links ───────────────────────────────────────────────

  @Tool({
    name: 'profile_get',
    description: 'Get the portfolio owner profile and personal data.',
    parameters: z.object({}),
  })
  async getProfile() {
    return toResult(await this.profileService.getProfile());
  }

  @Tool({
    name: 'profile_update',
    description: 'Update portfolio profile and personal data fields.',
    parameters: z.object({
      headline: z.string().optional(),
      heroDescription: z.string().optional(),
      coverImage: z.string().optional(),
      paragraphs: z.array(z.string()).optional(),
      facts: z.array(z.object({ k: z.string(), v: z.string() })).optional(),
      stats: z
        .array(z.object({ value: z.string(), label: z.string() }))
        .optional(),
      ticker: z.array(z.string()).optional(),
      name: z.string().optional(),
      avatarImage: z.string().optional(),
      location: z.string().optional(),
      ctaLabel: z.string().optional(),
      footerNote: z.string().optional(),
      resumePdfUrl: z.string().optional(),
      emailNotifications: z.boolean().optional(),
    }),
  })
  async updateProfile(
    @Payload() args: Parameters<ProfileService['updateProfile']>[0],
  ) {
    return toResult(await this.profileService.updateProfile(args));
  }

  @Tool({
    name: 'contact_links_list',
    description: 'List all contact/social links.',
    parameters: z.object({}),
  })
  async listContactLinks() {
    return toResult(await this.contactLinkService.findAll());
  }

  @Tool({
    name: 'contact_links_create',
    description: 'Create a contact/social link.',
    parameters: z.object({
      label: z.string().min(1).max(60),
      value: z.string().min(1).max(120),
      href: z.string().min(1).max(2048),
      order: z.number().int().optional(),
    }),
  })
  async createContactLink(
    @Payload() args: Parameters<ContactLinkService['create']>[0],
  ) {
    return toResult(await this.contactLinkService.create(args));
  }

  @Tool({
    name: 'contact_links_update',
    description: 'Update a contact/social link by ID.',
    parameters: z.object({
      id: z.string().min(1),
      label: z.string().max(60).optional(),
      value: z.string().max(120).optional(),
      href: z.string().max(2048).optional(),
      order: z.number().int().optional(),
    }),
  })
  async updateContactLink(@Payload() args: { id: string; [key: string]: any }) {
    const { id, ...dto } = args;
    return toResult(await this.contactLinkService.update(id, dto));
  }

  @Tool({
    name: 'contact_links_delete',
    description: 'Delete a contact/social link by ID.',
    parameters: z.object({ id: z.string().min(1) }),
  })
  async deleteContactLink(@Payload() args: { id: string }) {
    return toResult(await this.contactLinkService.remove(args.id));
  }

  // ── Resume ────────────────────────────────────────────────────────────────

  @Tool({
    name: 'resume_list',
    description: 'List resume items grouped by section.',
    parameters: z.object({}),
  })
  async listResume() {
    return toResult(await this.resumeService.getGrouped());
  }

  @Tool({
    name: 'resume_create',
    description: 'Create a resume item.',
    parameters: z.object({
      section: z.enum(ResumeSectionEnum),
      title: z.string().min(1),
      organization: z.string().optional(),
      period: z.string().optional(),
      location: z.string().optional(),
      body: z.string().optional(),
      points: z.array(z.string()).optional(),
      order: z.number().int().optional(),
    }),
  })
  async createResumeItem(
    @Payload() args: Parameters<ResumeService['createItem']>[0],
  ) {
    return toResult(await this.resumeService.createItem(args));
  }

  @Tool({
    name: 'resume_update',
    description: 'Update a resume item by ID.',
    parameters: z.object({
      id: z.string().min(1),
      section: z.enum(ResumeSectionEnum).optional(),
      title: z.string().optional(),
      organization: z.string().optional(),
      period: z.string().optional(),
      location: z.string().optional(),
      body: z.string().optional(),
      points: z.array(z.string()).optional(),
      order: z.number().int().optional(),
    }),
  })
  async updateResumeItem(@Payload() args: { id: string; [key: string]: any }) {
    const { id, ...dto } = args;
    return toResult(await this.resumeService.updateItem(id, dto));
  }

  @Tool({
    name: 'resume_delete',
    description: 'Delete a resume item by ID.',
    parameters: z.object({ id: z.string().min(1) }),
  })
  async deleteResumeItem(@Payload() args: { id: string }) {
    return toResult(await this.resumeService.removeItem(args.id));
  }

  // ── Tags ──────────────────────────────────────────────────────────────────

  @Tool({
    name: 'tags_list',
    description: 'List tags with optional search and ordering.',
    parameters: z.object({
      search: z.string().optional(),
      orderBy: z.enum(TagsOrderEnum).optional(),
    }),
  })
  async listTags(
    @Payload() args: { search?: string; orderBy?: TagsOrderEnum },
  ) {
    return toResult(await this.tagService.findAll(args.search, args.orderBy));
  }

  @Tool({
    name: 'tags_create',
    description: 'Create or upsert a tag.',
    parameters: z.object({
      name: z.string().min(1),
      color: z.string().optional(),
    }),
  })
  async createTag(@Payload() args: { name: string; color?: string }) {
    return toResult(await this.tagService.create(args));
  }

  @Tool({
    name: 'tags_delete',
    description: 'Delete a tag by ID.',
    parameters: z.object({ id: z.string().min(1) }),
  })
  async deleteTag(@Payload() args: { id: string }) {
    return toResult(await this.tagService.delete(args.id));
  }

  // ── Gallery ───────────────────────────────────────────────────────────────

  @Tool({
    name: 'gallery_list',
    description: 'List gallery media items.',
    parameters: z.object({ type: z.string().optional() }),
  })
  async listGallery(@Payload() args: { type?: string }) {
    return toResult(await this.galleryService.findAll(args.type));
  }

  @Tool({
    name: 'gallery_create',
    description: 'Create a gallery metadata record (URL/publicId only).',
    parameters: z.object({
      publicId: z.string().min(1),
      url: z.string().url(),
      format: z.string().min(1),
      type: z.string().min(1),
      alt: z.string().optional(),
      folder: z.string().optional(),
      bytes: z.number().int().optional(),
      width: z.number().int().optional(),
      height: z.number().int().optional(),
    }),
  })
  async createGalleryItem(
    @Payload() args: Parameters<GalleryService['create']>[0],
  ) {
    return toResult(await this.galleryService.create(args));
  }

  @Tool({
    name: 'gallery_delete',
    description: 'Delete a gallery item by ID.',
    parameters: z.object({ id: z.string().min(1) }),
  })
  async deleteGalleryItem(@Payload() args: { id: string }) {
    await this.galleryService.remove(args.id);
    return toResult({ id: args.id, deleted: true });
  }

  // ── Inbox / Contacts ──────────────────────────────────────────────────────

  @Tool({
    name: 'contacts_list',
    description: 'List contact inbox messages with optional filters.',
    parameters: z.object({
      ...paginationSchema,
      email: z.string().optional(),
      status: z.enum(ContactStatusEnum).optional(),
      search: z.string().optional(),
    }),
  })
  async listContacts(
    @Payload()
    args: {
      page?: number;
      limit?: number;
      email?: string;
      status?: ContactStatusEnum;
      search?: string;
    },
  ) {
    const where = {
      ...(args.email
        ? { email: { equals: args.email, mode: 'insensitive' as const } }
        : {}),
      ...(args.status ? { status: args.status } : {}),
      ...(args.search
        ? {
            OR: [
              {
                name: { contains: args.search, mode: 'insensitive' as const },
              },
              {
                email: { contains: args.search, mode: 'insensitive' as const },
              },
              {
                subject: {
                  contains: args.search,
                  mode: 'insensitive' as const,
                },
              },
              {
                message: {
                  contains: args.search,
                  mode: 'insensitive' as const,
                },
              },
            ],
          }
        : {}),
    };
    return toResult(
      await this.contactBaseService.find(
        where,
        toPagination(args.page, args.limit),
      ),
    );
  }

  @Tool({
    name: 'contacts_update_status',
    description: 'Mark a contact message as READ or UNREAD.',
    parameters: z.object({
      id: z.number().int(),
      status: z.enum(['READ', 'UNREAD']),
    }),
  })
  async updateContactStatus(
    @Payload() args: { id: number; status: 'READ' | 'UNREAD' },
  ) {
    await this.contactBaseService.findOneOrFail({ id: args.id });
    return toResult(
      await this.contactBaseService.update(
        { id: args.id },
        { status: args.status },
      ),
    );
  }

  @Tool({
    name: 'contacts_delete',
    description: 'Soft-delete a contact message by ID.',
    parameters: z.object({ id: z.number().int() }),
  })
  async deleteContact(@Payload() args: { id: number }) {
    await this.contactBaseService.findOneOrFail({ id: args.id });
    return toResult(await this.contactBaseService.softDelete({ id: args.id }));
  }

  // ── Dashboard & GA Analytics ──────────────────────────────────────────────

  @Tool({
    name: 'dashboard_overview',
    description: 'Get dashboard overview counts (posts, projects, messages).',
    parameters: z.object({}),
  })
  async getDashboardOverview() {
    return toResult(await this.dashboardService.getOverview());
  }

  @Tool({
    name: 'dashboard_snapshot',
    description: 'Get dashboard snapshot (charts, counts, recent activity).',
    parameters: z.object({}),
  })
  async getDashboardSnapshot() {
    return toResult(await this.dashboardService.getSnapshot());
  }

  @Tool({
    name: 'ga_requests',
    description:
      'Get Google Analytics requests, pageviews, and traffic sources.',
    parameters: gaQuerySchema,
  })
  async getGaRequests(
    @Payload() args: Parameters<GaService['getRequests']>[0],
  ) {
    return toResult(await this.gaService.getRequests(args));
  }

  @Tool({
    name: 'ga_visitors',
    description: 'Get Google Analytics visitors, geography, and top pages.',
    parameters: gaQuerySchema,
  })
  async getGaVisitors(
    @Payload() args: Parameters<GaService['getVisitors']>[0],
  ) {
    return toResult(await this.gaService.getVisitors(args));
  }

  @Tool({
    name: 'ga_performance',
    description:
      'Get Google Analytics engagement and session performance metrics.',
    parameters: gaQuerySchema,
  })
  async getGaPerformance(
    @Payload() args: Parameters<GaService['getPerformance']>[0],
  ) {
    return toResult(await this.gaService.getPerformance(args));
  }
}
