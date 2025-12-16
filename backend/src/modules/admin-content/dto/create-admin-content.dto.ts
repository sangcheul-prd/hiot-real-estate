import { IsString, IsNotEmpty, IsArray, IsOptional, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAdminContentImageDto {
  @IsString()
  @IsNotEmpty()
  imageUrl: string;

  @IsInt()
  @Min(0)
  @Type(() => Number)
  displayOrder: number;
}

export class CreateAdminContentDto {
  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsArray()
  @IsOptional()
  @Type(() => CreateAdminContentImageDto)
  images?: CreateAdminContentImageDto[];

  @IsString()
  @IsOptional()
  youtubeUrl?: string;
}


