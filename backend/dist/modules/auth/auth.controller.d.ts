import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { FindEmailDto } from './dto/find-email.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyPasswordResetDto } from './dto/verify-password-reset.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { User } from '../../database/entities/user.entity';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(loginDto: LoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
        expiresIn: number;
        user: {
            id: string;
            email: string;
            name: string;
            role: import("../../database/entities/user.entity").UserRole;
            tenantId: string;
        };
    }>;
    refresh(refreshTokenDto: RefreshTokenDto): Promise<{
        accessToken: string;
        expiresIn: number;
    }>;
    logout(user: User): Promise<{
        message: string;
    }>;
    getMe(user: User): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
            phone: string;
            role: import("../../database/entities/user.entity").UserRole;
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
    verifyEmail(verifyEmailDto: VerifyEmailDto): Promise<{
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
    verifyPasswordReset(verifyDto: VerifyPasswordResetDto): Promise<{
        message: string;
        verified: boolean;
    }>;
    getAdmins(): Promise<{
        admins: {
            id: string;
            email: string;
            name: string;
            phone: string;
            role: import("../../database/entities/user.entity").UserRole;
            isActive: boolean;
            tenantId: string;
            tenantName: any;
            tenantAddress: any;
            tenantAddressDetail: any;
            createdAt: Date;
            updatedAt: Date;
        }[];
    }>;
    updateProfile(user: User, updateProfileDto: UpdateProfileDto): Promise<{
        message: string;
        user: {
            id: string;
            email: string;
            name: string;
            phone: string;
        };
    }>;
    changePassword(user: User, changePasswordDto: ChangePasswordDto): Promise<{
        message: string;
    }>;
    updateTenant(user: User, updateTenantDto: UpdateTenantDto): Promise<{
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
