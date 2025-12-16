"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListingsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const listings_controller_1 = require("./listings.controller");
const listings_service_1 = require("./listings.service");
const listing_entity_1 = require("../../database/entities/listing.entity");
const listing_display_map_entity_1 = require("../../database/entities/listing-display-map.entity");
const websocket_module_1 = require("../websocket/websocket.module");
const upload_module_1 = require("../upload/upload.module");
let ListingsModule = class ListingsModule {
};
exports.ListingsModule = ListingsModule;
exports.ListingsModule = ListingsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([listing_entity_1.Listing, listing_display_map_entity_1.ListingDisplayMap]),
            (0, common_1.forwardRef)(() => websocket_module_1.WebsocketModule),
            upload_module_1.UploadModule,
        ],
        controllers: [listings_controller_1.ListingsController],
        providers: [listings_service_1.ListingsService],
        exports: [listings_service_1.ListingsService],
    })
], ListingsModule);
//# sourceMappingURL=listings.module.js.map