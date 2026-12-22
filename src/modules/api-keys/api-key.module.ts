import { Module } from '@nestjs/common';
import { ApiKeyController } from './api-key.controller';
import { ApiKeyService } from './api-key.service';
import { McpGuard } from './mcp.guard';

@Module({
  controllers: [ApiKeyController],
  providers: [ApiKeyService, McpGuard],
  exports: [ApiKeyService, McpGuard],
})
export class ApiKeyModule {}
