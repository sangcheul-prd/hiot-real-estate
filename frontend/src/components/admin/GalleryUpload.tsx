'use client';

import { useState, useRef } from 'react';
import { api } from '@/lib/api';
import { getImageUrl } from '@/lib/imageUtils';
import Button from '@/components/ui/Button';
import IconButton from '@/components/ui/IconButton';
import { TrashIcon } from '@/components/icons/Icons';

interface GalleryUploadProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
}

export default function GalleryUpload({ images, onImagesChange }: GalleryUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [imageErrors, setImageErrors] = useState<Set<number>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);

    try {
      const uploadPromises = files.map(async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', 'image');

        const { data } = await api.post('/upload/media', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        // ngrok 환경 대응: 상대 경로를 그대로 사용 (getImageUrl이 처리)
        // 절대 URL로 변환하지 않고 상대 경로 그대로 반환
        return data.url;
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      onImagesChange([...images, ...uploadedUrls]);
    } catch (error: any) {
      alert(error.response?.data?.error?.message || '파일 업로드에 실패했습니다.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    onImagesChange(newImages);
  };

  const handleReorder = (fromIndex: number, toIndex: number) => {
    const newImages = [...images];
    const [removed] = newImages.splice(fromIndex, 1);
    newImages.splice(toIndex, 0, removed);
    onImagesChange(newImages);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          갤러리 이미지
        </label>
        <p className="text-xs text-gray-500 mb-4">
          여러 이미지를 선택하여 업로드할 수 있습니다. 드래그하여 순서를 변경할 수 있습니다.
        </p>

        {/* 이미지 그리드 */}
        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-4">
            {images.map((imageUrl, index) => (
              <div
                key={index}
                className="relative group aspect-square rounded-lg overflow-hidden border-2 border-gray-200 bg-gray-100"
              >
                {!imageErrors.has(index) ? (
                  <img
                    src={getImageUrl(imageUrl)}
                    alt={`갤러리 이미지 ${index + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                    onError={() => {
                      setImageErrors(prev => new Set(prev).add(index));
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-center p-2 bg-gray-50">
                    <svg
                      className="w-8 h-8 text-gray-400 mb-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <p className="text-xs font-medium text-gray-600 mb-0.5">이미지 확인 불가</p>
                    <p className="text-[10px] text-gray-500 leading-tight">URL을 확인해주세요</p>
                  </div>
                )}
                
                {/* 삭제 버튼 */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-opacity flex items-center justify-center">
                  <IconButton
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      handleRemove(index);
                      setImageErrors(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(index);
                        return newSet;
                      });
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <TrashIcon size="sm" />
                  </IconButton>
                </div>

                {/* 순서 표시 */}
                <div className="absolute top-2 left-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                  {index + 1}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 업로드 버튼 */}
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />
          <Button
            type="button"
            variant="secondary"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            size="md"
          >
            {uploading ? '업로드 중...' : images.length > 0 ? '이미지 추가' : '이미지 업로드'}
          </Button>
        </div>

        <p className="text-xs text-gray-500 mt-2">
          지원 형식: JPG, PNG, WebP, GIF (최대 20MB, 여러 파일 선택 가능)
        </p>
      </div>
    </div>
  );
}


