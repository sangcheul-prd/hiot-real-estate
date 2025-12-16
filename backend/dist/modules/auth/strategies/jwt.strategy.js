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
exports.JwtStrategy = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const passport_jwt_1 = require("passport-jwt");
const config_1 = require("@nestjs/config");
const user_entity_1 = require("../../../database/entities/user.entity");
const tenant_entity_1 = require("../../../database/entities/tenant.entity");
let JwtStrategy = class JwtStrategy extends (0, passport_1.PassportStrategy)(passport_jwt_1.Strategy) {
    constructor(userRepository, tenantRepository, configService) {
        super({
            jwtFromRequest: passport_jwt_1.ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: configService.get('JWT_SECRET'),
        });
        this.userRepository = userRepository;
        this.tenantRepository = tenantRepository;
        this.configService = configService;
    }
    async validate(payload) {
        const user = await this.userRepository
            .createQueryBuilder('user')
            .select([
            'user.id',
            'user.email',
            'user.name',
            'user.phone',
            'user.role',
            'user.tenantId',
            'user.isActive',
        ])
            .where('user.id = :id', { id: payload.sub })
            .getOne();
        if (!user || !user.isActive) {
            throw new common_1.UnauthorizedException();
        }
        if (user.tenantId) {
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
                .where('tenant.id = :id', { id: user.tenantId })
                .getOne();
            user.tenant = tenant;
        }
        return user;
    }
};
exports.JwtStrategy = JwtStrategy;
exports.JwtStrategy = JwtStrategy = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(tenant_entity_1.Tenant)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        config_1.ConfigService])
], JwtStrategy);
//# sourceMappingURL=jwt.strategy.js.map