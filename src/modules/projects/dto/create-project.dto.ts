import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Min,
} from 'class-validator';
import { ProjectStatus } from 'generated/prisma/enums';

export class CreateProjectDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsString()
  slug: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  blurb?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiPropertyOptional({
    description: 'Markdown body rendered on the detail page',
  })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  year?: string;

  @ApiPropertyOptional({ enum: ['live', 'archived'], default: 'live' })
  @IsOptional()
  @IsEnum(ProjectStatus)
  status?: ProjectStatus;

  @ApiPropertyOptional({ type: [String], description: 'Tag IDs to connect' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagIds?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  gallery?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl()
  live?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  repo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl()
  coverImage?: string;

  @ApiPropertyOptional({ default: 260 })
  @IsOptional()
  @IsInt()
  @Min(0)
  coverHeight?: number;

  @ApiPropertyOptional({ default: '#FF6B6B' })
  @IsOptional()
  @IsString()
  coverAccent?: string;

  @ApiPropertyOptional({ default: '#141418' })
  @IsOptional()
  @IsString()
  coverColor?: string;
}
