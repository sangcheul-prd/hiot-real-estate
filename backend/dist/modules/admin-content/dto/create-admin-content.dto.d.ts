export declare class CreateAdminContentImageDto {
    imageUrl: string;
    displayOrder: number;
}
export declare class CreateAdminContentDto {
    userId: string;
    images?: CreateAdminContentImageDto[];
    youtubeUrl?: string;
}
