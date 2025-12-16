'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import Button from '@/components/ui/Button';

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: '',
    name: '',
    password: '',
    passwordConfirm: '',
    phone: '',
    // 소속 정보
    tenantName: '',
    businessName: '',
    tenantPhone: '',
    address: '',
    addressDetail: '',
    // 기존 소속 가입 (선택사항)
    tenantId: '',
  });

  const [joinExisting, setJoinExisting] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const formatPhoneNumber = (value: string) => {
    // 숫자만 추출
    const numbers = value.replace(/[^\d]/g, '');
    
    // 길이에 따라 포맷팅
    if (numbers.length <= 3) {
      return numbers;
    } else if (numbers.length <= 7) {
      return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    } else if (numbers.length <= 11) {
      return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7)}`;
    } else {
      return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // 전화번호 필드인 경우 자동 포맷팅
    if (name === 'phone' || name === 'tenantPhone') {
      const formatted = formatPhoneNumber(value);
      setFormData({
        ...formData,
        [name]: formatted,
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // 비밀번호 확인
    if (formData.password !== formData.passwordConfirm) {
      setError('비밀번호와 비밀번호 확인이 일치하지 않습니다.');
      setLoading(false);
      return;
    }

    // 소속 정보 검증
    if (!joinExisting && !formData.tenantName) {
      setError('소속명을 입력해주세요.');
      setLoading(false);
      return;
    }

    try {
      // 기존 소속 가입인지 새 소속 생성인지에 따라 데이터 구성
      const registerData = joinExisting
        ? {
            email: formData.email,
            name: formData.name,
            password: formData.password,
            passwordConfirm: formData.passwordConfirm,
            phone: formData.phone,
            tenantId: formData.tenantId,
          }
        : {
            email: formData.email,
            name: formData.name,
            password: formData.password,
            passwordConfirm: formData.passwordConfirm,
            phone: formData.phone,
            tenantName: formData.tenantName,
            businessName: formData.businessName,
            tenantPhone: formData.tenantPhone,
            address: formData.address,
            addressDetail: formData.addressDetail,
          };

      await authApi.register(registerData);
      alert('회원가입이 완료되었습니다. 로그인해주세요.');
      router.push('/login');
    } catch (err: any) {
      const errorMessage = err.response?.data?.error?.message || err.response?.data?.message || '회원가입에 실패했습니다.';
      // 배열인 경우 줄바꿈으로 연결
      const formattedMessage = Array.isArray(errorMessage) 
        ? errorMessage.join('\n') 
        : errorMessage;
      setError(formattedMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <section className="max-w-md w-full mx-4">
        <article className="bg-white rounded-2xl shadow-xl p-8">
          <header className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              회원가입
            </h1>
            <p className="text-gray-600">
              부동산 디스플레이 관리 시스템
            </p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-4" aria-label="회원가입 폼">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                이메일 *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="user@example.com"
              />
            </div>

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                이름 *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="홍길동"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                전화번호 *
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                required
                maxLength={13}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="010-1234-5678"
              />
              <p className="text-xs text-gray-500 mt-1">
                숫자만 입력하면 자동으로 하이픈(-)이 추가됩니다. 본인인증은 추후 문자 인증 서비스로 진행됩니다.
              </p>
            </div>

            {/* 소속 정보 섹션 */}
            <div className="pt-4 border-t border-gray-200">
              <div className="flex items-center gap-4 mb-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="joinType"
                    checked={!joinExisting}
                    onChange={() => setJoinExisting(false)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-sm font-medium text-gray-700">새 소속 생성</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="joinType"
                    checked={joinExisting}
                    onChange={() => setJoinExisting(true)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-sm font-medium text-gray-700">기존 소속에 가입</span>
                </label>
              </div>

              {!joinExisting ? (
                // 새 소속 생성
                <div className="space-y-4">
                  <div>
                    <label htmlFor="tenantName" className="block text-sm font-medium text-gray-700 mb-2">
                      소속명 *
                    </label>
                    <input
                      id="tenantName"
                      name="tenantName"
                      type="text"
                      value={formData.tenantName}
                      onChange={handleChange}
                      required={!joinExisting}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="김부동산"
                    />
                  </div>

                  <div>
                    <label htmlFor="businessName" className="block text-sm font-medium text-gray-700 mb-2">
                      사업자명
                    </label>
                    <input
                      id="businessName"
                      name="businessName"
                      type="text"
                      value={formData.businessName}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="김부동산 강남점"
                    />
                  </div>

                  <div>
                    <label htmlFor="tenantPhone" className="block text-sm font-medium text-gray-700 mb-2">
                      소속 연락처
                    </label>
                    <input
                      id="tenantPhone"
                      name="tenantPhone"
                      type="tel"
                      value={formData.tenantPhone}
                      onChange={handleChange}
                      maxLength={13}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="02-1234-5678"
                    />
                  </div>

                  <div>
                    <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                      부동산 주소
                    </label>
                    <input
                      id="address"
                      name="address"
                      type="text"
                      value={formData.address}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="서울시 강남구 테헤란로 123"
                    />
                  </div>

                  <div>
                    <label htmlFor="addressDetail" className="block text-sm font-medium text-gray-700 mb-2">
                      상세 주소
                    </label>
                    <input
                      id="addressDetail"
                      name="addressDetail"
                      type="text"
                      value={formData.addressDetail}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="123호"
                    />
                  </div>
                </div>
              ) : (
                // 기존 소속에 가입
                <div>
                  <label htmlFor="tenantId" className="block text-sm font-medium text-gray-700 mb-2">
                    소속 ID *
                  </label>
                  <input
                    id="tenantId"
                    name="tenantId"
                    type="text"
                    value={formData.tenantId}
                    onChange={handleChange}
                    required={joinExisting}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    placeholder="소속 ID를 입력하세요 (예: 123e4567-e89b-12d3-a456-426614174000)"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    기존에 등록된 소속의 ID를 입력하세요. 소속 ID는 프로필 페이지에서 확인할 수 있습니다.
                  </p>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                비밀번호 *
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={8}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="영문, 숫자 포함 8자 이상"
              />
            </div>

            <div>
              <label htmlFor="passwordConfirm" className="block text-sm font-medium text-gray-700 mb-2">
                비밀번호 확인 *
              </label>
              <input
                id="passwordConfirm"
                name="passwordConfirm"
                type="password"
                value={formData.passwordConfirm}
                onChange={handleChange}
                required
                minLength={8}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="비밀번호를 다시 입력하세요"
              />
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg" role="alert">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              variant="primary"
              fullWidth
              size="lg"
            >
              {loading ? '가입 중...' : '회원가입'}
            </Button>
          </form>

          <nav className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              이미 계정이 있으신가요?{' '}
              <Link href="/login" className="text-blue-600 hover:text-blue-700 font-medium">
                로그인
              </Link>
            </p>
          </nav>
        </article>
      </section>
    </main>
  );
}

