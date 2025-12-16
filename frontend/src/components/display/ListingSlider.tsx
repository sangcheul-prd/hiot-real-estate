'use client';

import { useEffect, useState, useRef } from 'react';
import { Listing } from '@/types';
import ListingCard from './ListingCard';

interface ListingSliderProps {
  listings: Listing[];
  gridCols: number;
  gridRows: number;
  theme: 'LIGHT' | 'DARK';
  primaryColor: string;
  autoRotateInterval?: number; // 초 단위, 0이면 비활성
  isDark: boolean;
  showPrice?: boolean;
  showArea?: boolean;
  showFloor?: boolean;
  showAddress?: boolean;
  showOptions?: boolean;
  showMedia?: boolean;
}

export default function ListingSlider({
  listings,
  gridCols,
  gridRows,
  theme,
  primaryColor,
  autoRotateInterval,
  isDark,
  showPrice = true,
  showArea = true,
  showFloor = true,
  showAddress = true,
  showOptions = true,
  showMedia = true,
}: ListingSliderProps) {
  // ============================================
  // 슬라이더 페이지네이션
  // ============================================
  // listings는 백엔드에서 displayOrder ASC로 정렬된 순서
  // 한 페이지에 gridCols * gridRows 개의 정보 표시
  const itemsPerPage = gridCols * gridRows; // 한 페이지에 표시할 정보 수 (최대 25개)
  const totalPages = Math.ceil(listings.length / itemsPerPage);
  const [currentPage, setCurrentPage] = useState(0);
  const videoDurationsRef = useRef<Map<string, number>>(new Map()); // listingId -> duration (초)

  // 현재 페이지의 정보들 (displayOrder 순서 유지)
  const startIndex = currentPage * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentListings = listings.slice(startIndex, endIndex);

  // 현재 페이지의 비디오들 중 가장 긴 duration 찾기
  const getMaxVideoDuration = () => {
    let maxDuration = 0;
    currentListings.forEach((listing) => {
      if (listing.mediaType === 'VIDEO' && listing.mediaUrl) {
        const duration = videoDurationsRef.current.get(listing.id);
        if (duration && duration > maxDuration) {
          maxDuration = duration;
        }
      }
    });
    return maxDuration;
  };

  // 비디오 duration 업데이트 핸들러
  const handleVideoDuration = (listingId: string, duration: number) => {
    videoDurationsRef.current.set(listingId, duration);
  };

  // 자동 슬라이드
  useEffect(() => {
    if (!autoRotateInterval || autoRotateInterval <= 0 || totalPages <= 1) return;

    let interval: NodeJS.Timeout | null = null;

    // 비디오 duration이 업데이트될 때마다 재계산하기 위해 약간의 지연을 둠
    const timeoutId = setTimeout(() => {
      const maxVideoDuration = getMaxVideoDuration();
      const intervalTime = maxVideoDuration > autoRotateInterval 
        ? maxVideoDuration * 1000 
        : autoRotateInterval * 1000;

      interval = setInterval(() => {
        setCurrentPage((prev) => (prev + 1) % totalPages);
      }, intervalTime);
    }, 500); // 비디오 메타데이터 로딩 대기

    return () => {
      clearTimeout(timeoutId);
      if (interval) clearInterval(interval);
    };
  }, [autoRotateInterval, totalPages, currentPage, startIndex, endIndex]);

  // 빈 슬롯 채우기
  const emptySlots = itemsPerPage - currentListings.length;

  // 1x1 그리드 감지
  const isSingleGrid = gridCols === 1 && gridRows === 1;

  return (
    <div className="relative flex-1 min-h-0">
      {/* ============================================
          슬라이드 그리드 컨테이너
          ============================================
          현재 페이지의 정보들을 그리드로 배치
          displayOrder 순서대로 row-major order로 배치됨
      */}
      <div
        className={`grid h-full transition-opacity duration-500 ${
          isSingleGrid ? '' : 'gap-2 lg:gap-4'
        }`}
        style={{
          gridTemplateColumns: `repeat(${gridCols}, 1fr)`, // 열(가로) 개수
          gridTemplateRows: `repeat(${gridRows}, 1fr)`,     // 행(세로) 개수
        }}
      >
        {currentListings.map((listing) => (
          <ListingCard
            key={listing.id}
            listing={listing}
            theme={theme}
            primaryColor={primaryColor}
            gridRows={gridRows}
            fullscreen={isSingleGrid}
            showPrice={showPrice}
            showArea={showArea}
            showFloor={showFloor}
            showAddress={showAddress}
            showOptions={showOptions}
            showMedia={showMedia}
            onVideoDuration={handleVideoDuration}
          />
        ))}

        {/* 빈 슬롯 채우기 */}
        {Array.from({ length: emptySlots }).map((_, index) => (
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

    </div>
  );
}

