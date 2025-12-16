import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { User, UserRole } from '../../database/entities/user.entity';
import { Tenant } from '../../database/entities/tenant.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { FindEmailDto } from './dto/find-email.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { ConfigService } from '@nestjs/config';
export declare class AuthService {
    private userRepository;
    private tenantRepository;
    private jwtService;
    private configService;
    constructor(userRepository: Repository<User>, tenantRepository: Repository<Tenant>, jwtService: JwtService, configService: ConfigService);
    login(loginDto: LoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
        expiresIn: number;
        user: {
            id: string;
            email: string;
            name: string;
            role: UserRole;
            tenantId: string;
        };
    }>;
    refreshToken(refreshToken: string): Promise<{
        accessToken: string;
        expiresIn: number;
    }>;
    logout(userId: string): Promise<void>;
    getMe(userId: string): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
            phone: string;
            role: UserRole;
            tenantId: string;
            tenant: {
                id: any;
                name: any;
                businessName: any;
                phone: any;
                address: any;
                addressDetail: any;
                logoUrl: any;
            };
        };
    }>;
    register(registerDto: RegisterDto): Promise<{
        message: string;
        user: {
            id: string;
            email: string;
            name: string;
        };
    }>;
    findEmail(findEmailDto: FindEmailDto): Promise<{
        message: string;
        emails: {
            email: string;
            fullEmail: string;
            userId: string;
        }[];
        requiresVerification: boolean;
    }>;
    verifyEmailForFind(name: string, phone: string, verificationCode?: string): Promise<{
        message: string;
        emails: {
            email: string;
            userId: string;
        }[];
        verified: boolean;
    }>;
    resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    verifyForPasswordReset(email: string, name: string, phone: string, verificationCode?: string): Promise<{
        message: string;
        verified: boolean;
    }>;
    verifyPasswordReset(email: string, name: string, phone: string, verificationCode?: string): Promise<{
        message: string;
        verified: boolean;
    }>;
    getAllAdmins(): Promise<{
        admins: {
            id: string;
            email: string;
            name: string;
            phone: string;
            role: UserRole;
            isActive: boolean;
            tenantId: string;
            tenantName: any;
            tenantAddress: any;
            tenantAddressDetail: any;
            createdAt: Date;
            updatedAt: Date;
        }[];
    }>;
    updateProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<{
        message: string;
        user: {
            id: string;
            email: string;
            name: string;
            phone: string;
        };
    }>;
    changePassword(userId: string, changePasswordDto: ChangePasswordDto): Promise<{
        message: string;
    }>;
    updateTenant(tenantId: string, updateTenantDto: UpdateTenantDto): Promise<{
        message: string;
        tenant: {
            id: string;
            name: string;
            businessName: string;
            phone: string;
            address: string;
            addressDetail: string;
        };
    }>;
}
