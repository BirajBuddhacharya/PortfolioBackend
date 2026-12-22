import { Module } from '@nestjs/common';
import { MCP_STRATEGY } from '@rekog/mcp-nest';
import { ApiKeyModule } from '../api-keys/api-key.module';
import { ProjectModule } from '../projects/project.module';
import { BlogModule } from '../blog/blog.module';
import { ProfileModule } from '../profile/profile.module';
import { ContactModule } from '../contact/contact.module';
import { ResumeModule } from '../resume/resume.module';
import { TagModule } from '../tags/tag.module';
import { GalleryModule } from '../gallery/gallery.module';
import { DashboardModule } from '../dashboard/dashboard.module';
import { GaModule } from '../ga/ga.module';
import { McpEndpointController } from './mcp.controller';
import { PortfolioMcpToolsController } from './tools/portfolio-mcp.tools';
import { mcpStrategy } from './mcp.strategy';

@Module({
  imports: [
    ApiKeyModule,
    ProjectModule,
    BlogModule,
    ProfileModule,
    ContactModule,
    ResumeModule,
    TagModule,
    GalleryModule,
    DashboardModule,
    GaModule,
  ],
  controllers: [McpEndpointController, PortfolioMcpToolsController],
  providers: [{ provide: MCP_STRATEGY, useValue: mcpStrategy }],
})
export class McpAdminModule {}
