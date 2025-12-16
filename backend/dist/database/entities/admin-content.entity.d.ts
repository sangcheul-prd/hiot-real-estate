import { User } from './user.entity';
export declare class AdminContent {
    id: string;
    userId: string;
    imageUrl: string;
    displayOrder: number;
    createdAt: Date;
    updatedAt: Date;
    user: User;
}
