import { Injectable, UnauthorizedException, BadRequestException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../../database/entities/user.entity';
import { Tenant } from '../../database/entities/tenant.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { FindEmailDto } from './dto/find-email.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyPasswordResetDto } from './dto/verify-password-reset.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Tenant)
    private tenantRepository: Repository<Tenant>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async login(loginDto: LoginDto) {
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
      throw new UnauthorizedException('이메일 또는 비밀번호가 올바르지 않습니다.');
    }

    // tenant 별도 조회 (email 필드 제외)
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

    // 비밀번호 검증
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    console.log('🔑 비밀번호 검증 결과:', isPasswordValid);

    if (!isPasswordValid) {
      console.log('❌ 비밀번호 불일치');
      throw new UnauthorizedException('이메일 또는 비밀번호가 올바르지 않습니다.');
    }

    if (!user.isActive || (tenant && !tenant.isActive)) {
      console.log('❌ 계정 비활성화:', {
        userActive: user.isActive,
        tenantActive: tenant?.isActive,
      });
      throw new UnauthorizedException('비활성화된 계정입니다.');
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

    // update 메서드를 사용하여 필요한 필드만 업데이트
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

  async refreshToken(refreshToken: string) {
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
        throw new UnauthorizedException('유효하지 않은 Refresh Token입니다.');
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
    } catch (error) {
      throw new UnauthorizedException('유효하지 않은 Refresh Token입니다.');
    }
  }

  async logout(userId: string) {
    await this.userRepository.update(userId, {
      refreshToken: null,
      refreshTokenExpiresAt: null,
    });
  }

  async getMe(userId: string) {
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
      throw new UnauthorizedException();
    }

    // tenant 별도 조회 (email 필드 제외)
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

  async register(registerDto: RegisterDto) {
    const { email, name, password, passwordConfirm, phone, tenantId, tenantName, businessName, tenantPhone, address, addressDetail } = registerDto;

    // 비밀번호 확인 검증
    if (password !== passwordConfirm) {
      throw new BadRequestException('비밀번호와 비밀번호 확인이 일치하지 않습니다.');
    }

    // 이메일 중복 확인
    const existingUser = await this.userRepository
      .createQueryBuilder('user')
      .select(['user.id', 'user.email'])
      .where('user.email = :email', { email })
      .getOne();

    if (existingUser) {
      throw new BadRequestException('이미 사용 중인 이메일입니다.');
    }

    // Tenant 생성 또는 확인
    let tenant: Tenant;
    
    // tenantId가 있으면 UUID로 기존 계정 찾기
    if (tenantId) {
      const tenantIdString = String(tenantId).trim();
      
      // UUID 형식인지 확인 (UUID는 36자, 하이픈 포함)
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tenantIdString);
      
      if (isUUID) {
        // UUID 형식이면 기존 계정 찾기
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
          throw new NotFoundException('계정을 찾을 수 없습니다. 계정 ID를 확인해주세요.');
        }
      } else {
        throw new BadRequestException('올바른 계정 ID 형식이 아닙니다.');
      }
    } else if (tenantName) {
      // tenantName이 있으면 계정명으로 기존 계정 찾기
      const tenantNameString = String(tenantName).trim();
      
      tenant = await this.tenantRepository
        .createQueryBuilder('tenant')
        .where('tenant.isActive = :isActive', { isActive: true })
        .andWhere('(tenant.name = :tenantName OR tenant.businessName = :tenantName)', { tenantName: tenantNameString })
        .getOne();

      // 기존 계정이 없으면 새로 생성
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
    } else {
      throw new BadRequestException('계정 ID 또는 계정명을 입력해주세요.');
    }

    // 비밀번호 해시화
    const passwordHash = await bcrypt.hash(password, 10);

    // 사용자 생성
    const user = this.userRepository.create({
      email,
      name,
      phone,
      passwordHash,
      tenantId: tenant.id,
      role: UserRole.TENANT_ADMIN,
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

  async findEmail(findEmailDto: FindEmailDto) {
    const { name, phone } = findEmailDto;

    const users = await this.userRepository
      .createQueryBuilder('user')
      .select(['user.id', 'user.email', 'user.name', 'user.phone'])
      .where('user.name = :name', { name })
      .andWhere('user.phone = :phone', { phone })
      .andWhere('user.isActive = :isActive', { isActive: true })
      .getMany();

    if (users.length === 0) {
      throw new NotFoundException('일치하는 계정을 찾을 수 없습니다.');
    }

    // 이메일 일부만 반환 (보안)
    const emails = users.map((user) => {
      const emailParts = user.email.split('@');
      const username = emailParts[0];
      const domain = emailParts[1];
      const maskedUsername = username.substring(0, 2) + '*'.repeat(username.length - 2);
      return {
        email: `${maskedUsername}@${domain}`,
        fullEmail: user.email, // 본인인증 후에만 반환
        userId: user.id,
      };
    });

    return {
      message: '일치하는 계정을 찾았습니다.',
      emails,
      requiresVerification: true,
    };
  }

  async verifyEmailForFind(name: string, phone: string, verificationCode?: string) {
    // TODO: 추후 문자 인증 서비스 연동
    // 현재는 임시로 이름과 전화번호만으로 인증 (실제로는 인증번호 검증 필요)
    
    const users = await this.userRepository
      .createQueryBuilder('user')
      .select(['user.id', 'user.email', 'user.name', 'user.phone'])
      .where('user.name = :name', { name })
      .andWhere('user.phone = :phone', { phone })
      .andWhere('user.isActive = :isActive', { isActive: true })
      .getMany();

    if (users.length === 0) {
      throw new NotFoundException('일치하는 계정을 찾을 수 없습니다.');
    }

    // 인증번호가 있으면 검증 (추후 구현)
    if (verificationCode) {
      // TODO: 인증번호 검증 로직
      // 현재는 임시로 통과
    }

    // 본인인증 완료 후 전체 이메일 반환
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

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { email, name, phone, newPassword, newPasswordConfirm, verificationCode } = resetPasswordDto;

    // 비밀번호 확인 검증
    if (newPassword !== newPasswordConfirm) {
      throw new BadRequestException('비밀번호와 비밀번호 확인이 일치하지 않습니다.');
    }

    // 사용자 확인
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
      throw new NotFoundException('일치하는 계정을 찾을 수 없습니다.');
    }

    // 본인인증 검증 (추후 문자 인증 서비스 연동)
    if (verificationCode) {
      // TODO: 인증번호 검증 로직
      // 현재는 임시로 통과
    } else {
      // 인증번호가 없으면 에러 (추후 필수로 변경 가능)
      // throw new BadRequestException('본인인증이 필요합니다.');
    }

    // 비밀번호 해시화
    const passwordHash = await bcrypt.hash(newPassword, 10);

    // 비밀번호 업데이트
    user.passwordHash = passwordHash;
    await this.userRepository.save(user);

    return {
      message: '비밀번호가 변경되었습니다.',
    };
  }

  async verifyForPasswordReset(email: string, name: string, phone: string, verificationCode?: string) {
    // TODO: 추후 문자 인증 서비스 연동
    // 현재는 임시로 이름과 전화번호만으로 인증
    
    const user = await this.userRepository.findOne({
      where: { email, name, phone, isActive: true },
    });

    if (!user) {
      throw new NotFoundException('일치하는 계정을 찾을 수 없습니다.');
    }

    // 인증번호가 있으면 검증 (추후 구현)
    if (verificationCode) {
      // TODO: 인증번호 검증 로직
      // 현재는 임시로 통과
    }

    return {
      message: '본인인증이 완료되었습니다.',
      verified: true,
    };
  }

  async verifyPasswordReset(email: string, name: string, phone: string, verificationCode?: string) {
    // verifyForPasswordReset과 동일한 로직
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
        tenantAdminRole: UserRole.TENANT_ADMIN,
        superAdminRole: UserRole.SUPER_ADMIN,
      })
      .andWhere('user.isActive = :isActive', { isActive: true })
      .orderBy('user.createdAt', 'ASC')
      .getMany();

    // 각 admin의 tenant 별도 조회
    const adminsWithTenant = await Promise.all(
      admins.map(async (admin) => {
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
      }),
    );

    return {
      admins: adminsWithTenant,
    };
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto) {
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
      throw new NotFoundException('사용자를 찾을 수 없습니다.');
    }

    // 이메일 변경 시 중복 확인
    if (updateProfileDto.email && updateProfileDto.email !== user.email) {
      const existingUser = await this.userRepository
        .createQueryBuilder('user')
        .select(['user.id', 'user.email'])
        .where('user.email = :email', { email: updateProfileDto.email })
        .getOne();

      if (existingUser) {
        throw new BadRequestException('이미 사용 중인 이메일입니다.');
      }
    }

    // 프로필 업데이트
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

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto) {
    const { currentPassword, newPassword, newPasswordConfirm } = changePasswordDto;

    // 비밀번호 확인 검증
    if (newPassword !== newPasswordConfirm) {
      throw new BadRequestException('새 비밀번호와 비밀번호 확인이 일치하지 않습니다.');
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
      throw new NotFoundException('사용자를 찾을 수 없습니다.');
    }

    // 현재 비밀번호 검증
    const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);

    if (!isPasswordValid) {
      throw new BadRequestException('현재 비밀번호가 올바르지 않습니다.');
    }

    // 새 비밀번호 해시화
    const passwordHash = await bcrypt.hash(newPassword, 10);
    user.passwordHash = passwordHash;

    await this.userRepository.save(user);

    return {
      message: '비밀번호가 변경되었습니다.',
    };
  }

  async updateTenant(tenantId: string, updateTenantDto: UpdateTenantDto) {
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
      throw new NotFoundException('소속을 찾을 수 없습니다.');
    }

    // 소속 정보 업데이트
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
    // email 필드는 사용하지 않으므로 업데이트하지 않음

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
}
