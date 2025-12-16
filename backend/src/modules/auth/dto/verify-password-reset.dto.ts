import { IsEmail, IsString, IsNotEmpty, MinLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyPasswordResetDto {
  @ApiProperty({ example: 'user@realty.com' })
  @IsEmail({}, { message: '올바른 이메일 형식이 아닙니다.' })
  @IsNotEmpty({ message: '이메일을 입력해주세요.' })
  email: string;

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
  @IsNotEmpty({ message: '인증번호를 입력해주세요.' })
  verificationCode?: string;

  @ApiProperty({ example: 'newpassword123' })
  @IsString()
  @MinLength(8, { message: '비밀번호는 최소 8자 이상이어야 합니다.' })
  @Matches(/^(?=.*[a-zA-Z])(?=.*\d)/, {
    message: '비밀번호는 영문과 숫자를 포함해야 합니다.',
  })
  newPassword: string;

  @ApiProperty({ example: 'newpassword123' })
  @IsString()
  @IsNotEmpty({ message: '비밀번호 확인을 입력해주세요.' })
  newPasswordConfirm: string;
}

