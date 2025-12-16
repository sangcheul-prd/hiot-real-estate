'use client';

import { useState, useRef, useEffect } from 'react';
import { api } from '@/lib/api';
import { getImageUrl } from '@/lib/imageUtils';
import Button from '@/components/ui/Button';

interface FileUploadProps {
  type: 'image' | 'video';
  onUploadComplete: (url: string, thumbnailUrl?: string) => void;
  currentUrl?: string;
}

export default function FileUpload({ type, onUploadComplete, currentUrl }: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentUrl ? getImageUrl(currentUrl) : null);
  const [imageError, setImageError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // currentUrl이 변경되면 preview 업데이트
  useEffect(() => {
    if (currentUrl) {
      setPreview(getImageUrl(currentUrl));
      setImageError(false); // URL 변경 시 에러 상태 초기화
    } else {
      setPreview(null);
      setImageError(false);
    }
  }, [currentUrl]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 미리보기 생성
    if (type === 'image') {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);

      const { data } = await api.post('/upload/media', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // 백엔드에서 반환된 URL은 이미 상대 경로이므로 그대로 사용
      // getImageUrl 함수가 자동으로 처리함
      const mediaUrl = data.url || '';
      const thumbnailUrl = data.thumbnailUrl || mediaUrl;

      onUploadComplete(mediaUrl, thumbnailUrl);
      setPreview(mediaUrl);
    } catch (error: any) {
      alert(error.response?.data?.error?.message || '파일 업로드에 실패했습니다.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      {preview && (
        <div className="relative">
          {type === 'image' ? (
            <>
              <img
                src={preview}
                alt="Preview"
                className={`w-full h-64 object-cover rounded-lg border border-gray-300 ${imageError ? 'hidden' : ''}`}
                loading="lazy"
                decoding="async"
                onError={() => {
                  setImageError(true);
                }}
                onLoad={() => {
                  setImageError(false);
                }}
              />
              {imageError && (
                <div className="w-full h-64 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-center p-4">
                  <svg
                    className="w-12 h-12 text-gray-400 mb-2"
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
                  <p className="text-sm font-medium text-gray-600 mb-1">이미지를 확인할 수 없습니다</p>
                  <p className="text-xs text-gray-500">URL이 올바른지 확인하거나 다른 이미지를 사용해주세요</p>
                </div>
              )}
            </>
          ) : (
            <video
              src={preview}
              controls
              className="w-full h-64 object-cover rounded-lg border border-gray-300"
              onError={() => {
                setImageError(true);
              }}
            />
          )}
        </div>
      )}

      <div>
        <input
          ref={fileInputRef}
          type="file"
          accept={type === 'image' ? 'image/*' : 'video/*'}
          onChange={handleFileSelect}
          className="hidden"
        />
        <Button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          size="md"
        >
          {uploading ? '업로드 중...' : preview ? '파일 변경' : `${type === 'image' ? '이미지' : '동영상'} 업로드`}
        </Button>
      </div>

      {type === 'image' && (
        <p className="text-xs text-gray-500">
          지원 형식: JPG, PNG, WebP, GIF (최대 10MB)
        </p>
      )}
      {type === 'video' && (
        <p className="text-xs text-gray-500">
          지원 형식: MP4, WebM (최대 100MB)
        </p>
      )}
    </div>
  );
}



