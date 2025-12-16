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
exports.ListingsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const listing_entity_1 = require("../../database/entities/listing.entity");
const listing_display_map_entity_1 = require("../../database/entities/listing-display-map.entity");
const websocket_gateway_1 = require("../websocket/websocket.gateway");
const upload_service_1 = require("../upload/upload.service");
let ListingsService = class ListingsService {
    constructor(listingRepository, displayMapRepository, websocketGateway, uploadService) {
        this.listingRepository = listingRepository;
        this.displayMapRepository = displayMapRepository;
        this.websocketGateway = websocketGateway;
        this.uploadService = uploadService;
    }
    async create(tenantId, createListingDto) {
        console.log('📝 정보 생성 요청:', { tenantId, ...createListingDto });
        const listingData = {
            ...createListingDto,
            tenantId,
        };
        if (Array.isArray(listingData.additionalImages)) {
            listingData.additionalImages = JSON.stringify(listingData.additionalImages);
        }
        const listing = this.listingRepository.create(listingData);
        try {
            const savedListing = await this.listingRepository.save(listing);
            console.log('✅ 정보 저장 성공:', savedListing.id);
            const existingOrders = await this.displayMapRepository
                .createQueryBuilder('map')
                .select('map.displayOrder', 'displayOrder')
                .where('map.tenantId = :tenantId', { tenantId })
                .orderBy('map.displayOrder', 'ASC')
                .getRawMany();
            let newDisplayOrder = 0;
            const usedOrders = existingOrders.map((row) => row.displayOrder).filter((order) => order !== null && order !== undefined);
            while (usedOrders.includes(newDisplayOrder)) {
                newDisplayOrder++;
            }
            const displayMap = this.displayMapRepository.create({
                tenantId,
                listingId: savedListing.id,
                displayOrder: newDisplayOrder,
                isVisible: true,
            });
            await this.displayMapRepository.save(displayMap);
            this.websocketGateway.emitListingCreated(tenantId, savedListing);
            return savedListing;
        }
        catch (error) {
            console.error('❌ 정보 저장 실패:', error);
            throw error;
        }
    }
    async findAll(tenantId, filterDto) {
        const { page = 1, limit = 20, propertyType, transactionType, isActive, search, minPrice, maxPrice, minArea, maxArea, sortBy = 'createdAt', sortOrder = 'DESC', } = filterDto;
        let isActiveValue = undefined;
        if (isActive !== undefined && isActive !== null) {
            if (typeof isActive === 'string') {
                const lowerValue = isActive.toLowerCase().trim();
                if (lowerValue === 'true' || lowerValue === '1') {
                    isActiveValue = true;
                }
                else if (lowerValue === 'false' || lowerValue === '0') {
                    isActiveValue = false;
                }
                else {
                    isActiveValue = undefined;
                }
            }
            else if (typeof isActive === 'boolean') {
                isActiveValue = isActive;
            }
            else if (typeof isActive === 'number') {
                isActiveValue = isActive !== 0;
            }
            else {
                isActiveValue = Boolean(isActive);
            }
            console.log('🔍 isActive filter:', { original: isActive, type: typeof isActive, converted: isActiveValue });
        }
        const query = this.listingRepository
            .createQueryBuilder('listing')
            .select([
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
            .where('listing.tenantId = :tenantId', { tenantId });
        if (propertyType) {
            query.andWhere('listing.propertyType = :propertyType', { propertyType });
        }
        if (transactionType) {
            query.andWhere('listing.transactionType = :transactionType', { transactionType });
        }
        if (isActiveValue !== undefined) {
            console.log('✅ Applying isActive filter:', isActiveValue);
            query.andWhere('listing.isActive = :isActive', { isActive: isActiveValue });
        }
        else {
            console.log('⚠️ isActive filter not applied (undefined or invalid)');
        }
        if (search) {
            query.andWhere('(listing.title ILIKE :search OR listing.address ILIKE :search)', { search: `%${search}%` });
        }
        if (filterDto.minPrice !== undefined || filterDto.maxPrice !== undefined) {
            if (transactionType === 'SALE') {
                if (filterDto.minPrice !== undefined) {
                    query.andWhere('listing.salePrice >= :minPrice', { minPrice: filterDto.minPrice });
                }
                if (filterDto.maxPrice !== undefined) {
                    query.andWhere('listing.salePrice <= :maxPrice', { maxPrice: filterDto.maxPrice });
                }
            }
            else if (transactionType === 'JEONSE') {
                if (filterDto.minPrice !== undefined) {
                    query.andWhere('listing.deposit >= :minPrice', { minPrice: filterDto.minPrice });
                }
                if (filterDto.maxPrice !== undefined) {
                    query.andWhere('listing.deposit <= :maxPrice', { maxPrice: filterDto.maxPrice });
                }
            }
            else if (transactionType === 'MONTHLY_RENT' || transactionType === 'SHORT_RENT') {
                if (filterDto.minPrice !== undefined) {
                    query.andWhere('listing.deposit >= :minPrice', { minPrice: filterDto.minPrice });
                }
                if (filterDto.maxPrice !== undefined) {
                    query.andWhere('listing.deposit <= :maxPrice', { maxPrice: filterDto.maxPrice });
                }
            }
            else if (!transactionType) {
                const priceConditions = [];
                const priceParams = {};
                if (filterDto.minPrice !== undefined) {
                    priceParams.minPrice = filterDto.minPrice;
                    priceConditions.push('(listing.salePrice >= :minPrice OR listing.deposit >= :minPrice)');
                }
                if (filterDto.maxPrice !== undefined) {
                    priceParams.maxPrice = filterDto.maxPrice;
                    priceConditions.push('(listing.salePrice <= :maxPrice OR listing.deposit <= :maxPrice)');
                }
                if (priceConditions.length > 0) {
                    query.andWhere(`(${priceConditions.join(' AND ')})`, priceParams);
                }
            }
        }
        if (filterDto.minArea !== undefined) {
            query.andWhere('listing.areaSqm >= :minArea', { minArea: filterDto.minArea });
        }
        if (filterDto.maxArea !== undefined) {
            query.andWhere('listing.areaSqm <= :maxArea', { maxArea: filterDto.maxArea });
        }
        query.orderBy(`listing.${sortBy}`, sortOrder);
        const [items, total] = await query
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();
        return {
            items,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
                hasNext: page < Math.ceil(total / limit),
                hasPrev: page > 1,
            },
        };
    }
    async findOne(id, tenantId) {
        const listing = await this.listingRepository
            .createQueryBuilder('listing')
            .select([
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
            .where('listing.id = :id', { id })
            .andWhere('listing.tenantId = :tenantId', { tenantId })
            .getOne();
        if (!listing) {
            throw new common_1.NotFoundException('정보를 찾을 수 없습니다.');
        }
        return listing;
    }
    async update(id, tenantId, updateListingDto) {
        const listing = await this.findOne(id, tenantId);
        Object.assign(listing, updateListingDto);
        const updatedListing = await this.listingRepository.save(listing);
        this.websocketGateway.emitListingUpdated(tenantId, updatedListing);
        return updatedListing;
    }
    async remove(id, tenantId) {
        const listing = await this.findOne(id, tenantId);
        const listingId = listing.id;
        await this.listingRepository.remove(listing);
        this.websocketGateway.emitListingDeleted(tenantId, listingId);
    }
    async toggleActive(id, tenantId, isActive) {
        const listing = await this.findOne(id, tenantId);
        listing.isActive = isActive;
        const updatedListing = await this.listingRepository.save(listing);
        this.websocketGateway.emitListingUpdated(tenantId, updatedListing);
        return updatedListing;
    }
};
exports.ListingsService = ListingsService;
exports.ListingsService = ListingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(listing_entity_1.Listing)),
    __param(1, (0, typeorm_1.InjectRepository)(listing_display_map_entity_1.ListingDisplayMap)),
    __param(2, (0, common_1.Inject)((0, common_1.forwardRef)(() => websocket_gateway_1.WebsocketGateway))),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        websocket_gateway_1.WebsocketGateway,
        upload_service_1.UploadService])
], ListingsService);
//# sourceMappingURL=listings.service.js.map