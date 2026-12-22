import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { QueueModule } from './modules/queue/queue.module';
import { EmailModule } from './modules/email/email.module';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { ResponseInterceptor } from './interceptors/response.interceptor';
import { LoggingInterceptor } from './interceptors/logging.interceptor';
import { AllExceptionsFilter } from './filters/all-exceptions.filter';
import { ContactModule } from './modules/contact/contact.module';
import { ProjectModule } from './modules/projects/project.module';
import { ProfileModule } from './modules/profile/profile.module';
import { ResumeModule } from './modules/resume/resume.module';
import { BlogModule } from './modules/blog/blog.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { UploadModule } from './modules/upload/upload.module';
import { GalleryModule } from './modules/gallery/gallery.module';
import { TagModule } from './modules/tags/tag.module';
import { GaModule } from './modules/ga/ga.module';
import { ApiKeyModule } from './modules/api-keys/api-key.module';
import { McpAdminModule } from './modules/mcp/mcp.module';
import appConfig from './config/app.config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [appConfig] }),
    PrismaModule,
    QueueModule,
    EmailModule,
    AuthModule,
    UserModule,
    ContactModule,
    ProjectModule,
    ProfileModule,
    ResumeModule,
    BlogModule,
    DashboardModule,
    UploadModule,
    GalleryModule,
    TagModule,
    GaModule,
    ApiKeyModule,
    McpAdminModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        transform: true,
        transformOptions: { enableImplicitConversion: true },
        whitelist: true,
        // Unknown properties must fail loudly instead of being silently
        // discarded (a future allowlist refactor must not look like success).
        forbidNonWhitelisted: true,
      }),
    },
  ],
})
export class AppModule {}
