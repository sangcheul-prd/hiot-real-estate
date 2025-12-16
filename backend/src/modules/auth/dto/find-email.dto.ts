import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class FindEmailDto {
  @ApiProperty({ example: '홍길동' })
  @IsString()
  @IsNotEmpty({ message: '이름을 입력해주세요.' })
  name: string;

  @ApiProperty({ example: '010-1234-5678' })
  @IsString()
  @IsNotEmpty({ message: '전화번호를 입력해주세요.' })
  phone: string;
}


