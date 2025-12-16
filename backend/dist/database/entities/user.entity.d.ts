import { Tenant } from './tenant.entity';
export declare enum UserRole {
    SUPER_ADMIN = "SUPER_ADMIN",
    TENANT_ADMIN = "TENANT_ADMIN",
    VIEWER = "VIEWER"
}
export declare class User {
    id: string;
    tenantId: string;
    email: string;
    passwordHash: string;
    name: string;
    phone: string;
    role: UserRole;
    isActive: boolean;
    lastLoginAt: Date;
    refreshToken: string;
    refreshTokenExpiresAt: Date;
    createdAt: Date;
    updatedAt: Date;
    tenant: Tenant;
}
