"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = __importStar(require("bcrypt"));
const user_entity_1 = require("../../database/entities/user.entity");
const tenant_entity_1 = require("../../database/entities/tenant.entity");
const config_1 = require("@nestjs/config");
let AuthService = class AuthService {
    constructor(userRepository, tenantRepository, jwtService, configService) {
        this.userRepository = userRepository;
        this.tenantRepository = tenantRepository;
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async login(loginDto) {
        const { email, password } = loginDto;
        console.log('🔐 로그인 시도:', email);
        const user = await this.userRepository
            .createQueryBuilder('user')
            .select([
            'user.id',
            'user.email',
            'user.name',
            'user.phone',
            'user.passwordHash',
            'user.role',
            'user.tenantId',
            'user.isActive',
            'user.refreshToken',
            'user.refreshTokenExpiresAt',
            'user.lastLoginAt',
            'user.createdAt',
            'user.updatedAt',
        ])
            .where('user.email = :email', { email })
            .getOne();
        if (!user) {
            console.log('❌ 사용자를 찾을 수 없음:', email);
            throw new common_1.UnauthorizedException('이메일 또는 비밀번호가 올바르지 않습니다.');
        }
        let tenant = null;
        if (user.tenantId) {
            tenant = await this.tenantRepository
                .createQueryBuilder('tenant')
                .select([
                'tenant.id',
                'tenant.name',
                'tenant.businessName',
                'tenant.phone',
                'tenant.address',
                'tenant.addressDetail',
                'tenant.logoUrl',
                'tenant.isActive',
            ])
                .where('tenant.id = :id', { id: user.tenantId })
                .getOne();
        }
        console.log('✅ 사용자 찾음:', user.email, '활성:', user.isActive);
        console.log('✅ Tenant:', tenant?.businessName, '활성:', tenant?.isActive);
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        console.log('🔑 비밀번호 검증 결과:', isPasswordValid);
        if (!isPasswordValid) {
            console.log('❌ 비밀번호 불일치');
            throw new common_1.UnauthorizedException('이메일 또는 비밀번호가 올바르지 않습니다.');
        }
        if (!user.isActive || (tenant && !tenant.isActive)) {
            console.log('❌ 계정 비활성화:', {
                userActive: user.isActive,
                tenantActive: tenant?.isActive,
            });
            throw new common_1.UnauthorizedException('비활성화된 계정입니다.');
        }
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            tenantId: user.tenantId,
        };
        const accessToken = this.jwtService.sign(payload, {
            expiresIn: this.configService.get('JWT_EXPIRES_IN') || '15m',
        });
        const refreshToken = this.jwtService.sign(payload, {
            secret: this.configService.get('JWT_REFRESH_SECRET'),
            expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN') || '7d',
        });
        await this.userRepository.update(user.id, {
            refreshToken,
            refreshTokenExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            lastLoginAt: new Date(),
        });
        console.log('✅ 로그인 성공:', user.email);
        return {
            accessToken,
            refreshToken,
            expiresIn: 900,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                tenantId: user.tenantId,
            },
        };
    }
    async refreshToken(refreshToken) {
        try {
            const payload = this.jwtService.verify(refreshToken, {
                secret: this.configService.get('JWT_REFRESH_SECRET'),
            });
            const user = await this.userRepository
                .createQueryBuilder('user')
                .select([
                'user.id',
                'user.email',
                'user.role',
                'user.tenantId',
                'user.refreshToken',
                'user.refreshTokenExpiresAt',
            ])
                .where('user.id = :id', { id: payload.sub })
                .andWhere('user.refreshToken = :refreshToken', { refreshToken })
                .getOne();
            if (!user || user.refreshTokenExpiresAt < new Date()) {
                throw new common_1.UnauthorizedException('유효하지 않은 Refresh Token입니다.');
            }
            const newAccessToken = this.jwtService.sign({
                sub: user.id,
                email: user.email,
                role: user.role,
                tenantId: user.tenantId,
            }, {
                expiresIn: this.configService.get('JWT_EXPIRES_IN') || '15m',
            });
            return {
                accessToken: newAccessToken,
                expiresIn: 900,
            };
        }
        catch (error) {
            throw new common_1.UnauthorizedException('유효하지 않은 Refresh Token입니다.');
        }
    }
    async logout(userId) {
        await this.userRepository.update(userId, {
            refreshToken: null,
            refreshTokenExpiresAt: null,
        });
    }
    async getMe(userId) {
        const user = await this.userRepository
            .createQueryBuilder('user')
            .select([
            'user.id',
            'user.email',
            'user.name',
            'user.phone',
            'user.role',
            'user.tenantId',
        ])
            .where('user.id = :userId', { userId })
            .getOne();
        if (!user) {
            throw new common_1.UnauthorizedException();
        }
        let tenant = null;
        if (user.tenantId) {
            tenant = await this.tenantRepository
                .createQueryBuilder('tenant')
                .select([
                'tenant.id',
                'tenant.name',
                'tenant.businessName',
                'tenant.phone',
                'tenant.address',
                'tenant.addressDetail',
                'tenant.logoUrl',
            ])
                .where('tenant.id = :id', { id: user.tenantId })
                .getOne();
        }
        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                phone: user.phone,
                role: user.role,
                tenantId: user.tenantId,
                tenant: tenant ? {
                    id: tenant.id,
                    name: tenant.name,
                    businessName: tenant.businessName,
                    phone: tenant.phone,
                    address: tenant.address,
                    addressDetail: tenant.addressDetail,
                    logoUrl: tenant.logoUrl,
                } : undefined,
            },
        };
    }
    async register(registerDto) {
        const { email, name, password, passwordConfirm, phone, tenantId, tenantName, businessName, tenantPhone, address, addressDetail } = registerDto;
        if (password !== passwordConfirm) {
            throw new common_1.BadRequestException('비밀번호와 비밀번호 확인이 일치하지 않습니다.');
        }
        const existingUser = await this.userRepository
            .createQueryBuilder('user')
            .select(['user.id', 'user.email'])
            .where('user.email = :email', { email })
            .getOne();
        if (existingUser) {
            throw new common_1.BadRequestException('이미 사용 중인 이메일입니다.');
        }
        let tenant;
        if (tenantId) {
            const tenantIdString = String(tenantId).trim();
            const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tenantIdString);
            if (isUUID) {
                tenant = await this.tenantRepository
                    .createQueryBuilder('tenant')
                    .select([
                    'tenant.id',
                    'tenant.name',
                    'tenant.phone',
                    'tenant.businessName',
                    'tenant.businessRegistrationNumber',
                    'tenant.logoUrl',
                    'tenant.address',
                    'tenant.addressDetail',
                    'tenant.isActive',
                    'tenant.createdAt',
                    'tenant.updatedAt',
                ])
                    .where('tenant.id = :id', { id: tenantIdString })
                    .andWhere('tenant.isActive = :isActive', { isActive: true })
                    .getOne();
                if (!tenant) {
                    throw new common_1.NotFoundException('계정을 찾을 수 없습니다. 계정 ID를 확인해주세요.');
                }
            }
            else {
                throw new common_1.BadRequestException('올바른 계정 ID 형식이 아닙니다.');
            }
        }
        else if (tenantName) {
            const tenantNameString = String(tenantName).trim();
            tenant = await this.tenantRepository
                .createQueryBuilder('tenant')
                .where('tenant.isActive = :isActive', { isActive: true })
                .andWhere('(tenant.name = :tenantName OR tenant.businessName = :tenantName)', { tenantName: tenantNameString })
                .getOne();
            if (!tenant) {
                tenant = this.tenantRepository.create({
                    name: tenantNameString,
                    businessName: businessName || tenantNameString,
                    phone: tenantPhone || phone,
                    address: address,
                    addressDetail: addressDetail,
                    isActive: true,
                });
                tenant = await this.tenantRepository.save(tenant);
            }
        }
        else {
            throw new common_1.BadRequestException('계정 ID 또는 계정명을 입력해주세요.');
        }
        const passwordHash = await bcrypt.hash(password, 10);
        const user = this.userRepository.create({
            email,
            name,
            phone,
            passwordHash,
            tenantId: tenant.id,
            role: user_entity_1.UserRole.TENANT_ADMIN,
            isActive: true,
        });
        await this.userRepository.save(user);
        return {
            message: '회원가입이 완료되었습니다.',
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            },
        };
    }
    async findEmail(findEmailDto) {
        const { name, phone } = findEmailDto;
        const users = await this.userRepository
            .createQueryBuilder('user')
            .select(['user.id', 'user.email', 'user.name', 'user.phone'])
            .where('user.name = :name', { name })
            .andWhere('user.phone = :phone', { phone })
            .andWhere('user.isActive = :isActive', { isActive: true })
            .getMany();
        if (users.length === 0) {
            throw new common_1.NotFoundException('일치하는 계정을 찾을 수 없습니다.');
        }
        const emails = users.map((user) => {
            const emailParts = user.email.split('@');
            const username = emailParts[0];
            const domain = emailParts[1];
            const maskedUsername = username.substring(0, 2) + '*'.repeat(username.length - 2);
            return {
                email: `${maskedUsername}@${domain}`,
                fullEmail: user.email,
                userId: user.id,
            };
        });
        return {
            message: '일치하는 계정을 찾았습니다.',
            emails,
            requiresVerification: true,
        };
    }
    async verifyEmailForFind(name, phone, verificationCode) {
        const users = await this.userRepository
            .createQueryBuilder('user')
            .select(['user.id', 'user.email', 'user.name', 'user.phone'])
            .where('user.name = :name', { name })
            .andWhere('user.phone = :phone', { phone })
            .andWhere('user.isActive = :isActive', { isActive: true })
            .getMany();
        if (users.length === 0) {
            throw new common_1.NotFoundException('일치하는 계정을 찾을 수 없습니다.');
        }
        if (verificationCode) {
        }
        const emails = users.map((user) => ({
            email: user.email,
            userId: user.id,
        }));
        return {
            message: '본인인증이 완료되었습니다.',
            emails,
            verified: true,
        };
    }
    async resetPassword(resetPasswordDto) {
        const { email, name, phone, newPassword, newPasswordConfirm, verificationCode } = resetPasswordDto;
        if (newPassword !== newPasswordConfirm) {
            throw new common_1.BadRequestException('비밀번호와 비밀번호 확인이 일치하지 않습니다.');
        }
        const user = await this.userRepository
            .createQueryBuilder('user')
            .select([
            'user.id',
            'user.email',
            'user.name',
            'user.phone',
            'user.passwordHash',
            'user.isActive',
        ])
            .where('user.email = :email', { email })
            .andWhere('user.name = :name', { name })
            .andWhere('user.phone = :phone', { phone })
            .andWhere('user.isActive = :isActive', { isActive: true })
            .getOne();
        if (!user) {
            throw new common_1.NotFoundException('일치하는 계정을 찾을 수 없습니다.');
        }
        if (verificationCode) {
        }
        else {
        }
        const passwordHash = await bcrypt.hash(newPassword, 10);
        user.passwordHash = passwordHash;
        await this.userRepository.save(user);
        return {
            message: '비밀번호가 변경되었습니다.',
        };
    }
    async verifyForPasswordReset(email, name, phone, verificationCode) {
        const user = await this.userRepository.findOne({
            where: { email, name, phone, isActive: true },
        });
        if (!user) {
            throw new common_1.NotFoundException('일치하는 계정을 찾을 수 없습니다.');
        }
        if (verificationCode) {
        }
        return {
            message: '본인인증이 완료되었습니다.',
            verified: true,
        };
    }
    async verifyPasswordReset(email, name, phone, verificationCode) {
        return this.verifyForPasswordReset(email, name, phone, verificationCode);
    }
    async getAllAdmins() {
        const admins = await this.userRepository
            .createQueryBuilder('user')
            .select([
            'user.id',
            'user.email',
            'user.name',
            'user.phone',
            'user.role',
            'user.isActive',
            'user.tenantId',
            'user.lastLoginAt',
            'user.createdAt',
            'user.updatedAt',
        ])
            .where('(user.role = :tenantAdminRole OR user.role = :superAdminRole)', {
            tenantAdminRole: user_entity_1.UserRole.TENANT_ADMIN,
            superAdminRole: user_entity_1.UserRole.SUPER_ADMIN,
        })
            .andWhere('user.isActive = :isActive', { isActive: true })
            .orderBy('user.createdAt', 'ASC')
            .getMany();
        const adminsWithTenant = await Promise.all(admins.map(async (admin) => {
            let tenant = null;
            if (admin.tenantId) {
                tenant = await this.tenantRepository
                    .createQueryBuilder('tenant')
                    .select([
                    'tenant.id',
                    'tenant.name',
                    'tenant.businessName',
                    'tenant.address',
                    'tenant.addressDetail',
                ])
                    .where('tenant.id = :id', { id: admin.tenantId })
                    .getOne();
            }
            return {
                id: admin.id,
                email: admin.email,
                name: admin.name,
                phone: admin.phone,
                role: admin.role,
                isActive: admin.isActive,
                tenantId: admin.tenantId,
                tenantName: tenant ? (tenant.businessName || tenant.name) : null,
                tenantAddress: tenant ? (tenant.address || null) : null,
                tenantAddressDetail: tenant ? (tenant.addressDetail || null) : null,
                createdAt: admin.createdAt,
                updatedAt: admin.updatedAt,
            };
        }));
        return {
            admins: adminsWithTenant,
        };
    }
    async updateProfile(userId, updateProfileDto) {
        const user = await this.userRepository
            .createQueryBuilder('user')
            .select([
            'user.id',
            'user.email',
            'user.name',
            'user.phone',
            'user.tenantId',
        ])
            .where('user.id = :userId', { userId })
            .getOne();
        if (!user) {
            throw new common_1.NotFoundException('사용자를 찾을 수 없습니다.');
        }
        if (updateProfileDto.email && updateProfileDto.email !== user.email) {
            const existingUser = await this.userRepository
                .createQueryBuilder('user')
                .select(['user.id', 'user.email'])
                .where('user.email = :email', { email: updateProfileDto.email })
                .getOne();
            if (existingUser) {
                throw new common_1.BadRequestException('이미 사용 중인 이메일입니다.');
            }
        }
        if (updateProfileDto.name) {
            user.name = updateProfileDto.name;
        }
        if (updateProfileDto.email) {
            user.email = updateProfileDto.email;
        }
        if (updateProfileDto.phone) {
            user.phone = updateProfileDto.phone;
        }
        await this.userRepository.save(user);
        return {
            message: '프로필이 업데이트되었습니다.',
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                phone: user.phone,
            },
        };
    }
    async changePassword(userId, changePasswordDto) {
        const { currentPassword, newPassword, newPasswordConfirm } = changePasswordDto;
        if (newPassword !== newPasswordConfirm) {
            throw new common_1.BadRequestException('새 비밀번호와 비밀번호 확인이 일치하지 않습니다.');
        }
        const user = await this.userRepository
            .createQueryBuilder('user')
            .select([
            'user.id',
            'user.email',
            'user.name',
            'user.passwordHash',
            'user.tenantId',
        ])
            .where('user.id = :userId', { userId })
            .getOne();
        if (!user) {
            throw new common_1.NotFoundException('사용자를 찾을 수 없습니다.');
        }
        const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!isPasswordValid) {
            throw new common_1.BadRequestException('현재 비밀번호가 올바르지 않습니다.');
        }
        const passwordHash = await bcrypt.hash(newPassword, 10);
        user.passwordHash = passwordHash;
        await this.userRepository.save(user);
        return {
            message: '비밀번호가 변경되었습니다.',
        };
    }
    async updateTenant(tenantId, updateTenantDto) {
        const tenant = await this.tenantRepository
            .createQueryBuilder('tenant')
            .select([
            'tenant.id',
            'tenant.name',
            'tenant.phone',
            'tenant.businessName',
            'tenant.businessRegistrationNumber',
            'tenant.logoUrl',
            'tenant.address',
            'tenant.addressDetail',
            'tenant.isActive',
            'tenant.createdAt',
            'tenant.updatedAt',
        ])
            .where('tenant.id = :id', { id: tenantId })
            .getOne();
        if (!tenant) {
            throw new common_1.NotFoundException('소속을 찾을 수 없습니다.');
        }
        if (updateTenantDto.name) {
            tenant.name = updateTenantDto.name;
        }
        if (updateTenantDto.businessName) {
            tenant.businessName = updateTenantDto.businessName;
        }
        if (updateTenantDto.phone) {
            tenant.phone = updateTenantDto.phone;
        }
        if (updateTenantDto.address !== undefined) {
            tenant.address = updateTenantDto.address;
        }
        if (updateTenantDto.addressDetail !== undefined) {
            tenant.addressDetail = updateTenantDto.addressDetail;
        }
        await this.tenantRepository.save(tenant);
        return {
            message: '소속 정보가 업데이트되었습니다.',
            tenant: {
                id: tenant.id,
                name: tenant.name,
                businessName: tenant.businessName,
                phone: tenant.phone,
                address: tenant.address,
                addressDetail: tenant.addressDetail,
            },
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(tenant_entity_1.Tenant)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map