import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateAccessRequestDto {
  @ApiPropertyOptional({
    enum: ['Pending', 'Reviewed', 'Fulfilled', 'Rejected'],
  })
  @IsOptional()
  @IsIn(['Pending', 'Reviewed', 'Fulfilled', 'Rejected'])
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
