'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import Button from '@/components/ui/Button';

export default function ResetPasswordPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: '',
    name: '',
    phone: '',
    newPassword: '',
    newPasswordConfirm: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [verified, setVerified] = useState(false);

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
    if (name === 'phone') {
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

  const handleVerify = async () => {
    setError('');
    
    // 필수 정보 확인
    if (!formData.email || !formData.name || !formData.phone) {
      setError('이메일, 이름, 전화번호를 모두 입력해주세요.');
      return;
    }

    setVerifying(true);

    // TODO: 추후 본인인증 서비스 연동 시 아래 주석을 해제하고 사용
    // try {
    //   await authApi.verifyPasswordReset(formData.email, formData.name, formData.phone, verificationCode);
    //   setVerified(true);
    // } catch (err: any) {
    //   setError(err.response?.data?.error?.message || err.response?.data?.message || '본인인증에 실패했습니다.');
    // } finally {
    //   setVerifying(false);
    // }

    // 현재는 프론트엔드에서만 처리 (임시)
    setTimeout(() => {
      setVerified(true);
      setVerifying(false);
    }, 500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 본인인증 확인
    if (!verified) {
      setError('본인인증을 먼저 완료해주세요.');
      return;
    }

    // 비밀번호 확인
    if (formData.newPassword !== formData.newPasswordConfirm) {
      setError('비밀번호와 비밀번호 확인이 일치하지 않습니다.');
      return;
    }

    setLoading(true);

    try {
      await authApi.resetPassword(formData);
      alert('비밀번호가 변경되었습니다. 로그인해주세요.');
      router.push('/login');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.response?.data?.message || '비밀번호 재설정에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-md w-full mx-4">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              비밀번호 재설정
            </h1>
            <p className="text-gray-600">
              계정 정보를 입력하고 새 비밀번호를 설정하세요
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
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
                disabled={verified}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition disabled:bg-gray-100"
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
                disabled={verified}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition disabled:bg-gray-100"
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
                disabled={verified}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition disabled:bg-gray-100"
                placeholder="010-1234-5678"
              />
              <p className="text-xs text-gray-500 mt-1">
                숫자만 입력하면 자동으로 하이픈(-)이 추가됩니다.
              </p>
            </div>

            {!verified ? (
              <>
                <div>
                  <label htmlFor="verificationCode" className="block text-sm font-medium text-gray-700 mb-2">
                    인증번호 (선택)
                  </label>
                  <input
                    id="verificationCode"
                    type="text"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    placeholder="인증번호를 입력하세요 (추후 구현)"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    본인인증 서비스는 추후 문자 인증으로 진행됩니다. (현재는 프론트엔드에서만 처리)
                  </p>
                </div>

                <Button
                  type="button"
                  variant="primary"
                  fullWidth
                  size="md"
                  onClick={handleVerify}
                  disabled={verifying}
                >
                  {verifying ? '인증 중...' : '본인인증하기'}
                </Button>

                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm font-medium text-green-900">
                    ✓ 본인인증이 완료되었습니다.
                  </p>
                </div>

                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2">
                    새 비밀번호 *
                  </label>
                  <input
                    id="newPassword"
                    name="newPassword"
                    type="password"
                    value={formData.newPassword}
                    onChange={handleChange}
                    required
                    minLength={8}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    placeholder="영문, 숫자 포함 8자 이상"
                  />
                </div>

                <div>
                  <label htmlFor="newPasswordConfirm" className="block text-sm font-medium text-gray-700 mb-2">
                    새 비밀번호 확인 *
                  </label>
                  <input
                    id="newPasswordConfirm"
                    name="newPasswordConfirm"
                    type="password"
                    value={formData.newPasswordConfirm}
                    onChange={handleChange}
                    required
                    minLength={8}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    placeholder="새 비밀번호를 다시 입력하세요"
                  />
                </div>

                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  variant="primary"
                  fullWidth
                  size="md"
                >
                  {loading ? '변경 중...' : '비밀번호 변경'}
                </Button>
              </>
            )}
          </form>

          <div className="mt-6 text-center space-y-2">
            <Link href="/login" className="block text-sm text-blue-600 hover:text-blue-700 font-medium">
              로그인으로 돌아가기
            </Link>
            <Link href="/find-email" className="block text-sm text-gray-600 hover:text-gray-700">
              이메일 찾기
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

