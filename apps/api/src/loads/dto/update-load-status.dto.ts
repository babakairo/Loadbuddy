import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LoadStatus } from '@prisma/client';

export class UpdateLoadStatusDto {
  @ApiProperty({ enum: LoadStatus })
  @IsEnum(LoadStatus, {
    message: `status must be one of: ${Object.values(LoadStatus).join(', ')}`,
  })
  status: LoadStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
