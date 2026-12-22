import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ApiKeyService } from './api-key.service';
import { CreateApiKeyDto } from './dto/create-api-key.dto';
import { SetRoles } from '../../decorators/roles.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { RoleEnum } from '../../enums/roles.enum';
import { ResponseDto } from '../../common/response/response.dto';
import type { AuthUser } from '../user/user.select';

@ApiTags('API Keys')
@ApiBearerAuth()
@Controller('api-keys')
@SetRoles(RoleEnum.ADMIN)
export class ApiKeyController {
  constructor(private readonly apiKeyService: ApiKeyService) {}

  @Get()
  async findAll(@CurrentUser() user: AuthUser) {
    return new ResponseDto(await this.apiKeyService.findAllForUser(user.id));
  }

  @Post()
  async create(@CurrentUser() user: AuthUser, @Body() dto: CreateApiKeyDto) {
    return new ResponseDto(
      await this.apiKeyService.create(user.id, dto),
      'API key created',
    );
  }

  @Patch(':id/revoke')
  async revoke(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return new ResponseDto(
      await this.apiKeyService.revoke(user.id, id),
      'API key revoked',
    );
  }

  @Delete(':id')
  async remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return new ResponseDto(
      await this.apiKeyService.remove(user.id, id),
      'API key deleted',
    );
  }
}
