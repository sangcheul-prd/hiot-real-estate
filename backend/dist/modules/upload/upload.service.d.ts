import { ConfigService } from '@nestjs/config';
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
export declare class UploadService {
    private configService;
    private readonly uploadPath;
    private readonly maxImageSize;
    private readonly maxVideoSize;
    constructor(configService: ConfigService);
    private ensureUploadDirectories;
    uploadImage(file: MulterFile | undefined): Promise<{
        url: string;
        thumbnailUrl: string;
        filename: string;
        originalFilename: string;
        mimeType: string;
        size: number;
    }>;
    uploadVideo(file: MulterFile | undefined): Promise<{
        url: string;
        thumbnailUrl: string | null;
        filename: string;
        originalFilename: string;
        mimeType: string;
        size: number;
    }>;
    deleteFile(fileUrl: string): Promise<void>;
}
export {};
