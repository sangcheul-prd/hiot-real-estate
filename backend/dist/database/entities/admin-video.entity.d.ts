import { User } from './user.entity';
export declare class AdminVideo {
    id: string;
    userId: string;
    youtubeUrl: string;
    createdAt: Date;
    updatedAt: Date;
    user: User;
}
