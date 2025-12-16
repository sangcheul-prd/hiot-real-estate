"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DisplayModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const display_controller_1 = require("./display.controller");
const display_service_1 = require("./display.service");
const display_setting_entity_1 = require("../../database/entities/display-setting.entity");
const listing_display_map_entity_1 = require("../../database/entities/listing-display-map.entity");
const listing_entity_1 = require("../../database/entities/listing.entity");
const websocket_module_1 = require("../websocket/websocket.module");
let DisplayModule = class DisplayModule {
};
exports.DisplayModule = DisplayModule;
exports.DisplayModule = DisplayModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([display_setting_entity_1.DisplaySetting, listing_display_map_entity_1.ListingDisplayMap, listing_entity_1.Listing]),
            (0, common_1.forwardRef)(() => websocket_module_1.WebsocketModule),
        ],
        controllers: [display_controller_1.DisplayController],
        providers: [display_service_1.DisplayService],
        exports: [display_service_1.DisplayService],
    })
], DisplayModule);
//# sourceMappingURL=display.module.js.map