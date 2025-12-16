'use client';

import { useState, useEffect } from 'react';
import { getImageUrl } from '@/lib/imageUtils';
import { ArrowLeftIcon } from '@/components/icons/Icons';
import IconButton from '@/components/ui/IconButton';

interface ImageGalleryProps {
  images: string[];
  mainImage?: string;
  title?: string;
}

export default function ImageGallery({ images, mainImage, title }: ImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageErrors, setImageErrors] = useState<Set<number>>(new Set());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  // mainImage가 있으면 첫 번째로 추가
  const allImages = mainImage 
    ? [mainImage, ...images.filter(img => img !== mainImage)]
    : images;

  useEffect(() => {
    if (isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isFullscreen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isFullscreen) return;
      
      if (e.key === 'ArrowLeft') {
        handlePrevious();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, selectedIndex]);

  const handlePrevious = () => {
    setSelectedIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) {
      handleNext();
    } else if (isRightSwipe) {
      handlePrevious();
    }
  };

  if (allImages.length === 0) {
    return null;
  }

  return (
    <>
      {/* 썸네일 갤러리 */}
      <div className="space-y-4">
        {/* 메인 이미지 */}
        <div 
          className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gray-200 cursor-pointer group"
          onClick={() => setIsFullscreen(true)}
        >
          {imageErrors.has(selectedIndex) ? (
            <div className="w-full h-full flex items-center justify-center bg-gray-200">
              <div className="text-center">
                <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-sm text-gray-500 mt-2">이미지를 불러올 수 없습니다</p>
              </div>
            </div>
          ) : (
            <img
              src={getImageUrl(allImages[selectedIndex])}
              alt={title || `이미지 ${selectedIndex + 1}`}
              className="w-full h-full object-cover transition-transform group-hover:scale-105"
              loading="eager"
              decoding="async"
              onError={() => setImageErrors(prev => new Set(prev).add(selectedIndex))}
            />
          )}
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity flex items-center justify-center">
            <div className="opacity-0 group-hover:opacity-100 text-white text-sm font-medium bg-black bg-opacity-50 px-4 py-2 rounded-lg">
              클릭하여 확대
            </div>
          </div>
          {allImages.length > 1 && (
            <div className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
              {selectedIndex + 1} / {allImages.length}
          </div>
          )}
        </div>

        {/* 썸네일 목록 */}
        {allImages.length > 1 && (
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {allImages.map((image, index) => (
              <div
                key={index}
                className={`
                  aspect-square relative overflow-hidden rounded-lg cursor-pointer border-2 transition-all
                  ${index === selectedIndex 
                    ? 'border-blue-500 ring-2 ring-blue-200' 
                    : 'border-transparent hover:border-gray-300'
                  }
                `}
                onClick={() => setSelectedIndex(index)}
              >
                {imageErrors.has(index) ? (
                  <div className="w-full h-full flex items-center justify-center bg-gray-200">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                ) : (
                  <img
                    src={getImageUrl(image)}
                    alt={`${title || '이미지'} 썸네일 ${index + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                    onError={() => setImageErrors(prev => new Set(prev).add(index))}
                  />
                )}
                {index === selectedIndex && (
                  <div className="absolute inset-0 bg-blue-500 bg-opacity-20" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 전체 화면 갤러리 */}
      {isFullscreen && (
        <div 
          className="fixed inset-0 z-50 bg-black flex items-center justify-center"
          onClick={() => setIsFullscreen(false)}
        >
          {/* 닫기 버튼 */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsFullscreen(false);
            }}
            className="absolute top-4 right-4 z-10 text-white hover:text-gray-300 transition-colors"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* 이미지 컨테이너 */}
          <div 
            className="relative w-full h-full flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {/* 이전 버튼 */}
            {allImages.length > 1 && (
              <IconButton
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrevious();
                }}
                className="absolute left-4 text-white hover:bg-white hover:bg-opacity-20 z-10"
              >
                <ArrowLeftIcon size="lg" />
              </IconButton>
            )}

            {/* 메인 이미지 */}
            <div className="max-w-full max-h-full">
              <img
                src={getImageUrl(allImages[selectedIndex])}
                alt={title || `이미지 ${selectedIndex + 1}`}
                className="max-w-full max-h-[90vh] object-contain"
              />
            </div>

            {/* 다음 버튼 */}
            {allImages.length > 1 && (
              <IconButton
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="absolute right-4 text-white hover:bg-white hover:bg-opacity-20 z-10 rotate-180"
              >
                <ArrowLeftIcon size="lg" />
              </IconButton>
            )}

            {/* 인디케이터 */}
            {allImages.length > 1 && (
              <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
                {allImages.map((_, index) => (
                  <button
                    key={index}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedIndex(index);
                    }}
                    className={`
                      w-2 h-2 rounded-full transition-all
                      ${index === selectedIndex 
                        ? 'bg-white w-8' 
                        : 'bg-white bg-opacity-50 hover:bg-opacity-75'
                      }
                    `}
                  />
                ))}
              </div>
            )}

            {/* 이미지 카운터 */}
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 text-white text-lg font-medium bg-black bg-opacity-50 px-4 py-2 rounded-full z-10">
              {selectedIndex + 1} / {allImages.length}
            </div>
          </div>
        </div>
      )}
    </>
  );
}


