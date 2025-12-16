import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { UserRole } from '../../../database/entities/user.entity';

@Injectable()
export class SuperAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('인증이 필요합니다.');
    }

    // 디버깅: user 객체 확인
    console.log('🔐 SuperAdminGuard - user:', {
      id: user.id,
      email: user.email,
      role: user.role,
      roleType: typeof user.role,
      roleValue: String(user.role),
      tenantId: user.tenantId,
      UserRoleEnum: UserRole,
      TENANT_ADMIN_Value: UserRole.TENANT_ADMIN,
    });

    // role이 없으면 거부
    if (!user.role) {
      console.log('❌ SuperAdminGuard - role 없음');
      throw new ForbiddenException('관리자 권한이 필요합니다.');
    }

    // 문자열로 변환하여 비교 (TypeORM enum이 문자열로 반환될 수 있음)
    const userRole = String(user.role).trim();
    
    // SUPER_ADMIN과 TENANT_ADMIN 모두 허용
    // 문자열 직접 비교 (가장 안전한 방법)
    const hasPermission = 
      userRole === 'SUPER_ADMIN' ||
      userRole === 'TENANT_ADMIN' ||
      user.role === UserRole.SUPER_ADMIN ||
      user.role === UserRole.TENANT_ADMIN;
    
    if (!hasPermission) {
      console.log('❌ SuperAdminGuard - 권한 없음:', {
        userRole: userRole,
        userRoleRaw: user.role,
        userRoleType: typeof user.role,
        checkSuperAdmin: userRole === 'SUPER_ADMIN',
        checkTenantAdmin: userRole === 'TENANT_ADMIN',
        checkSuperAdminEnum: user.role === UserRole.SUPER_ADMIN,
        checkTenantAdminEnum: user.role === UserRole.TENANT_ADMIN,
        hasPermission: hasPermission,
      });
      throw new ForbiddenException('관리자 권한이 필요합니다.');
    }
    
    console.log('✅ SuperAdminGuard - 권한 확인됨:', {
      userRole: userRole,
      hasPermission: hasPermission,
    });

    return true;
  }
}

