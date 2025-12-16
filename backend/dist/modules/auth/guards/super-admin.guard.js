"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SuperAdminGuard = void 0;
const common_1 = require("@nestjs/common");
const user_entity_1 = require("../../../database/entities/user.entity");
let SuperAdminGuard = class SuperAdminGuard {
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user) {
            throw new common_1.ForbiddenException('인증이 필요합니다.');
        }
        console.log('🔐 SuperAdminGuard - user:', {
            id: user.id,
            email: user.email,
            role: user.role,
            roleType: typeof user.role,
            roleValue: String(user.role),
            tenantId: user.tenantId,
            UserRoleEnum: user_entity_1.UserRole,
            TENANT_ADMIN_Value: user_entity_1.UserRole.TENANT_ADMIN,
        });
        if (!user.role) {
            console.log('❌ SuperAdminGuard - role 없음');
            throw new common_1.ForbiddenException('관리자 권한이 필요합니다.');
        }
        const userRole = String(user.role).trim();
        const hasPermission = userRole === 'SUPER_ADMIN' ||
            userRole === 'TENANT_ADMIN' ||
            user.role === user_entity_1.UserRole.SUPER_ADMIN ||
            user.role === user_entity_1.UserRole.TENANT_ADMIN;
        if (!hasPermission) {
            console.log('❌ SuperAdminGuard - 권한 없음:', {
                userRole: userRole,
                userRoleRaw: user.role,
                userRoleType: typeof user.role,
                checkSuperAdmin: userRole === 'SUPER_ADMIN',
                checkTenantAdmin: userRole === 'TENANT_ADMIN',
                checkSuperAdminEnum: user.role === user_entity_1.UserRole.SUPER_ADMIN,
                checkTenantAdminEnum: user.role === user_entity_1.UserRole.TENANT_ADMIN,
                hasPermission: hasPermission,
            });
            throw new common_1.ForbiddenException('관리자 권한이 필요합니다.');
        }
        console.log('✅ SuperAdminGuard - 권한 확인됨:', {
            userRole: userRole,
            hasPermission: hasPermission,
        });
        return true;
    }
};
exports.SuperAdminGuard = SuperAdminGuard;
exports.SuperAdminGuard = SuperAdminGuard = __decorate([
    (0, common_1.Injectable)()
], SuperAdminGuard);
//# sourceMappingURL=super-admin.guard.js.map