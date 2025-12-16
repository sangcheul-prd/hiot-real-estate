import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { User } from '../../../database/entities/user.entity';
import { Tenant } from '../../../database/entities/tenant.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Tenant)
    private tenantRepository: Repository<Tenant>,
    private configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    // user 조회 (tenant는 별도 조회)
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
      throw new UnauthorizedException();
    }

    // tenant 별도 조회 (email 필드 제외)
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
      
      // user 객체에 tenant 추가
      (user as any).tenant = tenant;
    }

    return user;
  }
}
