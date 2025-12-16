"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const uuid_1 = require("uuid");
const sharp_1 = __importDefault(require("sharp"));
let UploadService = class UploadService {
    constructor(configService) {
        this.configService = configService;
        this.maxImageSize = 20 * 1024 * 1024;
        this.maxVideoSize = 100 * 1024 * 1024;
        this.uploadPath = this.configService.get('UPLOAD_PATH') || path.join(process.cwd(), 'uploads');
        this.ensureUploadDirectories();
    }
    ensureUploadDirectories() {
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
    async uploadImage(file) {
        if (!file) {
            throw new common_1.BadRequestException('파일이 없습니다.');
        }
        if (file.size > this.maxImageSize) {
            throw new common_1.BadRequestException('이미지 크기는 10MB를 초과할 수 없습니다.');
        }
        const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
        if (!allowedMimes.includes(file.mimetype)) {
            throw new common_1.BadRequestException('지원하지 않는 이미지 형식입니다.');
        }
        const filename = `${(0, uuid_1.v4)()}${path.extname(file.originalname)}`;
        const filepath = path.join(this.uploadPath, 'images', filename);
        const thumbnailPath = path.join(this.uploadPath, 'thumbnails', filename);
        try {
            const image = (0, sharp_1.default)(file.buffer);
            const metadata = await image.metadata();
            if (file.mimetype === 'image/jpeg') {
                await image
                    .jpeg({
                    quality: 95,
                    progressive: true,
                    mozjpeg: true
                })
                    .toFile(filepath);
            }
            else if (file.mimetype === 'image/png') {
                await image
                    .png({
                    quality: 95,
                    compressionLevel: 6,
                    palette: true
                })
                    .toFile(filepath);
            }
            else if (file.mimetype === 'image/webp') {
                await image
                    .webp({
                    quality: 95,
                    effort: 6
                })
                    .toFile(filepath);
            }
            else {
                fs.writeFileSync(filepath, file.buffer);
            }
        }
        catch (error) {
            console.error('Image optimization failed, saving original:', error);
            fs.writeFileSync(filepath, file.buffer);
        }
        try {
            const thumbnailSharp = (0, sharp_1.default)(file.buffer);
            const metadata = await thumbnailSharp.metadata();
            const maxWidth = 1200;
            const maxHeight = 900;
            let resizeOptions = {
                fit: 'cover',
                withoutEnlargement: true,
            };
            if (metadata.width && metadata.height) {
                const aspectRatio = metadata.width / metadata.height;
                if (aspectRatio > maxWidth / maxHeight) {
                    resizeOptions.width = maxWidth;
                }
                else {
                    resizeOptions.height = maxHeight;
                }
            }
            else {
                resizeOptions.width = maxWidth;
                resizeOptions.height = maxHeight;
            }
            if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/jpg') {
                await thumbnailSharp
                    .resize(resizeOptions)
                    .jpeg({
                    quality: 90,
                    progressive: true,
                    mozjpeg: true
                })
                    .toFile(thumbnailPath);
            }
            else if (file.mimetype === 'image/png') {
                await thumbnailSharp
                    .resize(resizeOptions)
                    .png({
                    quality: 90,
                    compressionLevel: 6
                })
                    .toFile(thumbnailPath);
            }
            else if (file.mimetype === 'image/webp') {
                await thumbnailSharp
                    .resize(resizeOptions)
                    .webp({
                    quality: 90,
                    effort: 6
                })
                    .toFile(thumbnailPath);
            }
            else {
                await thumbnailSharp
                    .resize(resizeOptions)
                    .toFile(thumbnailPath);
            }
        }
        catch (error) {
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
    async uploadVideo(file) {
        if (!file) {
            throw new common_1.BadRequestException('파일이 없습니다.');
        }
        if (file.size > this.maxVideoSize) {
            throw new common_1.BadRequestException('동영상 크기는 100MB를 초과할 수 없습니다.');
        }
        const allowedMimes = ['video/mp4', 'video/webm', 'video/quicktime'];
        if (!allowedMimes.includes(file.mimetype)) {
            throw new common_1.BadRequestException('지원하지 않는 동영상 형식입니다.');
        }
        const filename = `${(0, uuid_1.v4)()}${path.extname(file.originalname)}`;
        const filepath = path.join(this.uploadPath, 'videos', filename);
        fs.writeFileSync(filepath, file.buffer);
        const thumbnailFilename = `${(0, uuid_1.v4)()}.jpg`;
        const thumbnailPath = path.join(this.uploadPath, 'thumbnails', thumbnailFilename);
        try {
        }
        catch (error) {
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
    async deleteFile(fileUrl) {
        try {
            const filepath = path.join(this.uploadPath, fileUrl.replace('/uploads/', ''));
            if (fs.existsSync(filepath)) {
                fs.unlinkSync(filepath);
            }
        }
        catch (error) {
            console.error('File deletion failed:', error);
        }
    }
};
exports.UploadService = UploadService;
exports.UploadService = UploadService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], UploadService);
//# sourceMappingURL=upload.service.js.map