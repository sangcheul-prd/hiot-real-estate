"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminContentService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const admin_content_entity_1 = require("../../database/entities/admin-content.entity");
const admin_video_entity_1 = require("../../database/entities/admin-video.entity");
const user_entity_1 = require("../../database/entities/user.entity");
const user_entity_2 = require("../../database/entities/user.entity");
let AdminContentService = class AdminContentService {
    constructor(adminContentRepository, adminVideoRepository, userRepository) {
        this.adminContentRepository = adminContentRepository;
        this.adminVideoRepository = adminVideoRepository;
        this.userRepository = userRepository;
    }
    async create(createDto, currentUserId) {
        const currentUser = await this.userRepository
            .createQueryBuilder('user')
            .select(['user.id', 'user.role'])
            .where('user.id = :id', { id: currentUserId })
            .getOne();
        if (!currentUser || currentUser.role !== user_entity_2.UserRole.SUPER_ADMIN) {
            throw new common_1.ForbiddenException('최고 관리자만 콘텐츠를 등록할 수 있습니다.');
        }
        const targetUser = await this.userRepository
            .createQueryBuilder('user')
            .select(['user.id', 'user.name', 'user.email'])
            .where('user.id = :id', { id: createDto.userId })
            .getOne();
        if (!targetUser) {
            throw new common_1.NotFoundException('관리자를 찾을 수 없습니다.');
        }
        await this.adminContentRepository.delete({ userId: createDto.userId });
        await this.adminVideoRepository.delete({ userId: createDto.userId });
        const images = [];
        if (createDto.images && createDto.images.length > 0) {
            for (const imageDto of createDto.images) {
                const image = this.adminContentRepository.create({
                    userId: createDto.userId,
                    imageUrl: imageDto.imageUrl,
                    displayOrder: imageDto.displayOrder,
                });
                images.push(await this.adminContentRepository.save(image));
            }
        }
        let video = null;
        if (createDto.youtubeUrl) {
            video = this.adminVideoRepository.create({
                userId: createDto.userId,
                youtubeUrl: createDto.youtubeUrl,
            });
            video = await this.adminVideoRepository.save(video);
        }
        return {
            message: '콘텐츠가 등록되었습니다.',
            images,
            video,
        };
    }
    async update(userId, updateDto, currentUserId) {
        const currentUser = await this.userRepository
            .createQueryBuilder('user')
            .select(['user.id', 'user.role'])
            .where('user.id = :id', { id: currentUserId })
            .getOne();
        if (!currentUser || currentUser.role !== user_entity_2.UserRole.SUPER_ADMIN) {
            throw new common_1.ForbiddenException('최고 관리자만 콘텐츠를 수정할 수 있습니다.');
        }
        const targetUser = await this.userRepository
            .createQueryBuilder('user')
            .select(['user.id'])
            .where('user.id = :id', { id: userId })
            .getOne();
        if (!targetUser) {
            throw new common_1.NotFoundException('관리자를 찾을 수 없습니다.');
        }
        if (updateDto.images !== undefined) {
            await this.adminContentRepository.delete({ userId });
            if (updateDto.images.length > 0) {
                for (const imageDto of updateDto.images) {
                    if (imageDto.imageUrl) {
                        const image = this.adminContentRepository.create({
                            userId,
                            imageUrl: imageDto.imageUrl,
                            displayOrder: imageDto.displayOrder || 0,
                        });
                        await this.adminContentRepository.save(image);
                    }
                }
            }
        }
        if (updateDto.youtubeUrl !== undefined) {
            const existingVideo = await this.adminVideoRepository
                .createQueryBuilder('video')
                .select(['video.id', 'video.userId', 'video.youtubeUrl'])
                .where('video.userId = :userId', { userId })
                .getOne();
            if (updateDto.youtubeUrl) {
                if (existingVideo) {
                    existingVideo.youtubeUrl = updateDto.youtubeUrl;
                    await this.adminVideoRepository.save(existingVideo);
                }
                else {
                    const video = this.adminVideoRepository.create({
                        userId,
                        youtubeUrl: updateDto.youtubeUrl,
                    });
                    await this.adminVideoRepository.save(video);
                }
            }
            else {
                if (existingVideo) {
                    await this.adminVideoRepository.delete({ userId });
                }
            }
        }
        return {
            message: '콘텐츠가 수정되었습니다.',
        };
    }
    async findByUserId(userId, currentUserId) {
        const currentUser = await this.userRepository
            .createQueryBuilder('user')
            .select(['user.id', 'user.role'])
            .where('user.id = :id', { id: currentUserId })
            .getOne();
        if (!currentUser) {
            throw new common_1.ForbiddenException('인증이 필요합니다.');
        }
        if (currentUser.role !== user_entity_2.UserRole.SUPER_ADMIN && currentUser.id !== userId) {
            throw new common_1.ForbiddenException('콘텐츠를 조회할 권한이 없습니다.');
        }
        const images = await this.adminContentRepository
            .createQueryBuilder('content')
            .select([
            'content.id',
            'content.imageUrl',
            'content.displayOrder',
            'content.createdAt',
            'content.updatedAt',
        ])
            .where('content.userId = :userId', { userId })
            .orderBy('content.displayOrder', 'ASC')
            .getMany();
        const video = await this.adminVideoRepository
            .createQueryBuilder('video')
            .select([
            'video.id',
            'video.youtubeUrl',
            'video.createdAt',
            'video.updatedAt',
        ])
            .where('video.userId = :userId', { userId })
            .getOne();
        return {
            images,
            video,
        };
    }
    async delete(userId, currentUserId) {
        const currentUser = await this.userRepository
            .createQueryBuilder('user')
            .select(['user.id', 'user.role'])
            .where('user.id = :id', { id: currentUserId })
            .getOne();
        if (!currentUser || currentUser.role !== user_entity_2.UserRole.SUPER_ADMIN) {
            throw new common_1.ForbiddenException('최고 관리자만 콘텐츠를 삭제할 수 있습니다.');
        }
        await this.adminContentRepository.delete({ userId });
        await this.adminVideoRepository.delete({ userId });
        return {
            message: '콘텐츠가 삭제되었습니다.',
        };
    }
};
exports.AdminContentService = AdminContentService;
exports.AdminContentService = AdminContentService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(admin_content_entity_1.AdminContent)),
    __param(1, (0, typeorm_1.InjectRepository)(admin_video_entity_1.AdminVideo)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminContentService);
//# sourceMappingURL=admin-content.service.js.map