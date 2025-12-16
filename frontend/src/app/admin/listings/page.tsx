'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { listingsApi } from '@/lib/api';
import { Listing } from '@/types';
import { formatPrice, formatArea, formatPropertyType } from '@/lib/utils';
import { getImageUrl } from '@/lib/imageUtils';
import Button from '@/components/ui/Button';
import IconButton from '@/components/ui/IconButton';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { EditIcon, TrashIcon, HomeIcon, PlusIcon, CheckIcon } from '@/components/icons/Icons';
import Pagination from '@/components/ui/Pagination';

export default function ListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
  });
  const [filter, setFilter] = useState({
    propertyType: '',
    transactionType: '',
    isActive: '',
    search: '',
    minPrice: '',
    maxPrice: '',
    minArea: '',
    maxArea: '',
  });
  const [searchInput, setSearchInput] = useState('');
  
  // 가격 및 면적 필터를 위한 debounce용 state
  const [debouncedPriceAreaFilter, setDebouncedPriceAreaFilter] = useState({
    minPrice: '',
    maxPrice: '',
    minArea: '',
    maxArea: '',
  });
  
  // debounce 타이머 ref
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 필터가 변경되면 첫 페이지로 이동
  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter.propertyType, filter.transactionType, filter.isActive, filter.search, debouncedPriceAreaFilter.minPrice, debouncedPriceAreaFilter.maxPrice, debouncedPriceAreaFilter.minArea, debouncedPriceAreaFilter.maxArea]);

  // 가격 및 면적 필터 debounce 처리
  useEffect(() => {
    // 기존 타이머가 있으면 취소
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    // 500ms 후에 debounced state 업데이트
    debounceTimerRef.current = setTimeout(() => {
      setDebouncedPriceAreaFilter({
        minPrice: filter.minPrice,
        maxPrice: filter.maxPrice,
        minArea: filter.minArea,
        maxArea: filter.maxArea,
      });
    }, 500);
    
    // cleanup
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [filter.minPrice, filter.maxPrice, filter.minArea, filter.maxArea]);

  useEffect(() => {
    fetchListings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, filter.propertyType, filter.transactionType, filter.isActive, filter.search, debouncedPriceAreaFilter.minPrice, debouncedPriceAreaFilter.maxPrice, debouncedPriceAreaFilter.minArea, debouncedPriceAreaFilter.maxArea]);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: currentPage,
        limit: 20,
      };

      // 필터 적용
      if (filter.propertyType) {
        params.propertyType = filter.propertyType;
      }
      if (filter.transactionType) {
        params.transactionType = filter.transactionType;
      }
      if (filter.isActive !== '') {
        // 'true' 문자열이면 true, 'false' 문자열이면 false로 변환
        params.isActive = filter.isActive === 'true';
      }
      if (filter.search) {
        params.search = filter.search;
      }
      // debounced된 가격 및 면적 필터 사용
      // 가격은 만원 단위로 입력받으므로 원 단위로 변환 (만원 * 10000 = 원)
      if (debouncedPriceAreaFilter.minPrice) {
        const minPriceInManwon = parseFloat(debouncedPriceAreaFilter.minPrice);
        params.minPrice = minPriceInManwon * 10000; // 만원을 원으로 변환
      }
      if (debouncedPriceAreaFilter.maxPrice) {
        const maxPriceInManwon = parseFloat(debouncedPriceAreaFilter.maxPrice);
        params.maxPrice = maxPriceInManwon * 10000; // 만원을 원으로 변환
      }
      if (debouncedPriceAreaFilter.minArea) {
        params.minArea = parseFloat(debouncedPriceAreaFilter.minArea);
      }
      if (debouncedPriceAreaFilter.maxArea) {
        params.maxArea = parseFloat(debouncedPriceAreaFilter.maxArea);
      }

      const response = await listingsApi.getAll(params);
      setListings(response.data || []);
      
      // 페이지네이션 정보 업데이트
      
      if ('pagination' in response && response.pagination) {
        setPagination(response.pagination);
      } else if (response.data?.pagination) {
        setPagination(response.data.pagination);
      } else {
        // 페이지네이션 정보가 없으면 기본값 설정
        const total = response.data?.length || 0;
        setPagination({
          total,
          page: currentPage,
          limit: 20,
          totalPages: Math.ceil(total / 20),
        });
      }
    } catch (error) {
      console.error('Failed to fetch listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('정말 삭제하시겠습니까?')) return;

    try {
      await listingsApi.delete(id);
      // 삭제 후 현재 페이지의 정보 수가 0이 되면 이전 페이지로 이동
      if (listings.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchListings();
      }
    } catch (error) {
      console.error('Failed to delete listing:', error);
      alert('삭제에 실패했습니다.');
    }
  };

  const handleToggleActive = async (listing: Listing) => {
    try {
      await listingsApi.toggleActive(listing.id, !listing.isActive);
      // 필터가 적용되어 있으면 다시 조회
      if (filter.isActive !== '') {
        fetchListings();
      } else {
        setListings(
          listings.map((l) => (l.id === listing.id ? { ...l, isActive: !l.isActive } : l))
        );
      }
    } catch (error) {
      console.error('Failed to toggle active status:', error);
      alert('상태 변경에 실패했습니다.');
    }
  };

  // 필터가 변경되면 첫 페이지로 이동
  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter.propertyType, filter.transactionType, filter.isActive]);

  // 필터링은 백엔드에서 처리하므로 클라이언트 필터링 제거
  const filteredListings = listings;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-xl text-gray-600">로딩 중...</div>
      </div>
    );
  }

  return (
    <main className="space-y-4 lg:space-y-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">정보 관리</h1>
          <p className="text-gray-600 mt-2 text-sm lg:text-base">
            전체 {pagination.total > 0 ? pagination.total.toLocaleString() : listings.length}개 정보
          </p>
        </div>
        <Link href="/admin/listings/new">
          <Button size="md" className="flex items-center gap-2">
            <PlusIcon size="sm" />
            새 정보 등록
          </Button>
        </Link>
      </header>

      {/* Search and Filters */}
      <section className="bg-white rounded-xl shadow-md p-4 lg:p-6" aria-label="검색 및 필터">
        {/* 검색 입력 */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            검색
          </label>
          <div className="relative">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setFilter({ ...filter, search: searchInput.trim() });
                }
              }}
              placeholder="제목 또는 주소로 검색..."
              className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            {searchInput && (
              <button
                onClick={() => {
                  setSearchInput('');
                  setFilter({ ...filter, search: '' });
                }}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label="검색어 지우기"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          {filter.search && (
            <p className="text-xs text-gray-500 mt-1">
              검색어: <span className="font-medium">{filter.search}</span>
            </p>
          )}
        </div>

        {/* 필터 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              정보 유형
            </label>
            <select
              value={filter.propertyType}
              onChange={(e) => setFilter({ ...filter, propertyType: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="">전체</option>
              <option value="APARTMENT">아파트</option>
              <option value="OFFICETEL">오피스텔</option>
              <option value="VILLA">빌라</option>
              <option value="ONE_ROOM">원룸</option>
              <option value="TWO_ROOM">투룸</option>
              <option value="HOUSE">단독주택</option>
              <option value="COMMERCIAL">상가</option>
              <option value="OFFICE">사무실</option>
              <option value="LAND">토지</option>
              <option value="FACTORY">공장</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              거래 유형
            </label>
            <select
              value={filter.transactionType}
              onChange={(e) => setFilter({ ...filter, transactionType: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="">전체</option>
              <option value="SALE">매매</option>
              <option value="JEONSE">전세</option>
              <option value="MONTHLY_RENT">월세</option>
              <option value="SHORT_RENT">단기임대</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              상태
            </label>
            <select
              value={filter.isActive}
              onChange={(e) => setFilter({ ...filter, isActive: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="">전체</option>
              <option value="true">활성</option>
              <option value="false">비활성</option>
            </select>
          </div>
        </div>

        {/* 가격 및 면적 필터 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              최소 가격 (만원)
            </label>
            <input
              type="number"
              value={filter.minPrice}
              onChange={(e) => setFilter({ ...filter, minPrice: e.target.value })}
              placeholder="최소 가격"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              최대 가격 (만원)
            </label>
            <input
              type="number"
              value={filter.maxPrice}
              onChange={(e) => setFilter({ ...filter, maxPrice: e.target.value })}
              placeholder="최대 가격"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              최소 면적 (㎡)
            </label>
            <input
              type="number"
              value={filter.minArea}
              onChange={(e) => setFilter({ ...filter, minArea: e.target.value })}
              placeholder="최소 면적"
              step="0.1"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              최대 면적 (㎡)
            </label>
            <input
              type="number"
              value={filter.maxArea}
              onChange={(e) => setFilter({ ...filter, maxArea: e.target.value })}
              placeholder="최대 면적"
              step="0.1"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>
        </div>
      </section>

      {/* Listings Table - Modern Design */}
      <section className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200" aria-label="정보 목록">
        <div className="hidden lg:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>정보</TableHead>
                <TableHead>유형</TableHead>
                <TableHead>가격</TableHead>
                <TableHead>면적</TableHead>
                <TableHead>상태</TableHead>
                <TableHead className="text-right">작업</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredListings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                        <HomeIcon size="lg" className="text-gray-400" />
                      </div>
                      <p className="text-gray-500 font-medium">정보가 없습니다</p>
                      <p className="text-sm text-gray-400">새 정보를 등록해주세요</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredListings.map((listing) => (
                  <TableRow key={listing.id}>
                    <TableCell>
                      <div className="flex items-center gap-4">
                        {(listing.thumbnailUrl || listing.mediaUrl) ? (
                          <img
                            src={getImageUrl(listing.thumbnailUrl || listing.mediaUrl)}
                            alt={listing.title}
                            className="w-16 h-16 object-cover rounded-lg shadow-sm border border-gray-200"
                            loading="lazy"
                            decoding="async"
                            onError={(e) => {
                              const target = e.currentTarget;
                              target.style.display = 'none';
                              const fallback = target.nextElementSibling as HTMLElement;
                              if (fallback) fallback.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div 
                          className={`w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center border border-gray-200 ${(listing.thumbnailUrl || listing.mediaUrl) ? 'hidden' : ''}`}
                        >
                          <HomeIcon size="lg" className="text-gray-400" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-gray-900 truncate">{listing.title}</p>
                          <p className="text-sm text-gray-500 truncate max-w-xs mt-0.5">
                            {listing.address}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <span className="inline-block px-2.5 py-1 text-xs font-semibold bg-blue-100 text-blue-700 rounded-md">
                          {formatPropertyType(listing.propertyType)}
                        </span>
                        <p className="text-xs text-gray-500">
                          {listing.transactionType === 'SALE' ? '매매' : 
                           listing.transactionType === 'JEONSE' ? '전세' : '월세'}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {listing.transactionType === 'SALE' && (
                          <p className="font-semibold text-gray-900">{formatPrice(listing.salePrice)}</p>
                        )}
                        {listing.transactionType === 'JEONSE' && (
                          <p className="font-semibold text-gray-900">{formatPrice(listing.deposit)}</p>
                        )}
                        {listing.transactionType === 'MONTHLY_RENT' && (
                          <div>
                            <p className="font-semibold text-gray-900">{formatPrice(listing.deposit)}</p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              월 {formatPrice(listing.monthlyRent)}
                            </p>
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-medium text-gray-700">{formatArea(listing.areaSqm)}</span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                          listing.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {listing.isActive ? '활성' : '비활성'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/admin/listings/${listing.id}/edit`}>
                          <IconButton variant="ghost" size="sm" title="수정">
                            <EditIcon size="sm" />
                          </IconButton>
                        </Link>
                        <IconButton
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleActive(listing)}
                          title={listing.isActive ? '비활성화' : '활성화'}
                        >
                          {listing.isActive ? (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                            </svg>
                          ) : (
                            <CheckIcon size="sm" />
                          )}
                        </IconButton>
                        <IconButton
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(listing.id)}
                          title="삭제"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <TrashIcon size="sm" />
                        </IconButton>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden divide-y divide-gray-200">
          {filteredListings.length === 0 ? (
            <div className="py-16 text-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                  <HomeIcon size="lg" className="text-gray-400" />
                </div>
                <p className="text-gray-500 font-medium">정보가 없습니다</p>
                <p className="text-sm text-gray-400">새 정보를 등록해주세요</p>
              </div>
            </div>
          ) : (
            filteredListings.map((listing) => (
              <div key={listing.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex gap-4">
                  {(listing.thumbnailUrl || listing.mediaUrl) ? (
                    <img
                      src={getImageUrl(listing.thumbnailUrl || listing.mediaUrl)}
                      alt={listing.title}
                      className="w-20 h-20 object-cover rounded-lg shadow-sm border border-gray-200 flex-shrink-0"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.style.display = 'none';
                        const fallback = target.nextElementSibling as HTMLElement;
                        if (fallback) fallback.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div 
                    className={`w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center border border-gray-200 flex-shrink-0 ${(listing.thumbnailUrl || listing.mediaUrl) ? 'hidden' : ''}`}
                  >
                    <HomeIcon size="lg" className="text-gray-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{listing.title}</h3>
                    <p className="text-sm text-gray-500 truncate mt-0.5">{listing.address}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="inline-block px-2 py-0.5 text-xs font-semibold bg-blue-100 text-blue-700 rounded-md">
                        {formatPropertyType(listing.propertyType)}
                      </span>
                      <span className="text-xs text-gray-600">
                        {listing.transactionType === 'SALE' ? '매매' : 
                         listing.transactionType === 'JEONSE' ? '전세' : '월세'}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                          listing.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {listing.isActive ? '활성' : '비활성'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <Link href={`/admin/listings/${listing.id}/edit`}>
                        <IconButton variant="ghost" size="sm" title="수정">
                          <EditIcon size="sm" />
                        </IconButton>
                      </Link>
                      <IconButton
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleActive(listing)}
                        title={listing.isActive ? '비활성화' : '활성화'}
                      >
                        {listing.isActive ? (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                          </svg>
                        ) : (
                          <CheckIcon size="sm" />
                        )}
                      </IconButton>
                      <IconButton
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(listing.id)}
                        title="삭제"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <TrashIcon size="sm" />
                      </IconButton>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* 페이지네이션 */}
      <nav aria-label="페이지네이션">
        <Pagination
          currentPage={currentPage}
          totalPages={pagination.totalPages || 1}
          onPageChange={(page) => {
            setCurrentPage(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          totalItems={pagination.total}
          itemsPerPage={pagination.limit}
        />
      </nav>
    </main>
  );
}
