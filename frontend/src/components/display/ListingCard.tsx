import React, { useState, useEffect, useRef } from 'react';
import { Listing } from '@/types';
import { formatPrice, formatArea, formatPropertyType } from '@/lib/utils';
import { getImageUrl } from '@/lib/imageUtils';
import { HomeIcon, AreaIcon, BuildingIcon, LocationIcon } from '@/components/icons/Icons';

interface ListingCardProps {
  listing: Listing;
  theme?: 'LIGHT' | 'DARK';
  fullscreen?: boolean;
  primaryColor?: string;
  gridRows?: number;
  showPrice?: boolean;
  showArea?: boolean;
  showFloor?: boolean;
  showAddress?: boolean;
  showOptions?: boolean;
  showMedia?: boolean;
  onVideoDuration?: (listingId: string, duration: number) => void;
}

export default function ListingCard({
  listing,
  theme = 'LIGHT',
  fullscreen = false,
  primaryColor = '#3b82f6',
  gridRows = 2,
  showPrice = true,
  showArea = true,
  showFloor = true,
  showAddress = true,
  showOptions = true,
  showMedia = true,
  onVideoDuration,
}: ListingCardProps) {
  const isDark = theme === 'DARK';
  const cardRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [fontScale, setFontScale] = useState(1);
  const [imageError, setImageError] = useState(false);
  
  // 그리드 행 수가 3 이상이면 이미지 숨기기
  const shouldHideImage = gridRows >= 3;
  
  // 1x1 또는 1x2 그리드일 때는 이미지 높이 제한
  const isSingleColumnGrid = gridRows <= 2;
  const isSingleRow = gridRows === 1; // 1x1 그리드
  const isTwoRows = gridRows === 2; // 1x2 그리드

  const formatPriceDisplay = () => {
    const { transactionType, salePrice, deposit, monthlyRent } = listing;

    if (transactionType === 'SALE') {
      return `매매 ${formatPrice(salePrice)}`;
    } else if (transactionType === 'JEONSE') {
      return `전세 ${formatPrice(deposit)}`;
    } else {
      return `월세 ${formatPrice(deposit)}/${formatPrice(monthlyRent)}`;
    }
  };

  // 이미지 표시 여부 결정
  const hasMedia = (listing.mediaType === 'VIDEO' && listing.mediaUrl) || listing.mediaUrl;
  const showImage = showMedia && !shouldHideImage && hasMedia;

  // 3줄 이상일 때 글자 크기 및 간격 자동 조절
  useEffect(() => {
    if (!shouldHideImage || !cardRef.current || !contentRef.current) {
      setFontScale(1);
      return;
    }

    const adjustSize = () => {
      const card = cardRef.current;
      const content = contentRef.current;
      // 이미 useEffect에서 null 체크를 했으므로 여기서는 불필요
      if (!card || !content) return;

      const cardHeight = card.offsetHeight;
      const cardPadding = fullscreen ? 48 : (gridRows >= 5 ? 2 : 4); // 세로 패딩만 최소화
      const availableHeight = cardHeight - cardPadding;
      
      // 실제 콘텐츠 높이 측정
      const contentHeight = content.scrollHeight;
      
      if (contentHeight > availableHeight && availableHeight > 0) {
        // 세로 간격만 조절 (글자 크기는 유지)
        const minScale = gridRows >= 5 ? 0.3 : 0.4;
        const scaleFactor = gridRows >= 5 ? 0.85 : 0.9;
        const scale = Math.max(minScale, Math.min(0.95, (availableHeight / contentHeight) * scaleFactor));
        setFontScale(scale);
      } else {
        setFontScale(1);
      }
    };

    // 초기 조정 (여러 번 시도)
    let attempts = 0;
    const tryAdjust = () => {
      adjustSize();
      attempts++;
      if (attempts < 3) {
        setTimeout(tryAdjust, 50);
      }
    };
    const timeoutId = setTimeout(tryAdjust, 50);

    // 리사이즈 이벤트 리스너
    const resizeObserver = new ResizeObserver(() => {
      setTimeout(adjustSize, 50);
    });
    if (cardRef.current) {
      resizeObserver.observe(cardRef.current);
    }

    return () => {
      clearTimeout(timeoutId);
      resizeObserver.disconnect();
    };
  }, [shouldHideImage, listing.title, listing.address, listing.options, fullscreen, gridRows]);

  return (
    <article
      ref={cardRef}
      className={`
        rounded-xl shadow-2xl flex flex-col
        ${isDark ? 'bg-slate-800 border border-slate-600' : 'bg-white border border-gray-200'}
        ${fullscreen ? 'text-4xl' : 'text-base'}
        ${isTwoRows ? 'h-full min-h-0' : 'h-full'}
        ${fullscreen && (listing.mediaType === 'VIDEO' || listing.mediaUrl) ? 'overflow-hidden' : ''}
      `}
      aria-label={`${listing.title} 정보`}
    >
      {/* 미디어 영역 - 이미지가 있고 그리드 행 수가 3 미만일 때만 표시 */}
      {showImage ? (
        <div className={`${
          fullscreen && (listing.mediaType === 'VIDEO' || listing.mediaUrl) ? 'h-[80%] flex-shrink-0'
          : fullscreen ? 'h-[40%] max-h-[40vh] flex-shrink-0' 
          : isSingleRow ? 'h-[65%] max-h-[65vh] flex-shrink-0 overflow-hidden'
          : isTwoRows ? 'flex-[1.45] min-h-0 flex-shrink-0'
          : 'flex-1'
        } relative overflow-hidden bg-gray-200 min-h-0 rounded-t-xl`}>
          {listing.mediaType === 'VIDEO' && listing.mediaUrl ? (
            <video
              src={getImageUrl(listing.mediaUrl)}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover rounded-t-xl"
              onLoadedMetadata={(e) => {
                const video = e.currentTarget;
                if (video.duration && !isNaN(video.duration) && isFinite(video.duration)) {
                  onVideoDuration?.(listing.id, video.duration);
                }
              }}
            />
          ) : listing.mediaUrl ? (
            imageError ? (
              <div className="w-full h-full flex items-center justify-center bg-gray-200 rounded-t-xl">
                <div className="text-center">
                  <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-xs text-gray-500 mt-2">이미지를 불러올 수 없습니다</p>
                </div>
              </div>
            ) : (
              <img
                src={getImageUrl(listing.mediaUrl)}
                alt={listing.title}
                className="w-full h-full object-cover rounded-t-xl"
                loading="lazy"
                decoding="async"
                style={{ imageRendering: 'auto' }}
                onError={() => setImageError(true)}
              />
            )
          ) : null}
        </div>
      ) : null}

      {/* 콘텐츠 영역 */}
      <div className={`${
        fullscreen && (listing.mediaType === 'VIDEO' || listing.mediaUrl) ? 'p-3 lg:p-4 h-[20%] flex-shrink-0 overflow-hidden'
        : fullscreen ? 'p-4 lg:p-6 flex-1 min-h-0 overflow-y-auto' 
        : isTwoRows ? 'px-1 py-1.5 lg:px-1.5 lg:py-2 flex-1 min-h-0'
        : isSingleRow ? 'p-1.5 lg:p-2 flex-1 min-h-0 overflow-hidden'
        : gridRows >= 5 ? 'px-1 py-0.5' : 'px-1 py-1'
      } flex flex-col ${
        !showImage ? 'flex-1 justify-center items-center' 
        : (fullscreen || isSingleColumnGrid) ? 'flex-1' 
        : isTwoRows ? 'flex-1 justify-center' 
        : 'flex-shrink-0'
      } min-h-0`}>
        {!showImage ? (
          // 이미지가 없을 때: 중앙 정렬된 정보 레이아웃
          <div 
            ref={contentRef}
            className="flex flex-col items-center justify-center w-full max-w-2xl"
            style={{ 
              fontSize: '100%', // 글자 크기는 유지
              gap: shouldHideImage 
                ? gridRows >= 5 
                  ? `${Math.max(0.125, fontScale * 0.25)}rem` 
                  : `${Math.max(0.25, fontScale * 0.375)}rem`
                : gridRows >= 5 ? '0.25rem' : '0.375rem',
              paddingTop: shouldHideImage 
                ? gridRows >= 5 
                  ? `${Math.max(0.0625, fontScale * 0.125)}rem` 
                  : `${Math.max(0.125, fontScale * 0.25)}rem`
                : gridRows >= 5 ? '0.125rem' : '0.25rem',
              paddingBottom: shouldHideImage 
                ? gridRows >= 5 
                  ? `${Math.max(0.0625, fontScale * 0.125)}rem` 
                  : `${Math.max(0.125, fontScale * 0.25)}rem`
                : gridRows >= 5 ? '0.125rem' : '0.25rem',
            }}
          >
            {/* 제목 */}
            <h3 
              className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'} ${fullscreen ? 'text-5xl' : 'text-sm'} break-words text-center px-0.5`}
              style={{
                lineHeight: shouldHideImage 
                  ? gridRows >= 5 
                    ? `${Math.max(1.1, 1.15 * fontScale)}` 
                    : `${Math.max(1.15, 1.2 * fontScale)}`
                  : gridRows >= 5 ? '1.15' : '1.2',
              }}
            >
              {listing.title}
            </h3>

            {/* 상세 정보 */}
            <div 
              className={`flex flex-col items-center justify-center ${isDark ? 'text-slate-300' : 'text-slate-700'} ${fullscreen ? 'text-2xl' : 'text-xs'} flex-shrink-0 w-full`}
              style={{
                gap: shouldHideImage 
                  ? gridRows >= 5 
                    ? `${Math.max(0.125, fontScale * 0.25)}rem` 
                    : `${Math.max(0.25, fontScale * 0.375)}rem`
                  : gridRows >= 5 ? '0.25rem' : '0.375rem',
              }}
            >
              {showArea && (
                <div className="flex items-center justify-center gap-0.5">
                  <AreaIcon size={fullscreen ? 'xl' : 'xs'} className={isDark ? 'text-slate-400' : 'text-slate-500'} />
                  <span>{formatArea(listing.areaSqm)}</span>
                </div>
              )}
              {showFloor && (
                <div className="flex items-center justify-center gap-0.5">
                  <BuildingIcon size={fullscreen ? 'xl' : 'xs'} className={isDark ? 'text-slate-400' : 'text-slate-500'} />
                  <span>{listing.floor}/{listing.totalFloors}층</span>
                </div>
              )}
              {showAddress && (
                <div className="flex items-center justify-center gap-0.5">
                  <LocationIcon size={fullscreen ? 'xl' : 'xs'} className={isDark ? 'text-slate-400' : 'text-slate-500'} />
                  <span className="text-center">{listing.address}</span>
                </div>
              )}
            </div>

            {/* 옵션 아이콘 */}
            {showOptions && listing.options && Object.keys(listing.options).length > 0 && (
              <div 
                className={`flex flex-wrap justify-center ${fullscreen ? 'text-xl' : 'text-xs'} flex-shrink-0`}
                style={{
                  gap: shouldHideImage 
                    ? gridRows >= 5 
                      ? `${Math.max(0.125, fontScale * 0.25)}rem` 
                      : `${Math.max(0.25, fontScale * 0.375)}rem`
                    : gridRows >= 5 ? '0.25rem' : '0.375rem',
                }}
              >
                {listing.options.parking && (
                  <span 
                    className={`rounded-full ${isDark ? 'bg-slate-700 text-slate-300' : 'bg-gray-100 text-gray-700'}`}
                    style={{
                      padding: shouldHideImage 
                        ? gridRows >= 5 
                          ? `${Math.max(0.125, fontScale * 0.25)}rem ${Math.max(0.25, fontScale * 0.375)}rem` 
                          : `${Math.max(0.25, fontScale * 0.375)}rem ${Math.max(0.375, fontScale * 0.5)}rem`
                        : gridRows >= 5 ? '0.25rem 0.375rem' : '0.375rem 0.5rem',
                    }}
                    title="주차"
                  >
                    주차
                  </span>
                )}
                {listing.options.fullOption && (
                  <span 
                    className={`rounded-full ${isDark ? 'bg-slate-700 text-slate-300' : 'bg-gray-100 text-gray-700'}`}
                    style={{
                      padding: shouldHideImage 
                        ? gridRows >= 5 
                          ? `${Math.max(0.125, fontScale * 0.25)}rem ${Math.max(0.25, fontScale * 0.375)}rem` 
                          : `${Math.max(0.25, fontScale * 0.375)}rem ${Math.max(0.375, fontScale * 0.5)}rem`
                        : gridRows >= 5 ? '0.25rem 0.375rem' : '0.375rem 0.5rem',
                    }}
                    title="풀옵션"
                  >
                    풀옵션
                  </span>
                )}
                {listing.options.pet && (
                  <span 
                    className={`rounded-full ${isDark ? 'bg-slate-700 text-slate-300' : 'bg-gray-100 text-gray-700'}`}
                    style={{
                      padding: shouldHideImage 
                        ? gridRows >= 5 
                          ? `${Math.max(0.125, fontScale * 0.25)}rem ${Math.max(0.25, fontScale * 0.375)}rem` 
                          : `${Math.max(0.25, fontScale * 0.375)}rem ${Math.max(0.375, fontScale * 0.5)}rem`
                        : gridRows >= 5 ? '0.25rem 0.375rem' : '0.375rem 0.5rem',
                    }}
                    title="반려동물"
                  >
                    반려동물
                  </span>
                )}
                {listing.options.elevator && (
                  <span 
                    className={`rounded-full ${isDark ? 'bg-slate-700 text-slate-300' : 'bg-gray-100 text-gray-700'}`}
                    style={{
                      padding: shouldHideImage 
                        ? gridRows >= 5 
                          ? `${Math.max(0.125, fontScale * 0.25)}rem ${Math.max(0.25, fontScale * 0.375)}rem` 
                          : `${Math.max(0.25, fontScale * 0.375)}rem ${Math.max(0.375, fontScale * 0.5)}rem`
                        : gridRows >= 5 ? '0.25rem 0.375rem' : '0.375rem 0.5rem',
                    }}
                    title="엘리베이터"
                  >
                    엘리베이터
                  </span>
                )}
              </div>
            )}

            {/* 배지 - 최하단 */}
            <div 
              className="flex flex-wrap justify-center flex-shrink-0 mt-auto"
              style={{
                gap: shouldHideImage 
                  ? gridRows >= 5 
                    ? `${Math.max(0.25, fontScale * 0.375)}rem` 
                    : `${Math.max(0.375, fontScale * 0.5)}rem`
                  : gridRows >= 5 ? '0.375rem' : '0.5rem',
                paddingTop: shouldHideImage 
                  ? gridRows >= 5 
                    ? `${Math.max(0.125, fontScale * 0.25)}rem` 
                    : `${Math.max(0.25, fontScale * 0.375)}rem`
                  : gridRows >= 5 ? '0.25rem' : '0.375rem',
              }}
            >
              <span 
                className={`text-white rounded-full font-medium ${fullscreen ? 'text-2xl' : 'text-xs'} flex-shrink-0`}
                style={{ 
                  backgroundColor: primaryColor,
                  padding: shouldHideImage 
                    ? gridRows >= 5 
                      ? `${Math.max(0.25, fontScale * 0.375)}rem ${Math.max(0.375, fontScale * 0.5)}rem` 
                      : `${Math.max(0.375, fontScale * 0.5)}rem ${Math.max(0.5, fontScale * 0.625)}rem`
                    : gridRows >= 5 ? '0.375rem 0.5rem' : '0.5rem 0.625rem',
                }}
              >
                {formatPropertyType(listing.propertyType)}
              </span>
              {showPrice && (
                <span 
                  className={`bg-green-500 text-white rounded-full font-medium ${fullscreen ? 'text-2xl' : 'text-xs'} flex-shrink-0`}
                  style={{
                    padding: shouldHideImage 
                      ? gridRows >= 5 
                        ? `${Math.max(0.25, fontScale * 0.375)}rem ${Math.max(0.375, fontScale * 0.5)}rem` 
                        : `${Math.max(0.375, fontScale * 0.5)}rem ${Math.max(0.5, fontScale * 0.625)}rem`
                      : gridRows >= 5 ? '0.375rem 0.5rem' : '0.5rem 0.625rem',
                  }}
                >
                  {formatPriceDisplay()}
                </span>
              )}
            </div>
          </div>
        ) : (
          // 이미지가 있을 때: 기존 레이아웃
          <>
            {fullscreen && (listing.mediaType === 'VIDEO' || listing.mediaUrl) ? (
              // 1x1 영상/이미지일 때: 좌우 배치
              <div className="flex h-full items-center">
                {/* 왼쪽: 배지, 제목 */}
                <div className="flex flex-col justify-center pr-1 flex-shrink-0">
                  <div className="flex flex-wrap gap-1 flex-shrink-0 mb-1">
                    <span 
                      className="px-2 py-1 text-white rounded-full font-medium text-sm flex-shrink-0"
                      style={{ backgroundColor: primaryColor }}
                    >
                      {formatPropertyType(listing.propertyType)}
                    </span>
                    {showPrice && (
                      <span className="px-2 py-1 bg-green-500 text-white rounded-full font-medium text-sm flex-shrink-0">
                        {formatPriceDisplay()}
                      </span>
                    )}
                  </div>
                  <h3 className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'} text-lg break-words flex-shrink-0 mb-1`}>
                    {listing.title}
                  </h3>
                </div>

                {/* 오른쪽: 상세 정보, 옵션 */}
                <div className="flex flex-col justify-center pl-1 flex-shrink-0">
                  <div className={`space-y-0.5 ${isDark ? 'text-slate-300' : 'text-slate-700'} text-sm flex-shrink-0 mb-1`}>
                    {showArea && (
                      <div className="flex items-center gap-1">
                        <AreaIcon size="sm" className={isDark ? 'text-slate-400' : 'text-slate-500'} />
                        <span>{formatArea(listing.areaSqm)}</span>
                      </div>
                    )}
                    {showFloor && (
                      <div className="flex items-center gap-1">
                        <BuildingIcon size="sm" className={isDark ? 'text-slate-400' : 'text-slate-500'} />
                        <span>{listing.floor}/{listing.totalFloors}층</span>
                      </div>
                    )}
                    {showAddress && (
                      <div className="flex items-center gap-1">
                        <LocationIcon size="sm" className={isDark ? 'text-slate-400' : 'text-slate-500'} />
                        <span className="text-xs">{listing.address}</span>
                      </div>
                    )}
                  </div>
                  {showOptions && listing.options && Object.keys(listing.options).length > 0 && (
                    <div className="flex flex-wrap gap-0.5 text-xs flex-shrink-0">
                      {listing.options.parking && (
                        <span className="px-1 py-0.5 rounded-full bg-gray-100 text-gray-700" title="주차">
                          주차
                        </span>
                      )}
                      {listing.options.fullOption && (
                        <span className="px-1 py-0.5 rounded-full bg-gray-100 text-gray-700" title="풀옵션">
                          풀옵션
                        </span>
                      )}
                      {listing.options.pet && (
                        <span className="px-1 py-0.5 rounded-full bg-gray-100 text-gray-700" title="반려동물">
                          반려동물
                        </span>
                      )}
                      {listing.options.elevator && (
                        <span className="px-1 py-0.5 rounded-full bg-gray-100 text-gray-700" title="엘리베이터">
                          엘리베이터
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              // 일반 레이아웃
              <>
                {/* 배지 */}
                <div className={`flex flex-wrap ${isTwoRows ? 'justify-center' : ''} gap-1 flex-shrink-0 ${isTwoRows ? 'mb-0.5' : 'mb-1'}`}>
                  <span 
                    className={`${isTwoRows ? 'px-2 py-0.5' : 'px-3 py-1.5'} text-white rounded-full font-medium ${fullscreen ? 'text-2xl' : isTwoRows ? 'text-sm' : 'text-base'} flex-shrink-0`}
                    style={{ backgroundColor: primaryColor }}
                  >
                    {formatPropertyType(listing.propertyType)}
                  </span>
                  {showPrice && (
                    <span className={`${isTwoRows ? 'px-2 py-0.5' : 'px-3 py-1.5'} bg-green-500 text-white rounded-full font-medium ${fullscreen ? 'text-2xl' : isTwoRows ? 'text-sm' : 'text-base'} flex-shrink-0`}>
                      {formatPriceDisplay()}
                    </span>
                  )}
                </div>

                {/* 제목 */}
                <h3 className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'} ${fullscreen ? 'text-4xl' : isTwoRows ? 'text-lg' : 'text-xl'} break-words line-clamp-2 flex-shrink-0 ${isTwoRows ? 'mb-1 text-center' : 'mb-1'}`}>
                  {listing.title}
                </h3>

                {/* 상세 정보 */}
                <div className={`${isTwoRows ? 'space-y-0.5' : 'space-y-0.5'} ${isDark ? 'text-slate-300' : 'text-slate-700'} ${fullscreen ? 'text-xl' : isTwoRows ? 'text-sm' : 'text-base'} flex-shrink-0 ${isTwoRows ? 'mb-1' : 'mb-1'} ${isTwoRows ? 'flex flex-col items-center' : ''}`}>
                  {showArea && (
                    <div className={`flex items-center ${isTwoRows ? 'justify-center' : ''} gap-1.5`}>
                      <AreaIcon size={fullscreen ? 'lg' : 'md'} className={isDark ? 'text-slate-400' : 'text-slate-500'} />
                      <span className={isTwoRows ? '' : 'truncate'}>{formatArea(listing.areaSqm)}</span>
                    </div>
                  )}
                  {showFloor && (
                    <div className={`flex items-center ${isTwoRows ? 'justify-center' : ''} gap-1.5`}>
                      <BuildingIcon size={fullscreen ? 'lg' : 'md'} className={isDark ? 'text-slate-400' : 'text-slate-500'} />
                      <span className={isTwoRows ? '' : 'truncate'}>{listing.floor}/{listing.totalFloors}층</span>
                    </div>
                  )}
                  {showAddress && (
                    <div className={`flex items-center ${isTwoRows ? 'justify-center' : ''} gap-1.5`}>
                      <LocationIcon size={fullscreen ? 'lg' : 'md'} className={isDark ? 'text-slate-400' : 'text-slate-500'} />
                      <span className={isTwoRows ? 'text-center' : 'truncate'}>{listing.address}</span>
                    </div>
                  )}
                </div>

                {/* 옵션 아이콘 */}
                {showOptions && listing.options && Object.keys(listing.options).length > 0 && (
                  <div className={`flex flex-wrap ${isTwoRows ? 'justify-center gap-1 mb-1' : 'gap-1'} ${fullscreen ? 'text-lg' : isTwoRows ? 'text-xs' : 'text-sm'} flex-shrink-0`}>
                    {listing.options.parking && (
                      <span className={`${isTwoRows ? 'px-1.5 py-0.5' : 'px-1.5 py-0.5'} rounded-full ${isDark ? 'bg-slate-700 text-slate-300' : 'bg-gray-100 text-gray-700'}`} title="주차">
                        주차
                      </span>
                    )}
                    {listing.options.fullOption && (
                      <span className={`${isTwoRows ? 'px-1.5 py-0.5' : 'px-1.5 py-0.5'} rounded-full ${isDark ? 'bg-slate-700 text-slate-300' : 'bg-gray-100 text-gray-700'}`} title="풀옵션">
                        풀옵션
                      </span>
                    )}
                    {listing.options.pet && (
                      <span className={`${isTwoRows ? 'px-1.5 py-0.5' : 'px-1.5 py-0.5'} rounded-full ${isDark ? 'bg-slate-700 text-slate-300' : 'bg-gray-100 text-gray-700'}`} title="반려동물">
                        반려동물
                      </span>
                    )}
                    {listing.options.elevator && (
                      <span className={`${isTwoRows ? 'px-1.5 py-0.5' : 'px-1.5 py-0.5'} rounded-full ${isDark ? 'bg-slate-700 text-slate-300' : 'bg-gray-100 text-gray-700'}`} title="엘리베이터">
                        엘리베이터
                      </span>
                    )}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </article>
  );
}
