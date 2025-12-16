'use client';

import { useEffect, useState } from 'react';
import { listingsApi } from '@/lib/api';
import { Listing } from '@/types';
import { HomeIcon, CheckIcon } from '@/components/icons/Icons';
import { formatPropertyType, formatTransactionType } from '@/lib/utils';

interface Stats {
  totalListings: number;
  activeListings: number;
  byPropertyType: Record<string, number>;
  byTransactionType: Record<string, number>;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalListings: 0,
    activeListings: 0,
    byPropertyType: {},
    byTransactionType: {},
  });
  const [recentListings, setRecentListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 통계를 위해 모든 정보 가져오기 (limit를 크게 설정)
        const { data } = await listingsApi.getAll({ limit: 10000 });

        // Calculate statistics
        const totalListings = data.length;
        const activeListings = data.filter((l: Listing) => l.isActive).length;

        const byPropertyType: Record<string, number> = {};
        const byTransactionType: Record<string, number> = {};

        data.forEach((listing: Listing) => {
          byPropertyType[listing.propertyType] = (byPropertyType[listing.propertyType] || 0) + 1;
          byTransactionType[listing.transactionType] = (byTransactionType[listing.transactionType] || 0) + 1;
        });

        setStats({
          totalListings,
          activeListings,
          byPropertyType,
          byTransactionType,
        });

        // Get recent listings (last 5)
        const sorted = [...data].sort((a: Listing, b: Listing) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setRecentListings(sorted.slice(0, 5));
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-xl text-gray-600">로딩 중...</div>
      </div>
    );
  }

  return (
    <main className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">대시보드</h1>
        <p className="text-gray-600 mt-2">부동산 정보 관리 현황</p>
      </header>

      {/* Stats Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6" aria-label="통계 카드">
        <article className="bg-white rounded-xl shadow-md p-4 lg:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">전체 정보</p>
              <p className="text-2xl lg:text-3xl font-bold text-gray-900 mt-2" aria-label={`전체 정보 ${stats.totalListings}개`}>
                {stats.totalListings}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center" aria-hidden="true">
              <HomeIcon size="md" className="text-blue-600" />
            </div>
          </div>
        </article>

        <article className="bg-white rounded-xl shadow-md p-4 lg:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">활성 정보</p>
              <p className="text-2xl lg:text-3xl font-bold text-green-600 mt-2" aria-label={`활성 정보 ${stats.activeListings}개`}>
                {stats.activeListings}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center" aria-hidden="true">
              <CheckIcon size="md" className="text-green-600" />
            </div>
          </div>
        </article>
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6" aria-label="통계 차트">
        {/* Property Type Distribution */}
        <article className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">정보 유형별 분포</h2>
          <div className="space-y-3">
            {Object.entries(stats.byPropertyType)
              .sort(([, countA], [, countB]) => countB - countA) // 개수가 많은 순서대로 정렬
              .map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <span className="text-gray-700">{formatPropertyType(type)}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500"
                        style={{
                          width: `${(count / stats.totalListings) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-8 text-right">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </article>

        {/* Transaction Type Distribution */}
        <article className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">거래 유형별 분포</h2>
          <div className="space-y-3">
            {Object.entries(stats.byTransactionType)
              .sort(([, countA], [, countB]) => countB - countA) // 개수가 많은 순서대로 정렬
              .map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <span className="text-gray-700">{formatTransactionType(type)}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500"
                        style={{
                          width: `${(count / stats.totalListings) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-8 text-right">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </article>
      </section>

      {/* Recent Listings */}
      <section className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">최근 등록 정보</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">제목</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">유형</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">거래</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">면적</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">상태</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">등록일</th>
              </tr>
            </thead>
            <tbody>
              {recentListings.map((listing) => (
                <tr key={listing.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-900">
                    {listing.title}
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {formatPropertyType(listing.propertyType)}
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {formatTransactionType(listing.transactionType)}
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {listing.areaPyeong}평
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        listing.isActive
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {listing.isActive ? '활성' : '비활성'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-600 text-sm">
                    {new Date(listing.createdAt).toLocaleDateString('ko-KR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
