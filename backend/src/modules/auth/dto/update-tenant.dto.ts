import { IsString, IsOptional, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateTenantDto {
  @ApiProperty({ example: '회사명', required: false })
  @IsOptional()
  @IsString()
  @MinLength(1, { message: '회사명을 입력해주세요.' })
  name?: string;

  @ApiProperty({ example: '사업자명', required: false })
  @IsOptional()
  @IsString()
  businessName?: string;

  @ApiProperty({ example: '010-1234-5678', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ example: '서울시 강남구', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ example: '101동 202호', required: false })
  @IsOptional()
  @IsString()
  addressDetail?: string;
}

