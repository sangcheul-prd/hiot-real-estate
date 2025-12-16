'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { publicApi } from '@/lib/api';
import { DisplayData } from '@/types';
import ListingCard from '@/components/display/ListingCard';
import ListingSlider from '@/components/display/ListingSlider';
import AdminContentSlider from '@/components/display/AdminContentSlider';
import AdminVideoPlayer from '@/components/display/AdminVideoPlayer';
import { subscribeToTenant, useWebSocketEvents } from '@/lib/websocket';

export default function DisplayPage() {
  const params = useParams();
  const tenantId = params.tenantId as string;

  const [displayData, setDisplayData] = useState<DisplayData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let retryTimeout: NodeJS.Timeout | null = null;
    let isMounted = true;

    const fetchDisplayData = async (isRetry = false, retryCount = 0) => {
      if (!isMounted) return;
      
      try {
        if (!isRetry) {
          setLoading(true);
          setError('');
        }
        
        console.log(`[Display] Fetching display data for tenant: ${tenantId}${isRetry ? ` (retry ${retryCount})` : ''}`);
        const response = await publicApi.getDisplayData(tenantId);
        
        console.log('[Display] Raw response:', response);
        console.log('[Display] Response data:', response.data);
        
        if (isMounted) {
          // 응답 데이터 검증
          if (!response || !response.data) {
            console.error('[Display] Invalid response structure:', response);
            throw new Error('응답 데이터가 없습니다.');
          }
          
          const data = response.data;
          
          // 필수 필드 확인
          if (!data.settings || !data.listings || !data.tenant) {
            console.warn('[Display] Missing required fields in response:', {
              hasSettings: !!data.settings,
              hasListings: !!data.listings,
              hasTenant: !!data.tenant,
              dataKeys: Object.keys(data),
            });
          }
          
          console.log('[Display] Setting display data:', {
            tenantId: data.tenant?.id,
            settingsCount: Object.keys(data.settings || {}).length,
            listingsCount: data.listings?.length || 0,
          });
          
          // 상태 업데이트
          setDisplayData(data);
          setLoading(false);
          
          console.log('[Display] State updated successfully');
        } else {
          console.warn('[Display] Component unmounted, skipping state update');
        }
      } catch (err: any) {
        console.error('[Display] Failed to fetch display data:', err);
        console.error('[Display] Error details:', {
          code: err.code,
          message: err.message,
          response: err.response?.status,
          responseData: err.response?.data,
        });
        
        if (!isMounted) return;
        
        const errorMessage = err.response?.data?.error?.message 
          || err.response?.data?.message 
          || err.message 
          || '디스플레이 데이터를 불러올 수 없습니다.';
        setError(errorMessage);
        
        // 네트워크 에러인 경우 재시도 (최대 3번)
        const isNetworkError = err.code === 'ECONNABORTED' 
          || err.message?.includes('timeout') 
          || err.message?.includes('Network Error')
          || !err.response;
        
        if (isNetworkError && retryCount < 3) {
          const nextRetryCount = retryCount + 1;
          console.warn(`[Display] Request failed, will retry ${nextRetryCount}/3 in 5 seconds...`);
          // 5초 후 재시도
          retryTimeout = setTimeout(() => {
            if (isMounted) {
              fetchDisplayData(true, nextRetryCount);
            }
          }, 5000);
          return; // 재시도할 때는 loading 상태 유지
        }
        
        // 재시도 횟수 초과 또는 다른 에러
        console.error('[Display] Failed to load after retries or non-network error');
        setLoading(false);
      }
    };

    fetchDisplayData();

    // WebSocket 구독
    subscribeToTenant(tenantId);

    // WebSocket 이벤트 리스너
    const cleanup = useWebSocketEvents(
      (data) => {
        // 새 정보 추가
        console.log('[Display] Listing created event received, refreshing...');
        if (isMounted) fetchDisplayData(false, 0);
      },
      (data) => {
        // 정보 업데이트
        console.log('[Display] Listing updated event received, refreshing...');
        if (isMounted) fetchDisplayData(false, 0);
      },
      (data) => {
        // 정보 삭제
        console.log('[Display] Listing deleted event received, refreshing...');
        if (isMounted) fetchDisplayData(false, 0);
      },
      (data) => {
        // 디스플레이 설정 변경, 정보 순서 변경, 표시/숨김 변경
        console.log('[Display] Display updated event received, refreshing...', data);
        if (isMounted) fetchDisplayData(false, 0);
      }
    );

    // 5초마다 새로고침 (WebSocket이 작동하지 않는 환경 대응)
    // ngrok 환경에서는 WebSocket이 비활성화되므로 폴링으로 최신 데이터 확인
    const interval = setInterval(() => {
      if (isMounted && !loading) {
        console.log('[Display] Polling for updates...');
        fetchDisplayData(false, 0);
      }
    }, 5000); // 30초에서 5초로 단축하여 더 빠른 반영

    return () => {
      isMounted = false;
      clearInterval(interval);
      if (retryTimeout) clearTimeout(retryTimeout);
      if (cleanup) cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
          <div className="text-white text-2xl">로딩 중...</div>
          <div className="text-white text-sm opacity-70">잠시만 기다려주세요</div>
        </div>
      </div>
    );
  }

  if (error || !displayData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-white text-2xl">{error || '데이터를 찾을 수 없습니다.'}</div>
      </div>
    );
  }

  const { settings, listings, tenant, adminContent } = displayData;
  
  // 콘텐츠 존재 여부 확인
  const hasImages = adminContent?.images && adminContent.images.length > 0;
  const hasVideo = adminContent?.video && adminContent.video.youtubeUrl;
  const hasContent = hasImages || hasVideo;
  
  // AUTO 테마인 경우 시스템 설정 확인
  const getTheme = () => {
    if (settings.theme === 'AUTO') {
      if (typeof window !== 'undefined') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'DARK' : 'LIGHT';
      }
      return 'LIGHT'; // 서버 사이드에서는 기본값
    }
    return settings.theme;
  };
  
  const actualTheme = getTheme();
  const isDark = actualTheme === 'DARK';
  const backgroundColor = settings.backgroundColor ?? (isDark ? '#0f172a' : '#f8fafc');
  const primaryColor = settings.primaryColor ?? '#3b82f6';

  // ============================================
  // 그리드 레이아웃 설정
  // ============================================
  // 그리드 크기 설정 (최대 5x5 = 25개)
  const maxGridRows = hasContent ? 1 : 5; // 콘텐츠가 있으면 최대 1행으로 제한
  const gridCols = Math.min(settings.gridCols ?? 4, 5); // 열(가로) 개수
  const gridRows = Math.min(settings.gridRows ?? 2, maxGridRows); // 행(세로) 개수
  const maxListings = gridCols * gridRows; // 최대 표시 가능한 정보 수
  
  // 정보 정렬: 백엔드에서 displayOrder ASC로 정렬된 순서대로 표시
  // CSS Grid는 row-major order로 배치 (왼쪽→오른쪽, 위→아래)
  // 예: 3x2 그리드 (3열 2행)일 때
  //   [1] [2] [3]
  //   [4] [5] [6]
  
  const shouldUseSlider = listings.length > maxListings; // 최대 개수를 넘으면 슬라이드 형식
  
  // 특수 레이아웃 감지
  const isSingleGrid = gridCols === 1 && gridRows === 1; // 1x1 그리드
  const isSingleRowOrColumn = (gridCols === 1 && gridRows === 2) || (gridCols === 2 && gridRows === 1); // 1x2 또는 2x1 그리드
  const isSingleListing = listings.length === 1; // 정보가 1개일 때

  return (
    <div className="h-screen overflow-hidden flex flex-col" style={{ backgroundColor }}>
      {/* 헤더 */}
      <header className={`px-4 lg:px-8 py-2 lg:py-3 text-center flex-shrink-0 ${isDark ? 'bg-slate-800' : 'bg-white'} shadow-md border-b ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
        <h1 className={`text-xl lg:text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
          {settings.headerText ?? tenant.businessName}
        </h1>
      </header>

      {/* 관리자 콘텐츠 영역 */}
      {hasContent && (
        <div className="flex-shrink-0 border-b border-gray-200 dark:border-slate-700 bg-black" style={{ height: '50vh' }}>
          <div className={`grid h-full ${
            hasImages && hasVideo 
              ? 'grid-cols-1 lg:grid-cols-2' 
              : 'grid-cols-1'
          }`}>
            {/* 이미지 영역 */}
            {hasImages && (
              <div className="w-full h-full">
                <AdminContentSlider 
                  images={adminContent!.images!} 
                  autoPlay={true}
                />
              </div>
            )}
            
            {/* 유튜브 영상 영역 */}
            {hasVideo && (
              <div className="w-full h-full bg-black">
                <AdminVideoPlayer youtubeUrl={adminContent!.video!.youtubeUrl} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* 그리드 레이아웃 */}
      <div className="flex-1 min-h-0 flex flex-col p-2 lg:p-4">
        {isSingleGrid && listings.length === 1 ? (
          // 1x1 그리드이고 정보가 1개일 때는 풀스크린 모드처럼 표시
          <ListingCard
            listing={listings[0]}
            theme={actualTheme}
            fullscreen={true}
            primaryColor={primaryColor}
            showMedia={!hasContent}
            showPrice={settings.showPrice}
            showArea={settings.showArea}
            showFloor={settings.showFloor}
            showAddress={settings.showAddress}
            showOptions={settings.showOptions}
          />
        ) : isSingleListing ? (
          // 정보가 1개일 때는 중앙에 크게 표시
          <div className="h-full flex items-center justify-center">
            <div className="w-full max-w-4xl h-full">
              <ListingCard
                listing={listings[0]}
                theme={actualTheme}
                primaryColor={primaryColor}
                showMedia={!hasContent}
                showPrice={settings.showPrice}
                showArea={settings.showArea}
                showFloor={settings.showFloor}
                showAddress={settings.showAddress}
                showOptions={settings.showOptions}
              />
            </div>
          </div>
        ) : shouldUseSlider ? (
          // 25개를 넘으면 슬라이드 형식
          <ListingSlider
            listings={listings}
            gridCols={gridCols}
            gridRows={gridRows}
            theme={actualTheme}
            primaryColor={primaryColor}
            autoRotateInterval={settings.autoRotateInterval ?? 10}
            isDark={isDark}
            showPrice={settings.showPrice}
            showArea={settings.showArea}
            showFloor={settings.showFloor}
            showAddress={settings.showAddress}
            showOptions={settings.showOptions}
            showMedia={!hasContent}
          />
        ) : (
          // ============================================
          // 일반 그리드 레이아웃 (25개 이하)
          // ============================================
          // CSS Grid를 사용하여 행/열로 배치
          // listings 배열은 백엔드에서 displayOrder ASC로 정렬된 순서
          // Grid는 자동으로 row-major order로 배치:
          //   - 첫 번째 행: listings[0] ~ listings[gridCols-1]
          //   - 두 번째 행: listings[gridCols] ~ listings[gridCols*2-1]
          //   - ...
          <div
            className={`grid flex-1 min-h-0 ${
              isSingleRowOrColumn ? 'gap-1 lg:gap-2 p-1' : 'gap-2 lg:gap-4'
            }`}
            style={{
              gridTemplateColumns: `repeat(${gridCols}, 1fr)`, // 열(가로) 개수
              gridTemplateRows: `repeat(${gridRows}, 1fr)`,     // 행(세로) 개수
              maxHeight: '100%',
            }}
          >
            {/* 정보 카드 배치: displayOrder 순서대로 */}
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                theme={actualTheme}
                primaryColor={primaryColor}
                gridRows={gridRows}
                showMedia={!hasContent}
                showPrice={settings.showPrice}
                showArea={settings.showArea}
                showFloor={settings.showFloor}
                showAddress={settings.showAddress}
                showOptions={settings.showOptions}
              />
            ))}

            {/* 빈 슬롯 채우기 */}
            {Array.from({ length: maxListings - listings.length }).map((_, index) => (
              <div
                key={`empty-${index}`}
                className={`rounded-xl ${isDark ? 'bg-slate-800' : 'bg-white'} shadow-lg flex items-center justify-center`}
              >
                <div className={`${isDark ? 'text-slate-700' : 'text-gray-300'}`}>
                  <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 푸터 */}
      <footer className={`px-4 lg:px-8 py-1.5 lg:py-2 text-center text-xs lg:text-sm flex-shrink-0 border-t ${isDark ? 'border-slate-700 text-slate-400' : 'border-gray-200 text-slate-600'}`}>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
          <span>실시간 정보</span>
          <span className="hidden sm:inline">|</span>
          <span>문의: {settings.contactPhone ?? tenant.phone ?? '문의전화'}</span>
        </div>
      </footer>
    </div>
  );
}
