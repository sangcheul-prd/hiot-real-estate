import { IsString, IsEnum, IsNumber, IsOptional, IsObject, IsBoolean, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PropertyType, TransactionType, MediaType } from '../../../database/entities/listing.entity';

export class CreateListingDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ enum: PropertyType })
  @IsEnum(PropertyType)
  propertyType: PropertyType;

  @ApiProperty({ enum: TransactionType })
  @IsEnum(TransactionType)
  transactionType: TransactionType;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  salePrice?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  deposit?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  monthlyRent?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  maintenanceFee?: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  areaSqm: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  supplyAreaSqm?: number;

  @ApiProperty()
  @IsNumber()
  floor: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  totalFloors?: number;

  @ApiProperty()
  @IsString()
  address: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  addressDetail?: string;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  latitude?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  longitude?: number;

  @ApiProperty({ enum: MediaType, required: false })
  @IsEnum(MediaType)
  @IsOptional()
  mediaType?: MediaType;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  mediaUrl?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  thumbnailUrl?: string;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  additionalImages?: string[];

  @ApiProperty({ required: false })
  @IsObject()
  @IsOptional()
  options?: Record<string, boolean>;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
