import { UploadService } from './upload.service';
export declare class UploadController {
    private readonly uploadService;
    constructor(uploadService: UploadService);
    uploadMedia(file: Express.Multer.File, type: string): Promise<{
        url: string;
        thumbnailUrl: string;
        filename: string;
        originalFilename: string;
        mimeType: string;
        size: number;
    }>;
    deleteFile(url: string): Promise<{
        message: string;
    }>;
}
