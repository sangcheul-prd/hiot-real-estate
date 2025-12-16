'use client';

import { useState } from 'react';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import Button from '@/components/ui/Button';

export default function FindEmailPage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
  });

  const [result, setResult] = useState<any>(null);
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
    setResult(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);

    try {
      const { data } = await authApi.findEmail(formData.name, formData.phone);
      setResult(data);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.response?.data?.message || '이메일 찾기에 실패했습니다.');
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
              이메일 찾기
            </h1>
            <p className="text-gray-600">
              이름과 전화번호를 입력하세요
            </p>
          </div>

          {!result ? (
            <form onSubmit={handleSubmit} className="space-y-4">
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
                size="lg"
              >
                {loading ? '찾는 중...' : '이메일 찾기'}
              </Button>
            </form>
          ) : verified ? (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm font-medium text-green-900 mb-2">
                  본인인증이 완료되었습니다.
                </p>
                {result.emails && result.emails.length > 0 && (
                  <div className="space-y-2">
                    {result.emails.map((emailInfo: any, index: number) => (
                      <div key={index} className="p-3 bg-white rounded border border-green-100">
                        <p className="text-sm text-gray-700">
                          <span className="font-medium">이메일:</span> {emailInfo.email}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    setResult(null);
                    setVerified(false);
                    setVerificationCode('');
                    setFormData({ name: '', phone: '' });
                  }}
                >
                  다시 찾기
                </Button>
                <Link href="/login" className="flex-1">
                  <Button variant="primary" size="md" fullWidth>
                    로그인하기
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm font-medium text-blue-900 mb-2">
                  일치하는 계정을 찾았습니다.
                </p>
                {result.emails && result.emails.length > 0 && (
                  <div className="space-y-2">
                    {result.emails.map((emailInfo: any, index: number) => (
                      <div key={index} className="p-3 bg-white rounded border border-blue-100">
                        <p className="text-sm text-gray-700">
                          <span className="font-medium">이메일:</span> {emailInfo.email}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-xs text-blue-700 mt-2">
                  * 본인인증 완료 후 전체 이메일을 확인할 수 있습니다.
                </p>
              </div>

              {!verified && (
                <div className="space-y-3">
                  <div>
                    <label htmlFor="verificationCode" className="block text-sm font-medium text-gray-700 mb-2">
                      인증번호 (선택)
                    </label>
                    <input
                      id="verificationCode"
                      type="text"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      placeholder="인증번호를 입력하세요 (추후 구현)"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      본인인증 서비스는 추후 문자 인증으로 진행됩니다. (현재는 프론트엔드에서만 처리)
                    </p>
                  </div>

                  <Button
                    variant="primary"
                    fullWidth
                    size="md"
                    onClick={async () => {
                      setVerifying(true);
                      
                      // TODO: 추후 본인인증 서비스 연동 시 아래 주석을 해제하고 사용
                      // try {
                      //   const { data } = await authApi.verifyEmail(formData.name, formData.phone, verificationCode);
                      //   setResult(data);
                      //   setVerified(true);
                      // } catch (err: any) {
                      //   setError(err.response?.data?.error?.message || err.response?.data?.message || '본인인증에 실패했습니다.');
                      // } finally {
                      //   setVerifying(false);
                      // }

                      // 현재는 프론트엔드에서만 처리 (임시)
                      setTimeout(() => {
                        if (result && result.emails) {
                          // 마스킹된 이메일을 전체 이메일로 변경
                          const fullEmails = result.emails.map((emailInfo: any) => ({
                            email: emailInfo.fullEmail || emailInfo.email,
                            userId: emailInfo.userId,
                          }));
                          setResult({ ...result, emails: fullEmails });
                          setVerified(true);
                        }
                        setVerifying(false);
                      }, 500);
                    }}
                    disabled={verifying}
                  >
                    {verifying ? '인증 중...' : '본인인증하기'}
                  </Button>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    setResult(null);
                    setVerified(false);
                    setVerificationCode('');
                    setFormData({ name: '', phone: '' });
                  }}
                >
                  다시 찾기
                </Button>
                <Link href="/login" className="flex-1">
                  <Button variant="primary" size="md" fullWidth>
                    로그인하기
                  </Button>
                </Link>
              </div>
            </div>
          )}

          <div className="mt-6 text-center space-y-2">
            <Link href="/login" className="block text-sm text-blue-600 hover:text-blue-700 font-medium">
              로그인으로 돌아가기
            </Link>
            <Link href="/reset-password" className="block text-sm text-gray-600 hover:text-gray-700">
              비밀번호 찾기
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

