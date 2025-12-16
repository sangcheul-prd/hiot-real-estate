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
exports.DisplayController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const display_service_1 = require("./display.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const user_entity_1 = require("../../database/entities/user.entity");
let DisplayController = class DisplayController {
    constructor(displayService) {
        this.displayService = displayService;
    }
    getSettings(user) {
        return this.displayService.getSettings(user.tenantId);
    }
    updateSettings(user, updateData) {
        return this.displayService.updateSettings(user.tenantId, updateData);
    }
    getDisplayListings(user) {
        return this.displayService.getDisplayListings(user.tenantId, true);
    }
    reorderListings(user, orders) {
        return this.displayService.reorderListings(user.tenantId, orders);
    }
    toggleVisibility(listingId, user, isVisible) {
        return this.displayService.toggleVisibility(user.tenantId, listingId, isVisible);
    }
};
exports.DisplayController = DisplayController;
__decorate([
    (0, common_1.Get)('settings'),
    (0, swagger_1.ApiOperation)({ summary: '디스플레이 설정 조회' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User]),
    __metadata("design:returntype", void 0)
], DisplayController.prototype, "getSettings", null);
__decorate([
    (0, common_1.Put)('settings'),
    (0, swagger_1.ApiOperation)({ summary: '디스플레이 설정 수정' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User, Object]),
    __metadata("design:returntype", void 0)
], DisplayController.prototype, "updateSettings", null);
__decorate([
    (0, common_1.Get)('listings'),
    (0, swagger_1.ApiOperation)({ summary: '디스플레이 정보 목록' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User]),
    __metadata("design:returntype", void 0)
], DisplayController.prototype, "getDisplayListings", null);
__decorate([
    (0, common_1.Put)('listings/reorder'),
    (0, swagger_1.ApiOperation)({ summary: '정보 순서 변경' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)('orders')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_entity_1.User, Array]),
    __metadata("design:returntype", void 0)
], DisplayController.prototype, "reorderListings", null);
__decorate([
    (0, common_1.Patch)('listings/:listingId/visibility'),
    (0, swagger_1.ApiOperation)({ summary: '정보 가시성 변경' }),
    __param(0, (0, common_1.Param)('listingId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)('isVisible')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, user_entity_1.User, Boolean]),
    __metadata("design:returntype", void 0)
], DisplayController.prototype, "toggleVisibility", null);
exports.DisplayController = DisplayController = __decorate([
    (0, swagger_1.ApiTags)('Display'),
    (0, common_1.Controller)('display'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [display_service_1.DisplayService])
], DisplayController);
//# sourceMappingURL=display.controller.js.map