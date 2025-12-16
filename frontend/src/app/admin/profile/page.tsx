'use client';

import { useEffect, useState } from 'react';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import Button from '@/components/ui/Button';
import { CopyIcon } from '@/components/icons/Icons';

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // 프로필 정보
  const [profile, setProfile] = useState({
    name: '',
    phone: '',
    email: '',
  });

  // 소속 정보
  const [tenant, setTenant] = useState({
    name: '',
    businessName: '',
    phone: '',
    address: '',
    addressDetail: '',
  });

  // 비밀번호 변경
  const [password, setPassword] = useState({
    currentPassword: '',
    newPassword: '',
    newPasswordConfirm: '',
  });

  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');
  const [copied, setCopied] = useState(false);

  const handleCopyTenantId = async () => {
    const tenantId = user?.tenantId || user?.tenant?.id || '';
    if (tenantId) {
      try {
        await navigator.clipboard.writeText(tenantId);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('복사 실패:', err);
        // Fallback: 텍스트 영역을 사용한 복사
        const textArea = document.createElement('textarea');
        textArea.value = tenantId;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        try {
          document.execCommand('copy');
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch (err) {
          console.error('복사 실패:', err);
        }
        document.body.removeChild(textArea);
      }
    }
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        // 최신 사용자 정보 가져오기
        const { data } = await authApi.me();
        const userData = data.user || data;
        
        if (userData) {
          setProfile({
            name: userData.name || '',
            phone: userData.phone || '',
            email: userData.email || '',
          });
          
          if (userData.tenant) {
            setTenant({
              name: userData.tenant.name || '',
              businessName: userData.tenant.businessName || '',
              phone: userData.tenant.phone || '',
              address: userData.tenant.address || '',
              addressDetail: userData.tenant.addressDetail || '',
            });
          }
          
          // 사용자 정보 업데이트
          setUser(userData);
        }
      } catch (err) {
        console.error('프로필 정보 로드 실패:', err);
        // 실패 시 기존 user 정보 사용
        if (user) {
          setProfile({
            name: user.name || '',
            phone: user.phone || '',
            email: user.email || '',
          });
          
          if (user.tenant) {
            setTenant({
              name: user.tenant.name || '',
              businessName: user.tenant.businessName || '',
              phone: user.tenant.phone || '',
              address: user.tenant.address || '',
              addressDetail: user.tenant.addressDetail || '',
            });
          }
        }
      }
    };

    loadProfile();
  }, [setUser]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const [profileResult, tenantResult] = await Promise.all([
        authApi.updateProfile({
          name: profile.name,
          phone: profile.phone,
        }),
        authApi.updateTenant({
          name: tenant.name,
          businessName: tenant.businessName,
          phone: tenant.phone,
          address: tenant.address,
          addressDetail: tenant.addressDetail,
        }),
      ]);

      // 사용자 정보 업데이트 - 최신 정보 가져오기
      try {
        const { data: meData } = await authApi.me();
        const userData = meData.user || meData;
        setUser(userData);
      } catch (err) {
        // me API 실패 시 기존 데이터로 업데이트
        if (profileResult.data.user) {
          const updatedUser = {
            ...user!,
            ...profileResult.data.user,
            tenant: tenantResult.data.tenant ? {
              ...user?.tenant,
              ...tenantResult.data.tenant,
            } : user?.tenant,
          };
          setUser(updatedUser);
        }
      }

      setSuccess('프로필 및 소속 정보가 성공적으로 업데이트되었습니다.');
    } catch (err: any) {
      setError(err.response?.data?.message || '정보 업데이트에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password.newPassword !== password.newPasswordConfirm) {
      setError('새 비밀번호와 확인 비밀번호가 일치하지 않습니다.');
      return;
    }

    if (password.newPassword.length < 6) {
      setError('비밀번호는 최소 6자 이상이어야 합니다.');
      return;
    }

    setLoading(true);

    try {
      await authApi.changePassword({
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
        newPasswordConfirm: password.newPasswordConfirm,
      });

      setSuccess('비밀번호가 성공적으로 변경되었습니다.');
      setPassword({
        currentPassword: '',
        newPassword: '',
        newPasswordConfirm: '',
      });
    } catch (err: any) {
      setError(err.response?.data?.message || '비밀번호 변경에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">내 계정 설정</h1>
        <p className="text-gray-600 mt-2">계정 정보 및 비밀번호를 관리할 수 있습니다.</p>
      </header>

      {/* 탭 메뉴 */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('profile')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'profile'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            프로필 정보
          </button>
          <button
            onClick={() => setActiveTab('password')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'password'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            비밀번호 변경
          </button>
        </nav>
      </div>

      {/* 에러/성공 메시지 */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-800">{success}</p>
        </div>
      )}

      {/* 프로필 정보 수정 */}
      {activeTab === 'profile' && (
        <section className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">프로필 정보</h2>
          
          {/* 소속 정보 섹션 */}
          <div className="mb-8 pb-8 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">소속 정보</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  소속 ID
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={user?.tenantId || user?.tenant?.id || ''}
                    disabled
                    className="w-full px-4 py-2 pr-12 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                  />
                  <button
                    type="button"
                    onClick={handleCopyTenantId}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-500 hover:text-blue-600 transition-colors"
                    title="복사"
                  >
                    {copied ? (
                      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <CopyIcon className="w-5 h-5" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">소속 ID는 변경할 수 없습니다.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  소속명
                </label>
                <input
                  type="text"
                  value={tenant.name}
                  onChange={(e) => setTenant({ ...tenant, name: e.target.value })}
                  maxLength={100}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  사업자명
                </label>
                <input
                  type="text"
                  value={tenant.businessName}
                  onChange={(e) => setTenant({ ...tenant, businessName: e.target.value })}
                  maxLength={200}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  소속 연락처
                </label>
                <input
                  type="tel"
                  value={tenant.phone}
                  onChange={(e) => setTenant({ ...tenant, phone: e.target.value })}
                  maxLength={20}
                  placeholder="02-1234-5678"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  부동산 주소
                </label>
                <input
                  type="text"
                  value={tenant.address}
                  onChange={(e) => setTenant({ ...tenant, address: e.target.value })}
                  maxLength={500}
                  placeholder="서울시 강남구 테헤란로 123"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  상세 주소
                </label>
                <input
                  type="text"
                  value={tenant.addressDetail}
                  onChange={(e) => setTenant({ ...tenant, addressDetail: e.target.value })}
                  maxLength={200}
                  placeholder="123호"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
            </div>
          </div>

          {/* 개인 정보 수정 섹션 */}
          <h3 className="text-lg font-semibold text-gray-900 mb-4">개인 정보</h3>
          <form onSubmit={handleProfileUpdate} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                이메일
              </label>
              <input
                type="email"
                value={profile.email}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">이메일은 변경할 수 없습니다.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                이름 *
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                required
                minLength={2}
                maxLength={100}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                전화번호
              </label>
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                maxLength={20}
                placeholder="010-1234-5678"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={loading} size="md">
                {loading ? '저장 중...' : '저장'}
              </Button>
            </div>
          </form>
        </section>
      )}

      {/* 비밀번호 변경 */}
      {activeTab === 'password' && (
        <section className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">비밀번호 변경</h2>
          <form onSubmit={handlePasswordChange} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                현재 비밀번호 *
              </label>
              <input
                type="password"
                value={password.currentPassword}
                onChange={(e) => setPassword({ ...password, currentPassword: e.target.value })}
                required
                minLength={6}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                새 비밀번호 *
              </label>
              <input
                type="password"
                value={password.newPassword}
                onChange={(e) => setPassword({ ...password, newPassword: e.target.value })}
                required
                minLength={6}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
              <p className="text-xs text-gray-500 mt-1">최소 6자 이상 입력해주세요.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                새 비밀번호 확인 *
              </label>
              <input
                type="password"
                value={password.newPasswordConfirm}
                onChange={(e) => setPassword({ ...password, newPasswordConfirm: e.target.value })}
                required
                minLength={6}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={loading} size="md">
                {loading ? '변경 중...' : '비밀번호 변경'}
              </Button>
            </div>
          </form>
        </section>
      )}
    </main>
  );
}

