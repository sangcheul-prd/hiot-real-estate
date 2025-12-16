"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminContentModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const admin_content_controller_1 = require("./admin-content.controller");
const admin_content_service_1 = require("./admin-content.service");
const admin_content_entity_1 = require("../../database/entities/admin-content.entity");
const admin_video_entity_1 = require("../../database/entities/admin-video.entity");
const user_entity_1 = require("../../database/entities/user.entity");
let AdminContentModule = class AdminContentModule {
};
exports.AdminContentModule = AdminContentModule;
exports.AdminContentModule = AdminContentModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([admin_content_entity_1.AdminContent, admin_video_entity_1.AdminVideo, user_entity_1.User])],
        controllers: [admin_content_controller_1.AdminContentController],
        providers: [admin_content_service_1.AdminContentService],
        exports: [admin_content_service_1.AdminContentService],
    })
], AdminContentModule);
//# sourceMappingURL=admin-content.module.js.map