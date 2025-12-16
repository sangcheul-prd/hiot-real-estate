import {
  Controller,
  Post,
  Delete,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { UploadService } from './upload.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Upload')
@Controller('upload')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('media')
  @ApiOperation({ summary: '이미지/동영상 업로드' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        type: {
          type: 'string',
          enum: ['image', 'video'],
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadMedia(
    @UploadedFile() file: Express.Multer.File,
    @Body('type') type: string,
  ) {
    if (!file) {
      throw new BadRequestException('파일이 없습니다.');
    }

    if (type === 'video') {
      return this.uploadService.uploadVideo(file);
    } else {
      return this.uploadService.uploadImage(file);
    }
  }


  @Delete('media')
  @ApiOperation({ summary: '파일 삭제' })
  async deleteFile(@Body('url') url: string) {
    if (!url) {
      throw new BadRequestException('파일 URL이 필요합니다.');
    }

    await this.uploadService.deleteFile(url);
    return { message: '파일이 삭제되었습니다.' };
  }
}



