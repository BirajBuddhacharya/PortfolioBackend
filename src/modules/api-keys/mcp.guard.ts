import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { ApiKeyService } from './api-key.service';
import type { AuthUser } from '../user/user.select';

function extractApiKey(req: Request): string | null {
  const headerKey = req.headers['x-api-key'];
  if (typeof headerKey === 'string' && headerKey.trim()) {
    return headerKey.trim();
  }

  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  return null;
}

@Injectable()
export class McpGuard implements CanActivate {
  constructor(private readonly apiKeyService: ApiKeyService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthUser }>();
    const rawKey = extractApiKey(request);

    if (!rawKey) {
      throw new UnauthorizedException('Missing API key');
    }

    const user = await this.apiKeyService.validateKey(rawKey);
    if (!user) {
      throw new UnauthorizedException('Invalid, revoked, or expired API key');
    }

    request.user = user;
    return true;
  }
}
