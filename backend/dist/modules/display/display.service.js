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
exports.DisplayService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const display_setting_entity_1 = require("../../database/entities/display-setting.entity");
const listing_display_map_entity_1 = require("../../database/entities/listing-display-map.entity");
const listing_entity_1 = require("../../database/entities/listing.entity");
const websocket_gateway_1 = require("../websocket/websocket.gateway");
let DisplayService = class DisplayService {
    constructor(displaySettingRepository, displayMapRepository, listingRepository, websocketGateway) {
        this.displaySettingRepository = displaySettingRepository;
        this.displayMapRepository = displayMapRepository;
        this.listingRepository = listingRepository;
        this.websocketGateway = websocketGateway;
    }
    async getSettings(tenantId) {
        let settings = await this.displaySettingRepository.findOne({
            where: { tenantId },
        });
        if (!settings) {
            settings = this.displaySettingRepository.create({ tenantId });
            settings = await this.displaySettingRepository.save(settings);
        }
        return settings;
    }
    async updateSettings(tenantId, updateData) {
        const settings = await this.getSettings(tenantId);
        Object.assign(settings, updateData);
        const updatedSettings = await this.displaySettingRepository.save(settings);
        this.websocketGateway.emitDisplayUpdated(tenantId, updatedSettings);
        return updatedSettings;
    }
    async getDisplayListings(tenantId, includeHidden = false) {
        const whereCondition = { tenantId };
        if (!includeHidden) {
            whereCondition.isVisible = true;
        }
        const maps = await this.displayMapRepository.find({
            where: whereCondition,
            relations: ['listing'],
            order: { displayOrder: 'ASC' },
        });
        const validMaps = maps.filter(map => map.listing !== null);
        const allListings = await this.listingRepository.find({
            where: { tenantId, isActive: true },
        });
        const existingListingIds = new Set(validMaps.map(map => map.listing.id));
        const missingListings = allListings.filter(listing => !existingListingIds.has(listing.id));
        if (missingListings.length > 0) {
            const maxOrder = validMaps.length > 0
                ? Math.max(...validMaps.map(map => map.displayOrder))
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
            const updatedMaps = await this.displayMapRepository.find({
                where: whereCondition,
                relations: ['listing'],
                order: { displayOrder: 'ASC' },
            });
            return updatedMaps
                .filter(map => map.listing !== null)
                .map(map => ({
                ...map.listing,
                displayOrder: map.displayOrder,
                isVisible: map.isVisible,
            }));
        }
        return validMaps.map(map => ({
            ...map.listing,
            displayOrder: map.displayOrder,
            isVisible: map.isVisible,
        }));
    }
    async reorderListings(tenantId, orders) {
        const tempOffset = -1000000;
        for (let i = 0; i < orders.length; i++) {
            await this.displayMapRepository.update({ tenantId, listingId: orders[i].listingId }, { displayOrder: tempOffset - i });
        }
        for (const { listingId, displayOrder } of orders) {
            await this.displayMapRepository.update({ tenantId, listingId }, { displayOrder });
        }
        this.websocketGateway.emitDisplayUpdated(tenantId, { reordered: true });
        return { message: '순서가 업데이트되었습니다.' };
    }
    async toggleVisibility(tenantId, listingId, isVisible) {
        const map = await this.displayMapRepository.findOne({
            where: { tenantId, listingId },
        });
        if (!map) {
            throw new common_1.NotFoundException('정보를 찾을 수 없습니다.');
        }
        map.isVisible = isVisible;
        await this.displayMapRepository.save(map);
        this.websocketGateway.emitDisplayUpdated(tenantId, { visibilityChanged: true });
        return { listingId, isVisible };
    }
};
exports.DisplayService = DisplayService;
exports.DisplayService = DisplayService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(display_setting_entity_1.DisplaySetting)),
    __param(1, (0, typeorm_1.InjectRepository)(listing_display_map_entity_1.ListingDisplayMap)),
    __param(2, (0, typeorm_1.InjectRepository)(listing_entity_1.Listing)),
    __param(3, (0, common_1.Inject)((0, common_1.forwardRef)(() => websocket_gateway_1.WebsocketGateway))),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        websocket_gateway_1.WebsocketGateway])
], DisplayService);
//# sourceMappingURL=display.service.js.map