'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Listing, PropertyType, TransactionType, MediaType } from '@/types';
import FileUpload from './FileUpload';
import GalleryUpload from './GalleryUpload';
import Button from '@/components/ui/Button';
import { API_BASE_URL_ABSOLUTE, isDevelopment } from '@/lib/env';

// URL 정규화 함수 (절대 URL을 상대 경로로 변환)
function normalizeUrl(url: string): string {
  if (!url || (!url.startsWith('http://') && !url.startsWith('https://'))) {
    return url;
  }

  try {
    const urlObj = new URL(url);
    const urlHost = urlObj.hostname;
    
    // localhost가 아닌 외부 도메인은 그대로 반환
    if (!urlHost.includes('localhost')) {
      // 운영 환경에서는 절대 URL 유지, 개발 환경에서는 상대 경로로 변환
      if (isDevelopment && API_BASE_URL_ABSOLUTE && !API_BASE_URL_ABSOLUTE.includes(urlHost)) {
        return urlObj.pathname;
      }
      return url;
    }
    
    // localhost URL은 개발 환경에서 상대 경로로 변환
    if (isDevelopment) {
      return urlObj.pathname;
    }
    
    return url;
  } catch {
    return url;
  }
}

interface ListingFormProps {
  listing?: Listing;
  onSubmit: (data: any) => Promise<void>;
}

