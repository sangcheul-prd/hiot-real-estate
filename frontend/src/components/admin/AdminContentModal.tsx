'use client';

import { useState, useEffect } from 'react';
import { adminContentApi, uploadApi } from '@/lib/api';
import Button from '@/components/ui/Button';

interface AdminContentModalProps {
  userId: string;
  userName: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface ImageItem {
  id?: string;
  imageUrl: string;
  displayOrder: number;
  file?: File;
}

export default function AdminContentModal({
  userId,
  userName,
  isOpen,
  onClose,
  onSuccess,
}: AdminContentModalProps) {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchContent();
    }
  }, [isOpen, userId]);

  const fetchContent = async () => {
    try {
      setLoading(true);
      const { data } = await adminContentApi.getByUserId(userId);
      if (data.images) {
        setImages(data.images.map((img: any) => ({
          id: img.id,
          imageUrl: img.imageUrl,
          displayOrder: img.displayOrder,
        })));
      } else {
        setImages([]);
      }
      setYoutubeUrl(data.video?.youtubeUrl || '');
    } catch (error) {
      console.error('Failed to fetch content:', error);
      setImages([]);
      setYoutubeUrl('');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newImages: ImageItem[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setUploading(i);
      try {
        const { data } = await uploadApi.uploadMedia(file, 'image');
        newImages.push({
          imageUrl: data.url,
          displayOrder: images.length + newImages.length,
        });
      } catch (error) {
        console.error('Failed to upload image:', error);
        alert('이미지 업로드에 실패했습니다.');
      } finally {
        setUploading(null);
      }
    }
    setImages([...images, ...newImages]);
    e.target.value = '';
  };

  const handleImageRemove = (index: number) => {
    setImages(images.filter((_, i) => i !== index).map((img, i) => ({
      ...img,
      displayOrder: i,
    })));
  };

  const handleImageOrderChange = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === images.length - 1) return;

    const newImages = [...images];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newImages[index], newImages[targetIndex]] = [newImages[targetIndex], newImages[index]];
    setImages(newImages.map((img, i) => ({ ...img, displayOrder: i })));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const imageData = images.map((img, index) => ({
        imageUrl: img.imageUrl,
        displayOrder: index,
      }));

      await adminContentApi.update(userId, {
        images: imageData,
        youtubeUrl: youtubeUrl || undefined,
      });

      alert('콘텐츠가 저장되었습니다.');
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Failed to save content:', error);
      alert(error.response?.data?.message || '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              콘텐츠 관리 - {userName}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-gray-600">로딩 중...</div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 이미지 업로드 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  이미지 (여러 개 선택 가능)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  disabled={uploading !== null}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                {uploading !== null && (
                  <p className="text-sm text-gray-500 mt-2">업로드 중... ({uploading + 1}/{images.length + 1})</p>
                )}

                {/* 이미지 목록 */}
                {images.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                    {images.map((image, index) => (
                      <div key={index} className="relative group">
                        <div className="aspect-video relative rounded-lg overflow-hidden bg-gray-100">
                          <img
                            src={image.imageUrl}
                            alt={`Image ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleImageRemove(index)}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                        <div className="mt-2 flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleImageOrderChange(index, 'up')}
                            disabled={index === 0}
                            className="px-2 py-1 text-xs bg-gray-100 rounded disabled:opacity-50"
                          >
                            ↑
                          </button>
                          <span className="text-xs text-gray-600">순서: {index + 1}</span>
                          <button
                            type="button"
                            onClick={() => handleImageOrderChange(index, 'down')}
                            disabled={index === images.length - 1}
                            className="px-2 py-1 text-xs bg-gray-100 rounded disabled:opacity-50"
                          >
                            ↓
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 유튜브 링크 */}
              <div>
                <label htmlFor="youtubeUrl" className="block text-sm font-medium text-gray-700 mb-2">
                  유튜브 동영상 링크
                </label>
                <input
                  type="url"
                  id="youtubeUrl"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  유튜브 동영상 URL을 입력하세요.
                </p>
              </div>

              {/* 버튼 */}
              <div className="flex items-center justify-end gap-4 pt-4 border-t">
                <Button
                  type="button"
                  onClick={onClose}
                  variant="secondary"
                >
                  취소
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                >
                  {saving ? '저장 중...' : '저장'}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}


