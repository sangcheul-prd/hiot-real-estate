'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { authApi } from '@/lib/api';
import { DashboardIcon, HomeIcon, DisplayIcon, LogoutIcon, UsersIcon, ProfileIcon } from '@/components/icons/Icons';
import IconButton from '@/components/ui/IconButton';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, user, logout, initializeAuth, isInitialized, setInitialized, setAuth, setUser } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // 인증 상태 초기화
  useEffect(() => {
    const initAuth = async () => {
      if (isInitialized) {
        setLoading(false);
        return;
      }

      try {
        // localStorage에서 토큰 확인
        const token = localStorage.getItem('accessToken');
        
        if (token) {
          // 토큰이 있으면 사용자 정보 가져오기
          try {
            const { data } = await authApi.me();
            // 백엔드 응답 구조에 맞게 수정 (data가 직접 user 객체이거나 data.user일 수 있음)
            const userData = data.user || data;
            // tenant 정보도 함께 저장
            setAuth(userData, token, localStorage.getItem('refreshToken') || '');
          } catch (error: any) {
            // 토큰이 만료되었거나 유효하지 않으면 로그아웃
            if (error.response?.status === 401) {
              logout();
              router.push('/login');
            } else {
              // 다른 에러는 토큰만 설정하고 나중에 다시 시도
              initializeAuth();
            }
          }
        } else {
          // 토큰이 없으면 로그인 페이지로
          router.push('/login');
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        router.push('/login');
      } finally {
        setInitialized(true);
        setLoading(false);
      }
    };

    initAuth();
  }, [isInitialized, router, initializeAuth, setAuth, setInitialized, logout]);

  // 인증되지 않았고 초기화가 완료되었으면 로그인 페이지로
  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.push('/login');
    }
  }, [isInitialized, isAuthenticated, router]);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      logout();
      router.push('/login');
    }
  };

  // navItems를 useMemo로 감싸서 user가 변경될 때마다 재계산
  const navItems = useMemo(() => {
    const baseItems = [
      { href: '/admin', label: '대시보드', icon: 'dashboard' },
      { href: '/admin/listings', label: '정보 관리', icon: 'home' },
      { href: '/admin/display', label: '디스플레이 설정', icon: 'display' },
    ];
    
    // 최고관리자만 관리자 관리 메뉴 표시
    // 디버깅: user와 role 확인
    if (user) {
      console.log('User role:', user.role, 'Is SUPER_ADMIN:', user.role === 'SUPER_ADMIN');
    }
    
    if (user?.role === 'SUPER_ADMIN') {
      baseItems.push({ href: '/admin/admins', label: '관리자 관리', icon: 'users' });
    }
    
    // 모든 사용자에게 내 계정 메뉴 추가
    baseItems.push({ href: '/admin/profile', label: '내 계정', icon: 'profile' });
    
    return baseItems;
  }, [user?.role]);

  if (loading || !isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl text-gray-600">로딩 중...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'dashboard':
        return <DashboardIcon size="md" />;
      case 'home':
        return <HomeIcon size="md" />;
      case 'display':
        return <DisplayIcon size="md" />;
      case 'users':
        return <UsersIcon size="md" />;
      case 'profile':
        return <ProfileIcon size="md" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Menu Button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-40
        w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 border-b">
          <h1 className="text-2xl font-bold text-gray-900">
            부동산 관리
          </h1>
          <p className="text-sm text-gray-600 mt-2">
            {user?.name || '관리자'}
          </p>
        </div>

        <nav className="p-4">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-lg transition
                      ${
                        isActive
                          ? 'bg-blue-50 text-blue-600 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                      }
                    `}
                  >
                    <div className="flex-shrink-0">
                      {getIcon(item.icon)}
                    </div>
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-auto w-full lg:w-auto">
        {/* Header with Logout */}
        <header className="sticky top-0 z-10 bg-white border-b shadow-sm">
          <div className="flex items-center justify-between px-4 lg:px-8 py-4">
            <h2 className="text-xl font-semibold text-gray-900">
              {pathname === '/admin' && '대시보드'}
              {pathname === '/admin/listings' && '정보 관리'}
              {pathname === '/admin/display' && '디스플레이 설정'}
              {pathname === '/admin/admins' && '관리자 관리'}
              {pathname === '/admin/profile' && '내 계정'}
            </h2>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition font-medium"
            >
              <LogoutIcon size="md" />
              <span>로그아웃</span>
            </button>
          </div>
        </header>
        <div className="p-4 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
