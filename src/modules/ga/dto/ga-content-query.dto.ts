import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { GaReportQueryDto } from './ga-report-query.dto';

export type GaContentType = 'blog' | 'project';

export class GaContentQueryDto extends GaReportQueryDto {
  @ApiProperty({
    description: 'Content collection to report on.',
    enum: ['blog', 'project'],
  })
  @IsIn(['blog', 'project'])
  type: GaContentType;
}
