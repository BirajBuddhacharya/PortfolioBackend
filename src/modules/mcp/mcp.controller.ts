import {
  Controller,
  Delete,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { SkipAuthCheck } from '../../decorators/public.decorator';
import { McpGuard } from '../api-keys/mcp.guard';
import { mcpTransport } from './mcp.strategy';

@ApiExcludeController()
@Controller('mcp')
@SkipAuthCheck()
@UseGuards(McpGuard)
export class McpEndpointController {
  @Post()
  handlePost(@Req() req: Request, @Res() res: Response) {
    return mcpTransport.httpHandlers.handlePost(req, res);
  }

  @Get()
  handleGet(@Req() req: Request, @Res() res: Response) {
    return mcpTransport.httpHandlers.handleGet(req, res);
  }

  @Delete()
  handleDelete(@Req() req: Request, @Res() res: Response) {
    return mcpTransport.httpHandlers.handleDelete(req, res);
  }
}
