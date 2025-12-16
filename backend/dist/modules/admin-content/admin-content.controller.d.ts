import { AdminContentService } from './admin-content.service';
import { CreateAdminContentDto } from './dto/create-admin-content.dto';
import { UpdateAdminContentDto } from './dto/update-admin-content.dto';
export declare class AdminContentController {
    private readonly adminContentService;
    constructor(adminContentService: AdminContentService);
    create(createDto: CreateAdminContentDto, user: any): Promise<{
        message: string;
        images: import("../../database/entities/admin-content.entity").AdminContent[];
        video: import("../../database/entities/admin-video.entity").AdminVideo;
    }>;
    update(userId: string, updateDto: UpdateAdminContentDto, user: any): Promise<{
        message: string;
    }>;
    findByUserId(userId: string, user: any): Promise<{
        images: import("../../database/entities/admin-content.entity").AdminContent[];
        video: import("../../database/entities/admin-video.entity").AdminVideo;
    }>;
    delete(userId: string, user: any): Promise<{
        message: string;
    }>;
}
