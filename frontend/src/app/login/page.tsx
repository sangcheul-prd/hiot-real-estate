'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import Button from '@/components/ui/Button';

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await authApi.login(email, password);

      setAuth(data.user, data.accessToken, data.refreshToken);

      router.push('/admin');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || '로그인에 실패했습니다.');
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
             부동산 정보 디스플레이 시스템
            </h1>
            <p className="text-gray-600">
              관리자 로그인
            </p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-6" aria-label="로그인 폼">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                이메일
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="admin@realty.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                비밀번호
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="••••••••"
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
              fullWidth
              size="lg"
            >
              {loading ? '로그인 중...' : '로그인'}
            </Button>
          </form>

          <nav className="mt-6 space-y-3" aria-label="추가 링크">
            <ul className="flex justify-between text-sm">
              <li>
                <Link href="/find-email" className="text-blue-600 hover:text-blue-700 font-medium">
                  이메일 찾기
                </Link>
              </li>
              <li>
                <Link href="/reset-password" className="text-blue-600 hover:text-blue-700 font-medium">
                  비밀번호 찾기
                </Link>
              </li>
            </ul>

            <section className="pt-4 border-t border-gray-200">
              <p className="text-sm text-center text-gray-600 mb-3">
                계정이 없으신가요?
              </p>
              <Link href="/register">
                <Button variant="secondary" fullWidth size="md">
                  회원가입
                </Button>
              </Link>
            </section>
          </nav>

          <aside className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h2 className="text-sm font-medium text-gray-700 mb-2">테스트 계정</h2>
            <dl className="space-y-1 text-xs text-gray-600">
              <div>
                <dt className="inline font-medium">이메일:</dt>
                <dd className="inline ml-2 font-mono">admin@realty.com</dd>
              </div>
              <div>
                <dt className="inline font-medium">비밀번호:</dt>
                <dd className="inline ml-2 font-mono">password123</dd>
              </div>
            </dl>
          </aside>
        </article>
      </section>
    </main>
  );
}
