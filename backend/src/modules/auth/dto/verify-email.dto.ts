import { IsString, IsNotEmpty, IsOptional, IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyEmailDto {
  @ApiProperty({ example: 'user@example.com', required: false })
  @IsEmail({}, { message: '올바른 이메일 형식이 아닙니다.' })
  @IsOptional()
  email?: string;

  @ApiProperty({ example: '홍길동' })
  @IsString()
  @IsNotEmpty({ message: '이름을 입력해주세요.' })
  name: string;

  @ApiProperty({ example: '010-1234-5678' })
  @IsString()
  @IsNotEmpty({ message: '전화번호를 입력해주세요.' })
  phone: string;

  @ApiProperty({ example: '123456', required: false })
  @IsString()
  @IsOptional()
  verificationCode?: string;
}

