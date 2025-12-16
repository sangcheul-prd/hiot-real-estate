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
exports.AdminContentController = void 0;
const common_1 = require("@nestjs/common");
const admin_content_service_1 = require("./admin-content.service");
const create_admin_content_dto_1 = require("./dto/create-admin-content.dto");
const update_admin_content_dto_1 = require("./dto/update-admin-content.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const super_admin_guard_1 = require("../auth/guards/super-admin.guard");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
let AdminContentController = class AdminContentController {
    constructor(adminContentService) {
        this.adminContentService = adminContentService;
    }
    async create(createDto, user) {
        return this.adminContentService.create(createDto, user.id);
    }
    async update(userId, updateDto, user) {
        return this.adminContentService.update(userId, updateDto, user.id);
    }
    async findByUserId(userId, user) {
        return this.adminContentService.findByUserId(userId, user.id);
    }
    async delete(userId, user) {
        return this.adminContentService.delete(userId, user.id);
    }
};
exports.AdminContentController = AdminContentController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(super_admin_guard_1.SuperAdminGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_content_dto_1.CreateAdminContentDto, Object]),
    __metadata("design:returntype", Promise)
], AdminContentController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':userId'),
    (0, common_1.UseGuards)(super_admin_guard_1.SuperAdminGuard),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_admin_content_dto_1.UpdateAdminContentDto, Object]),
    __metadata("design:returntype", Promise)
], AdminContentController.prototype, "update", null);
__decorate([
    (0, common_1.Get)(':userId'),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminContentController.prototype, "findByUserId", null);
__decorate([
    (0, common_1.Delete)(':userId'),
    (0, common_1.UseGuards)(super_admin_guard_1.SuperAdminGuard),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AdminContentController.prototype, "delete", null);
exports.AdminContentController = AdminContentController = __decorate([
    (0, common_1.Controller)('admin-content'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [admin_content_service_1.AdminContentService])
], AdminContentController);
//# sourceMappingURL=admin-content.controller.js.map