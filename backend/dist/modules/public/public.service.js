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
exports.PublicService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const tenant_entity_1 = require("../../database/entities/tenant.entity");
const display_setting_entity_1 = require("../../database/entities/display-setting.entity");
const listing_display_map_entity_1 = require("../../database/entities/listing-display-map.entity");
const listing_entity_1 = require("../../database/entities/listing.entity");
const admin_content_entity_1 = require("../../database/entities/admin-content.entity");
const admin_video_entity_1 = require("../../database/entities/admin-video.entity");
const user_entity_1 = require("../../database/entities/user.entity");
let PublicService = class PublicService {
    constructor(tenantRepository, displaySettingRepository, displayMapRepository, listingRepository, adminContentRepository, adminVideoRepository, userRepository) {
        this.tenantRepository = tenantRepository;
        this.displaySettingRepository = displaySettingRepository;
        this.displayMapRepository = displayMapRepository;
        this.listingRepository = listingRepository;
        this.adminContentRepository = adminContentRepository;
        this.adminVideoRepository = adminVideoRepository;
        this.userRepository = userRepository;
    }
    async getDisplayData(tenantId) {
        const tenant = await this.tenantRepository
            .createQueryBuilder('tenant')
            .select([
            'tenant.id',
            'tenant.name',
            'tenant.phone',
            'tenant.businessName',
            'tenant.logoUrl',
            'tenant.isActive',
        ])
            .where('tenant.id = :id', { id: tenantId })
            .andWhere('tenant.isActive = :isActive', { isActive: true })
            .getOne();
        if (!tenant) {
            throw new common_1.NotFoundException('계정을 찾을 수 없습니다.');
        }
        let settings = await this.displaySettingRepository.findOne({
            where: { tenantId },
        });
        if (!settings) {
            settings = this.displaySettingRepository.create({ tenantId });
            settings = await this.displaySettingRepository.save(settings);
        }
        const allActiveListings = await this.listingRepository.find({
            where: { tenantId, isActive: true },
        });
        const existingMaps = await this.displayMapRepository.find({
            where: { tenantId },
            relations: ['listing'],
        });
        const existingListingIds = new Set(existingMaps
            .filter(map => map.listing !== null)
            .map(map => map.listing.id));
        const missingListings = allActiveListings.filter(listing => !existingListingIds.has(listing.id));
        if (missingListings.length > 0) {
            const maxOrder = existingMaps.length > 0
                ? Math.max(...existingMaps.map(map => map.displayOrder || 0))
                : -1;
            for (let i = 0; i < missingListings.length; i++) {
                const newMap = this.displayMapRepository.create({
                    tenantId,
                    listingId: missingListings[i].id,
                    displayOrder: maxOrder + 1 + i,
                    isVisible: true,
                });
                await this.displayMapRepository.save(newMap);
            }
        }
        const maps = await this.displayMapRepository
            .createQueryBuilder('map')
            .leftJoin('map.listing', 'listing')
            .addSelect([
            'listing.id',
            'listing.tenantId',
            'listing.title',
            'listing.description',
            'listing.propertyType',
            'listing.transactionType',
            'listing.salePrice',
            'listing.deposit',
            'listing.monthlyRent',
            'listing.maintenanceFee',
            'listing.areaSqm',
            'listing.areaPyeong',
            'listing.supplyAreaSqm',
            'listing.address',
            'listing.addressDetail',
            'listing.floor',
            'listing.totalFloors',
            'listing.latitude',
            'listing.longitude',
            'listing.mediaType',
            'listing.mediaUrl',
            'listing.thumbnailUrl',
            'listing.additionalImages',
            'listing.options',
            'listing.isActive',
            'listing.createdAt',
            'listing.updatedAt',
        ])
            .where('map.tenantId = :tenantId', { tenantId })
            .andWhere('map.isVisible = :isVisible', { isVisible: true })
            .andWhere('listing.isActive = :isActive', { isActive: true })
            .andWhere('listing.id IS NOT NULL')
            .orderBy('map.displayOrder', 'ASC')
            .getMany();
        const listings = maps
            .filter(map => map.listing !== null)
            .map((map) => ({
            ...map.listing,
            displayOrder: map.displayOrder,
        }));
        let adminContent = null;
        const adminUser = await this.userRepository
            .createQueryBuilder('user')
            .select(['user.id'])
            .where('user.tenantId = :tenantId', { tenantId })
            .andWhere('user.role IN (:...roles)', { roles: ['TENANT_ADMIN', 'SUPER_ADMIN'] })
            .andWhere('user.isActive = :isActive', { isActive: true })
            .orderBy('user.createdAt', 'ASC')
            .limit(1)
            .getOne();
        if (adminUser) {
            const images = await this.adminContentRepository
                .createQueryBuilder('content')
                .select([
                'content.id',
                'content.imageUrl',
                'content.displayOrder',
            ])
                .where('content.userId = :userId', { userId: adminUser.id })
                .orderBy('content.displayOrder', 'ASC')
                .getMany();
            const video = await this.adminVideoRepository
                .createQueryBuilder('video')
                .select([
                'video.id',
                'video.youtubeUrl',
            ])
                .where('video.userId = :userId', { userId: adminUser.id })
                .getOne();
            adminContent = {
                images: images.length > 0 ? images : null,
                video: video || null,
            };
        }
        return {
            tenant: {
                id: tenant.id,
                businessName: tenant.businessName,
                logoUrl: tenant.logoUrl,
                phone: tenant.phone,
            },
            settings,
            listings,
            adminContent,
        };
    }
    async getListingDetail(id) {
        const listing = await this.listingRepository.findOne({
            where: { id, isActive: true },
            select: ['id', 'tenantId', 'title', 'description', 'propertyType', 'transactionType', 'salePrice', 'deposit', 'monthlyRent', 'maintenanceFee', 'areaSqm', 'areaPyeong', 'supplyAreaSqm', 'address', 'addressDetail', 'floor', 'totalFloors', 'latitude', 'longitude', 'mediaType', 'mediaUrl', 'thumbnailUrl', 'additionalImages', 'options', 'isActive', 'createdAt', 'updatedAt'],
        });
        if (!listing) {
            throw new common_1.NotFoundException('정보를 찾을 수 없습니다.');
        }
        let tenant = null;
        if (listing.tenantId) {
            tenant = await this.tenantRepository
                .createQueryBuilder('tenant')
                .select([
                'tenant.id',
                'tenant.businessName',
                'tenant.logoUrl',
                'tenant.phone',
            ])
                .where('tenant.id = :id', { id: listing.tenantId })
                .getOne();
        }
        return {
            ...listing,
            tenant: tenant ? {
                id: tenant.id,
                businessName: tenant.businessName,
                logoUrl: tenant.logoUrl,
                phone: tenant.phone,
            } : null,
        };
    }
    async getActiveTenants() {
        const tenants = await this.tenantRepository.find({
            where: { isActive: true },
            select: ['id', 'name', 'businessName', 'phone'],
            order: { businessName: 'ASC', name: 'ASC' },
        });
        return tenants.map(tenant => ({
            id: tenant.id,
            name: tenant.businessName || tenant.name,
            phone: tenant.phone,
        }));
    }
};
exports.PublicService = PublicService;
exports.PublicService = PublicService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(tenant_entity_1.Tenant)),
    __param(1, (0, typeorm_1.InjectRepository)(display_setting_entity_1.DisplaySetting)),
    __param(2, (0, typeorm_1.InjectRepository)(listing_display_map_entity_1.ListingDisplayMap)),
    __param(3, (0, typeorm_1.InjectRepository)(listing_entity_1.Listing)),
    __param(4, (0, typeorm_1.InjectRepository)(admin_content_entity_1.AdminContent)),
    __param(5, (0, typeorm_1.InjectRepository)(admin_video_entity_1.AdminVideo)),
    __param(6, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], PublicService);
//# sourceMappingURL=public.service.js.map