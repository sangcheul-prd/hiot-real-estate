import { IsEmail, IsString, MinLength, IsNotEmpty, Matches, IsOptional, ValidateIf } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type, Transform } from 'class-transformer';

export class RegisterDto {
  @ApiProperty({ example: 'user@realty.com' })
  @IsEmail({}, { message: '올바른 이메일 형식이 아닙니다.' })
  @IsNotEmpty({ message: '이메일을 입력해주세요.' })
  email: string;

  @ApiProperty({ example: '홍길동' })
  @IsString()
  @IsNotEmpty({ message: '이름을 입력해주세요.' })
  @MinLength(2, { message: '이름은 최소 2자 이상이어야 합니다.' })
  name: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @MinLength(8, { message: '비밀번호는 최소 8자 이상이어야 합니다.' })
  @Matches(/^(?=.*[a-zA-Z])(?=.*\d)/, {
    message: '비밀번호는 영문과 숫자를 포함해야 합니다.',
  })
  password: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @IsNotEmpty({ message: '비밀번호 확인을 입력해주세요.' })
  passwordConfirm: string;

  @ApiProperty({ example: '010-1234-5678' })
  @IsString()
  @IsNotEmpty({ message: '전화번호를 입력해주세요.' })
  phone: string;

  @ApiProperty({ example: 'tenant-id', required: false })
  @IsOptional()
  @ValidateIf((o) => o.tenantId !== undefined && o.tenantId !== null)
  @Type(() => String)
  @Transform(({ value }) => value ? String(value).trim() : undefined)
  @IsString({ message: '계정 ID는 문자열이어야 합니다.' })
  tenantId?: string;

  @ApiProperty({ example: 'tenant-name', required: false })
  @IsOptional()
  @ValidateIf((o) => o.tenantName !== undefined && o.tenantName !== null)
  @Type(() => String)
  @Transform(({ value }) => value ? String(value).trim() : undefined)
  @IsString({ message: '계정명은 문자열이어야 합니다.' })
  tenantName?: string;

  @ApiProperty({ example: '사업자명', required: false })
  @IsOptional()
  @Type(() => String)
  @Transform(({ value }) => value ? String(value).trim() : undefined)
  @IsString({ message: '사업자명은 문자열이어야 합니다.' })
  businessName?: string;

  @ApiProperty({ example: '010-1234-5678', required: false })
  @IsOptional()
  @Type(() => String)
  @Transform(({ value }) => value ? String(value).trim() : undefined)
  @IsString({ message: '소속 전화번호는 문자열이어야 합니다.' })
  tenantPhone?: string;

  @ApiProperty({ example: '서울시 강남구', required: false })
  @IsOptional()
  @Type(() => String)
  @Transform(({ value }) => value ? String(value).trim() : undefined)
  @IsString({ message: '주소는 문자열이어야 합니다.' })
  address?: string;

  @ApiProperty({ example: '101동 202호', required: false })
  @IsOptional()
  @Type(() => String)
  @Transform(({ value }) => value ? String(value).trim() : undefined)
  @IsString({ message: '상세 주소는 문자열이어야 합니다.' })
  addressDetail?: string;
}

