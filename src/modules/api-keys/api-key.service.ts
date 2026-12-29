import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { USER_AUTH_SELECT, type AuthUser } from '../user/user.select';
import { CreateApiKeyDto } from './dto/create-api-key.dto';

const API_KEY_SELECT = {
  id: true,
  name: true,
  prefix: true,
  lastUsedAt: true,
  expiresAt: true,
  revokedAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

export function hashApiKey(rawKey: string): string {
  return createHash('sha256').update(rawKey).digest('hex');
}

@Injectable()
export class ApiKeyService {
  constructor(private readonly prisma: PrismaService) {}

  findAllForUser(userId: number) {
    return this.prisma.apiKey.findMany({
      where: { userId },
      select: API_KEY_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: number, dto: CreateApiKeyDto) {
    let expiresAt: Date | null = null;
    if (dto.expiresAt) {
      expiresAt = new Date(dto.expiresAt);
      if (expiresAt.getTime() <= Date.now()) {
        throw new BadRequestException('Expiration date must be in the future');
      }
    }

    const secret = randomBytes(32).toString('base64url');
    const rawKey = `pk_${secret}`;
    const prefix = rawKey.slice(0, 12);
    const keyHash = hashApiKey(rawKey);

    const record = await this.prisma.apiKey.create({
      data: {
        name: dto.name.trim(),
        prefix,
        keyHash,
        userId,
        expiresAt,
      },
      select: API_KEY_SELECT,
    });

    return {
      ...record,
      key: rawKey,
    };
  }

  async revoke(userId: number, id: string) {
    const existing = await this.prisma.apiKey.findFirst({
      where: { id, userId },
      select: { id: true, revokedAt: true },
    });
    if (!existing) throw new NotFoundException('API key not found');

    return this.prisma.apiKey.update({
      where: { id },
      data: { revokedAt: existing.revokedAt ?? new Date() },
      select: API_KEY_SELECT,
    });
  }

  async remove(userId: number, id: string) {
    const existing = await this.prisma.apiKey.findFirst({
      where: { id, userId },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('API key not found');

    await this.prisma.apiKey.delete({ where: { id } });
    return { id, deleted: true };
  }

  async validateKey(rawKey: string): Promise<AuthUser | null> {
    if (!rawKey) return null;

    const keyHash = hashApiKey(rawKey);
    const record = await this.prisma.apiKey.findUnique({
      where: { keyHash },
      select: {
        id: true,
        revokedAt: true,
        expiresAt: true,
        user: { select: USER_AUTH_SELECT },
      },
    });

    if (!record || record.revokedAt || !record.user) return null;
    if (record.expiresAt && record.expiresAt.getTime() <= Date.now()) {
      return null;
    }

    // Best-effort update so MCP calls aren't delayed or failed by timestamp writes.
    this.prisma.apiKey
      .update({
        where: { id: record.id },
        data: { lastUsedAt: new Date() },
      })
      .catch(() => undefined);

    return record.user;
  }
}
