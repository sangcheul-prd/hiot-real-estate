import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import sharp from 'sharp';

// Multer file type
interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
  destination?: string;
  filename?: string;
  path?: string;
}

@Injectable()
export class UploadService {
  private readonly uploadPath: string;
  private readonly maxImageSize: number = 20 * 1024 * 1024; // 20MB (고화질 이미지 지원)
  private readonly maxVideoSize: number = 100 * 1024 * 1024; // 100MB

  constructor(private configService: ConfigService) {
    this.uploadPath = this.configService.get('UPLOAD_PATH') || path.join(process.cwd(), 'uploads');
    this.ensureUploadDirectories();
  }

  private ensureUploadDirectories() {
    const dirs = [
      this.uploadPath,
      path.join(this.uploadPath, 'images'),
      path.join(this.uploadPath, 'videos'),
      path.join(this.uploadPath, 'thumbnails'),
    ];

    dirs.forEach((dir) => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  async uploadImage(file: MulterFile | undefined): Promise<{
    url: string;
    thumbnailUrl: string;
    filename: string;
    originalFilename: string;
    mimeType: string;
    size: number;
  }> {
    if (!file) {
      throw new BadRequestException('파일이 없습니다.');
    }

    if (file.size > this.maxImageSize) {
      throw new BadRequestException('이미지 크기는 10MB를 초과할 수 없습니다.');
    }

    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedMimes.includes(file.mimetype)) {
      throw new BadRequestException('지원하지 않는 이미지 형식입니다.');
    }

    const filename = `${uuidv4()}${path.extname(file.originalname)}`;
    const filepath = path.join(this.uploadPath, 'images', filename);
    const thumbnailPath = path.join(this.uploadPath, 'thumbnails', filename);

    // 원본 이미지 최적화 및 저장 (고화질 유지)
    try {
      const image = sharp(file.buffer);
      const metadata = await image.metadata();
      
      // 원본 이미지 최적화 (품질 유지하면서 용량 최적화)
      if (file.mimetype === 'image/jpeg') {
        await image
          .jpeg({ 
            quality: 95,  // 높은 품질
            progressive: true,  // 프로그레시브 JPEG
            mozjpeg: true  // mozjpeg 최적화
          })
          .toFile(filepath);
      } else if (file.mimetype === 'image/png') {
        await image
          .png({ 
            quality: 95,
            compressionLevel: 6,  // 적절한 압축 레벨
            palette: true  // 팔레트 최적화
          })
          .toFile(filepath);
      } else if (file.mimetype === 'image/webp') {
        await image
          .webp({ 
            quality: 95,
            effort: 6  // 최적화 노력도
          })
          .toFile(filepath);
      } else {
        // GIF 등 다른 형식은 원본 그대로 저장
        fs.writeFileSync(filepath, file.buffer);
      }
    } catch (error) {
      console.error('Image optimization failed, saving original:', error);
      fs.writeFileSync(filepath, file.buffer);
    }

    // 고화질 썸네일 생성 (더 큰 해상도와 높은 품질)
    try {
      const thumbnailSharp = sharp(file.buffer);
      const metadata = await thumbnailSharp.metadata();
      
      // 썸네일 크기 계산 (더 큰 해상도)
      const maxWidth = 1200;  // 400 -> 1200으로 증가
      const maxHeight = 900;   // 300 -> 900으로 증가
      
      let resizeOptions: any = {
        fit: 'cover',
        withoutEnlargement: true,  // 원본보다 크게 만들지 않음
      };

      // 비율 유지하면서 리사이즈
      if (metadata.width && metadata.height) {
        const aspectRatio = metadata.width / metadata.height;
        if (aspectRatio > maxWidth / maxHeight) {
          resizeOptions.width = maxWidth;
        } else {
          resizeOptions.height = maxHeight;
        }
      } else {
        resizeOptions.width = maxWidth;
        resizeOptions.height = maxHeight;
      }

      // 썸네일 생성 (고품질)
      if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/jpg') {
        await thumbnailSharp
          .resize(resizeOptions)
          .jpeg({ 
            quality: 90,  // 썸네일도 높은 품질
            progressive: true,
            mozjpeg: true
          })
          .toFile(thumbnailPath);
      } else if (file.mimetype === 'image/png') {
        await thumbnailSharp
          .resize(resizeOptions)
          .png({ 
            quality: 90,
            compressionLevel: 6
          })
          .toFile(thumbnailPath);
      } else if (file.mimetype === 'image/webp') {
        await thumbnailSharp
          .resize(resizeOptions)
          .webp({ 
            quality: 90,
            effort: 6
          })
          .toFile(thumbnailPath);
      } else {
        // GIF 등은 원본 크기로 리사이즈
        await thumbnailSharp
          .resize(resizeOptions)
          .toFile(thumbnailPath);
      }
    } catch (error) {
      console.error('Thumbnail generation failed:', error);
    }

    const url = `/uploads/images/${filename}`;
    const thumbnailUrl = `/uploads/thumbnails/${filename}`;

    return {
      url,
      thumbnailUrl,
      filename,
      originalFilename: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
    };
  }

  async uploadVideo(file: MulterFile | undefined): Promise<{
    url: string;
    thumbnailUrl: string | null;
    filename: string;
    originalFilename: string;
    mimeType: string;
    size: number;
  }> {
    if (!file) {
      throw new BadRequestException('파일이 없습니다.');
    }

    if (file.size > this.maxVideoSize) {
      throw new BadRequestException('동영상 크기는 100MB를 초과할 수 없습니다.');
    }

    const allowedMimes = ['video/mp4', 'video/webm', 'video/quicktime'];
    if (!allowedMimes.includes(file.mimetype)) {
      throw new BadRequestException('지원하지 않는 동영상 형식입니다.');
    }

    const filename = `${uuidv4()}${path.extname(file.originalname)}`;
    const filepath = path.join(this.uploadPath, 'videos', filename);

    // 동영상 저장
    fs.writeFileSync(filepath, file.buffer);

    // 썸네일 생성 (동영상의 첫 프레임)
    const thumbnailFilename = `${uuidv4()}.jpg`;
    const thumbnailPath = path.join(this.uploadPath, 'thumbnails', thumbnailFilename);

    try {
      // Sharp는 동영상 썸네일 생성에 제한이 있으므로, 실제로는 ffmpeg를 사용하는 것이 좋습니다
      // 여기서는 기본 썸네일을 생성하지 않고, 클라이언트에서 처리하도록 합니다
    } catch (error) {
      console.error('Video thumbnail generation failed:', error);
    }

    const url = `/uploads/videos/${filename}`;
    const thumbnailUrl = thumbnailFilename ? `/uploads/thumbnails/${thumbnailFilename}` : null;

    return {
      url,
      thumbnailUrl,
      filename,
      originalFilename: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
    };
  }


  async deleteFile(fileUrl: string): Promise<void> {
    try {
      const filepath = path.join(this.uploadPath, fileUrl.replace('/uploads/', ''));
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
      }
    } catch (error) {
      console.error('File deletion failed:', error);
    }
  }
}