export default function ListingForm({ listing, onSubmit }: ListingFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: listing?.title || '',
    description: listing?.description || '',
    propertyType: listing?.propertyType || 'APARTMENT' as PropertyType,
    transactionType: listing?.transactionType || 'SALE' as TransactionType,
    salePrice: listing?.salePrice || 0,
    deposit: listing?.deposit || 0,
    monthlyRent: listing?.monthlyRent || 0,
    maintenanceFee: listing?.maintenanceFee || 0,
    areaSqm: listing?.areaSqm || 0,
    supplyAreaSqm: listing?.supplyAreaSqm || 0,
    floor: listing?.floor || 1,
    totalFloors: listing?.totalFloors || 1,
    address: listing?.address || '',
    addressDetail: listing?.addressDetail || '',
    latitude: listing?.latitude || 0,
    longitude: listing?.longitude || 0,
    mediaType: listing?.mediaType || 'IMAGE' as MediaType,
    mediaUrl: listing?.mediaUrl || '',
    thumbnailUrl: listing?.thumbnailUrl || '',
    additionalImages: listing?.additionalImages || [],
    options: listing?.options || {
      parking: false,
      fullOption: false,
      pet: false,
      elevator: false,
    },
    isActive: listing?.isActive ?? true,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;

    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      if (name.startsWith('options.')) {
        const optionKey = name.split('.')[1];
        setFormData({
          ...formData,
          options: {
            ...formData.options,
            [optionKey]: checked,
          },
        });
      } else {
        setFormData({ ...formData, [name]: checked });
      }
    } else if (type === 'number') {
      setFormData({ ...formData, [name]: parseFloat(value) || 0 });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 데이터 정리
      const submitData = { ...formData };
      
      // 빈 문자열을 undefined로 변환
      Object.keys(submitData).forEach((key) => {
        const typedKey = key as keyof typeof submitData;
        const value = submitData[typedKey];
        if (value === '' || value === null) {
          (submitData as any)[typedKey] = undefined;
        }
      });

      // 숫자 필드 정리 (0은 제거)
      if (submitData.salePrice === 0) delete (submitData as any).salePrice;
      if (submitData.deposit === 0) delete (submitData as any).deposit;
      if (submitData.monthlyRent === 0) delete (submitData as any).monthlyRent;
      if (submitData.maintenanceFee === 0) delete (submitData as any).maintenanceFee;
      if (submitData.supplyAreaSqm === 0) delete (submitData as any).supplyAreaSqm;
      if (submitData.totalFloors === 0) delete (submitData as any).totalFloors;

      // mediaUrl이 절대 URL인 경우 상대 경로로 변환 (환경 변수 기반)
      if (submitData.mediaUrl) {
        submitData.mediaUrl = normalizeUrl(submitData.mediaUrl);
      }
      if (submitData.thumbnailUrl) {
        submitData.thumbnailUrl = normalizeUrl(submitData.thumbnailUrl);
      }

      // additionalImages도 상대 경로로 변환
      if (submitData.additionalImages && Array.isArray(submitData.additionalImages)) {
        submitData.additionalImages = submitData.additionalImages.map((url: string) => normalizeUrl(url));
      }

      console.log('저장할 데이터:', submitData);

      await onSubmit(submitData);
      router.push('/admin/listings');
    } catch (error: any) {
      console.error('저장 에러:', error);
      const errorMessage = error.response?.data?.error?.message 
        || error.response?.data?.message 
        || error.response?.data?.error
        || error.message 
        || '저장에 실패했습니다.';
      alert(`저장 실패: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">기본 정보</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              정보 제목 * (20글자 이내)
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              maxLength={20}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="예: 강남역 도보 5분 신축 오피스텔 (20글자 이내)"
            />
            {formData.title && (
              <p className="mt-1 text-xs text-gray-500 text-right">
                {formData.title.length}/20 글자
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              상세 설명
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="정보에 대한 상세 설명을 입력하세요"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              정보 유형 *
            </label>
            <select
              name="propertyType"
              value={formData.propertyType}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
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
              거래 유형 *
            </label>
            <select
              name="transactionType"
              value={formData.transactionType}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="SALE">매매</option>
              <option value="JEONSE">전세</option>
              <option value="MONTHLY_RENT">월세</option>
              <option value="SHORT_RENT">단기임대</option>
            </select>
          </div>
        </div>
      </div>

      {/* Price Information */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">가격 정보</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {formData.transactionType === 'SALE' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                매매가 (원) *
              </label>
              <input
                type="number"
                name="salePrice"
                value={formData.salePrice}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
          )}

          {(formData.transactionType === 'JEONSE' || formData.transactionType === 'MONTHLY_RENT') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                보증금 (원) *
              </label>
              <input
                type="number"
                name="deposit"
                value={formData.deposit}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
          )}

          {formData.transactionType === 'MONTHLY_RENT' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                월세 (원) *
              </label>
              <input
                type="number"
                name="monthlyRent"
                value={formData.monthlyRent}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              관리비 (원)
            </label>
            <input
              type="number"
              name="maintenanceFee"
              value={formData.maintenanceFee}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>
        </div>
      </div>

      {/* Area & Floor Information */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">면적 및 층수</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              전용면적 (㎡) *
            </label>
            <input
              type="number"
              name="areaSqm"
              value={formData.areaSqm}
              onChange={handleChange}
              required
              step="0.01"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              약 {(formData.areaSqm / 3.3058).toFixed(2)}평
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              공급면적 (㎡)
            </label>
            <input
              type="number"
              name="supplyAreaSqm"
              value={formData.supplyAreaSqm}
              onChange={handleChange}
              step="0.01"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              해당 층 *
            </label>
            <input
              type="number"
              name="floor"
              value={formData.floor}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              전체 층수
            </label>
            <input
              type="number"
              name="totalFloors"
              value={formData.totalFloors}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>
        </div>
      </div>

      {/* Location */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">위치 정보</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              주소 * <span className="text-xs text-gray-500 font-normal">(20글자 이내)</span>
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
              maxLength={20}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="서울시 강남구 역삼동 (20글자 이내)"
            />
            {formData.address.length > 0 && (
              <p className="mt-1 text-xs text-gray-500">
                {formData.address.length}/20 글자
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              상세 주소
            </label>
            <input
              type="text"
              name="addressDetail"
              value={formData.addressDetail}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="101동 202호"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              위도
            </label>
            <input
              type="number"
              name="latitude"
              value={formData.latitude}
              onChange={handleChange}
              step="0.000001"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              경도
            </label>
            <input
              type="number"
              name="longitude"
              value={formData.longitude}
              onChange={handleChange}
              step="0.000001"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>
        </div>
      </div>

      {/* Media */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">미디어</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              미디어 타입
            </label>
            <select
              name="mediaType"
              value={formData.mediaType}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="IMAGE">이미지</option>
              <option value="VIDEO">비디오</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {formData.mediaType === 'IMAGE' ? '이미지' : '동영상'} 업로드
            </label>
            <FileUpload
              type={formData.mediaType === 'IMAGE' ? 'image' : 'video'}
              onUploadComplete={(url, thumbnailUrl) => {
                setFormData({
                  ...formData,
                  mediaUrl: url,
                  thumbnailUrl: thumbnailUrl || url,
                });
              }}
              currentUrl={formData.mediaUrl}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              또는 미디어 URL 직접 입력
            </label>
            <input
              type="text"
              name="mediaUrl"
              value={formData.mediaUrl}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="/uploads/images/xxx.jpg 또는 https://example.com/image.jpg"
            />
            <p className="text-xs text-gray-500 mt-1">
              파일 업로드를 사용하지 않는 경우 직접 URL을 입력하세요
            </p>
          </div>
        </div>
      </div>

      {/* Gallery Images */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">갤러리 이미지</h2>
        <GalleryUpload
          images={formData.additionalImages}
          onImagesChange={(images) => {
            setFormData({
              ...formData,
              additionalImages: images,
            });
          }}
        />
      </div>

      {/* Options */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">옵션</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="options.parking"
              checked={formData.options.parking}
              onChange={handleChange}
              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">주차 가능</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="options.fullOption"
              checked={formData.options.fullOption}
              onChange={handleChange}
              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">풀옵션</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="options.pet"
              checked={formData.options.pet}
              onChange={handleChange}
              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">반려동물</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="options.elevator"
              checked={formData.options.elevator}
              onChange={handleChange}
              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">엘리베이터</span>
          </label>
        </div>
      </div>

      {/* Status */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">상태</h2>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            name="isActive"
            checked={formData.isActive}
            onChange={handleChange}
            className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-sm text-gray-700">활성화</span>
        </label>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-4">
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
        >
          취소
        </Button>
        <Button
          type="submit"
          disabled={loading}
        >
          {loading ? '저장 중...' : '저장'}
        </Button>
      </div>
    </form>
  );
}
