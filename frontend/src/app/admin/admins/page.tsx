'use client';

import { useEffect, useState } from 'react';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import AdminContentModal from '@/components/admin/AdminContentModal';
import Button from '@/components/ui/Button';

interface Admin {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: string;
  isActive: boolean;
  tenantId: string;
  tenantName: string;
  tenantAddress: string | null;
  tenantAddressDetail: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function AdminsPage() {
  const { user } = useAuthStore();
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [filteredAdmins, setFilteredAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [isContentModalOpen, setIsContentModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  useEffect(() => {
    fetchAdmins();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredAdmins(admins);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = admins.filter((admin) => {
        return (
          admin.name.toLowerCase().includes(query) ||
          admin.email.toLowerCase().includes(query) ||
          (admin.phone && admin.phone.includes(query)) ||
          (admin.tenantName && admin.tenantName.toLowerCase().includes(query)) ||
          (admin.tenantAddress && admin.tenantAddress.toLowerCase().includes(query))
        );
      });
      setFilteredAdmins(filtered);
    }
  }, [searchQuery, admins]);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await authApi.getAdmins();
      // API 응답이 { admins: [...] } 형식이므로 admins 배열 추출
      const adminsList = Array.isArray(data) ? data : (data?.admins || []);
      setAdmins(adminsList);
      setFilteredAdmins(adminsList);
    } catch (err: any) {
      console.error('Failed to fetch admins:', err);
      setError(err.response?.data?.message || '관리자 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const formatRole = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return '최고관리자';
      case 'TENANT_ADMIN':
        return '관리자';
      case 'VIEWER':
        return '조회자';
      default:
        return role;
    }
  };

  // 디스플레이 화면 접속 주소 생성
  const getDisplayUrl = (tenantId: string) => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/display/${tenantId}`;
    }
    return `/display/${tenantId}`;
  };

  // URL 복사 함수
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      alert('URL이 클립보드에 복사되었습니다.');
    }).catch(() => {
      alert('복사에 실패했습니다.');
    });
  };

  // 같은 소속의 관리자 중 가장 먼저 등록된 사람인지 확인
  const isFirstAdminInTenant = (admin: Admin) => {
    if (!admin.tenantId) return false;
    const sameTenantAdmins = admins.filter(a => a.tenantId === admin.tenantId);
    if (sameTenantAdmins.length === 0) return false;
    const firstAdmin = sameTenantAdmins.sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )[0];
    return firstAdmin.id === admin.id;
  };

  // 콘텐츠 관리 버튼을 표시할지 여부 결정
  const shouldShowContentButton = (admin: Admin) => {
    if (!isSuperAdmin) return false;
    // 최고관리자는 항상 표시
    if (admin.role === 'SUPER_ADMIN') return true;
    // 같은 소속의 관리자 권한이 있고 가장 먼저 등록된 사람에게만 표시
    return admin.role === 'TENANT_ADMIN' && isFirstAdminInTenant(admin);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-xl text-gray-600">로딩 중...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">{error}</p>
      </div>
    );
  }

  return (
    <main className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">관리자 관리</h1>
        <p className="text-gray-600 mt-2">전체 관리자 목록 및 정보</p>
      </header>

      {/* 검색 기능 */}
      <section className="bg-white rounded-xl shadow-md p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="이름, 이메일, 전화번호, 소속, 주소로 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              초기화
            </button>
          )}
        </div>
      </section>

      <section className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>이름</TableHead>
                <TableHead>이메일</TableHead>
                <TableHead>전화번호</TableHead>
                <TableHead>권한</TableHead>
                <TableHead>소속</TableHead>
                <TableHead>주소</TableHead>
                <TableHead>디스플레이</TableHead>
                {isSuperAdmin && <TableHead>관리</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAdmins.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={isSuperAdmin ? 8 : 7} className="py-16 text-center">
                    <p className="text-gray-500">
                      {searchQuery ? '검색 결과가 없습니다.' : '등록된 관리자가 없습니다.'}
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredAdmins.map((admin) => (
                  <TableRow key={admin.id}>
                    <TableCell className="font-medium text-gray-900">
                      {admin.name}
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {admin.email}
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {admin.phone || '-'}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                          admin.role === 'SUPER_ADMIN'
                            ? 'bg-purple-100 text-purple-800'
                            : admin.role === 'TENANT_ADMIN'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {formatRole(admin.role)}
                      </span>
                    </TableCell>
                    <TableCell className="text-gray-600">
                      <div>
                        <div className="font-medium">{admin.tenantName || '-'}</div>
                        {admin.tenantId && (
                          <div className="text-xs text-gray-500 mt-1 font-mono">
                            ID: {admin.tenantId}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-600">
                      <div className="text-sm">
                        {admin.tenantAddress || '-'}
                        {admin.tenantAddressDetail && (
                          <div className="text-xs text-gray-500 mt-1">
                            {admin.tenantAddressDetail}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {admin.tenantId ? (
                        <div className="flex items-center gap-2">
                          <code className="text-xs font-mono text-blue-600 break-all">
                            {getDisplayUrl(admin.tenantId)}
                          </code>
                          <button
                            onClick={() => copyToClipboard(getDisplayUrl(admin.tenantId))}
                            className="text-blue-600 hover:text-blue-800 text-sm"
                            title="URL 복사"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                          </button>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">-</span>
                      )}
                    </TableCell>
                    {isSuperAdmin && (
                      <TableCell>
                        {shouldShowContentButton(admin) && (
                          <Button
                            onClick={() => {
                              setSelectedAdmin(admin);
                              setIsContentModalOpen(true);
                            }}
                            variant="primary"
                            size="sm"
                          >
                            콘텐츠 관리
                          </Button>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      <div className="text-sm text-gray-600">
        {searchQuery ? (
          <>
            검색 결과: {filteredAdmins.length}명 / 전체: {admins.length}명
          </>
        ) : (
          <>총 {admins.length}명의 관리자</>
        )}
      </div>

      {/* 콘텐츠 관리 모달 */}
      {selectedAdmin && (
        <AdminContentModal
          userId={selectedAdmin.id}
          userName={selectedAdmin.name}
          isOpen={isContentModalOpen}
          onClose={() => {
            setIsContentModalOpen(false);
            setSelectedAdmin(null);
          }}
          onSuccess={() => {
            // 필요시 목록 새로고침
          }}
        />
      )}
    </main>
  );
}

