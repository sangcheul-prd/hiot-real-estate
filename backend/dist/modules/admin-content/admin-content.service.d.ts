import { Repository } from 'typeorm';
import { AdminContent } from '../../database/entities/admin-content.entity';
import { AdminVideo } from '../../database/entities/admin-video.entity';
import { User } from '../../database/entities/user.entity';
import { CreateAdminContentDto } from './dto/create-admin-content.dto';
import { UpdateAdminContentDto } from './dto/update-admin-content.dto';
export declare class AdminContentService {
    private adminContentRepository;
    private adminVideoRepository;
    private userRepository;
    constructor(adminContentRepository: Repository<AdminContent>, adminVideoRepository: Repository<AdminVideo>, userRepository: Repository<User>);
    create(createDto: CreateAdminContentDto, currentUserId: string): Promise<{
        message: string;
        images: AdminContent[];
        video: AdminVideo;
    }>;
    update(userId: string, updateDto: UpdateAdminContentDto, currentUserId: string): Promise<{
        message: string;
    }>;
    findByUserId(userId: string, currentUserId: string): Promise<{
        images: AdminContent[];
        video: AdminVideo;
    }>;
    delete(userId: string, currentUserId: string): Promise<{
        message: string;
    }>;
}
