import { IsString, IsOptional, IsArray, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateAdminContentImageDto {
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsInt()
  @Min(0)
  @Type(() => Number)
  @IsOptional()
  displayOrder?: number;
}

export class UpdateAdminContentDto {
  @IsArray()
  @IsOptional()
  @Type(() => UpdateAdminContentImageDto)
  images?: UpdateAdminContentImageDto[];

  @IsString()
  @IsOptional()
  youtubeUrl?: string;
}


