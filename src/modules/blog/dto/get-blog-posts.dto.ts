import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class PublicGetBlogPostsDto extends PaginationQueryDto {
  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ required: false, description: 'Filter by tag ID' })
  tagId?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ required: false, description: 'Filter by tag slug' })
  tagSlug?: string;
}
