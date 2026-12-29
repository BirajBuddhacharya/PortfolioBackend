import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { McpGuard } from './mcp.guard';
import { ApiKeyService, hashApiKey } from './api-key.service';

describe('McpGuard', () => {
  const mockUser = {
    id: 1,
    email: 'admin@example.com',
    name: 'Admin',
    role: 'ADMIN',
    tokenVersion: 0,
  };

  function makeContext(headers: Record<string, string>) {
    const req: { headers: Record<string, string>; user?: unknown } = {
      headers,
    };
    const ctx = {
      switchToHttp: () => ({ getRequest: () => req }),
    } as unknown as ExecutionContext;
    return { ctx, req };
  }

  it('rejects requests without an API key', async () => {
    const validateKey = jest.fn();
    const service = { validateKey } as unknown as ApiKeyService;
    const guard = new McpGuard(service);
    const { ctx } = makeContext({});

    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
    expect(validateKey).not.toHaveBeenCalled();
  });

  it('accepts a valid Authorization Bearer key and attaches req.user', async () => {
    const validateKey = jest.fn().mockResolvedValue(mockUser);
    const service = { validateKey } as unknown as ApiKeyService;
    const guard = new McpGuard(service);
    const { ctx, req } = makeContext({ authorization: 'Bearer pk_validkey' });

    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    expect(validateKey).toHaveBeenCalledWith('pk_validkey');
    expect(req.user).toEqual(mockUser);
  });

  it('accepts a valid x-api-key header', async () => {
    const validateKey = jest.fn().mockResolvedValue(mockUser);
    const service = { validateKey } as unknown as ApiKeyService;
    const guard = new McpGuard(service);
    const { ctx, req } = makeContext({ 'x-api-key': 'pk_headerkey' });

    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    expect(validateKey).toHaveBeenCalledWith('pk_headerkey');
    expect(req.user).toEqual(mockUser);
  });

  it('rejects invalid, revoked, or expired keys', async () => {
    const service = {
      validateKey: jest.fn().mockResolvedValue(null),
    } as unknown as ApiKeyService;
    const guard = new McpGuard(service);
    const { ctx } = makeContext({ authorization: 'Bearer pk_badkey' });

    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });

  it('hashes API keys deterministically with SHA-256', () => {
    expect(hashApiKey('pk_test')).toBe(hashApiKey('pk_test'));
    expect(hashApiKey('pk_test')).not.toBe('pk_test');
    expect(hashApiKey('pk_test')).toHaveLength(64);
  });
});
