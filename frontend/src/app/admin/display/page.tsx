'use client';

import { useEffect, useState } from 'react';
import { displayApi } from '@/lib/api';
import { DisplaySetting } from '@/types';
import { useAuthStore } from '@/store/authStore';
import DraggableListings from '@/components/admin/DraggableListings';
import Button from '@/components/ui/Button';
import IconButton from '@/components/ui/IconButton';
import { CopyIcon } from '@/components/icons/Icons';

export default function DisplaySettingsPage() {
  const { user } = useAuthStore();
  const [settings, setSettings] = useState<DisplaySetting | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // tenantId 가져오기 (user 또는 settings에서)
  const tenantId = user?.tenantId || settings?.tenantId;

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const { data } = await displayApi.getSettings();
      setSettings(data);
    } catch (error) {
      console.error('Failed to fetch display settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPhoneNumber = (value: string) => {
    // 숫자만 추출
    const numbers = value.replace(/[^\d]/g, '');
    
    // 길이에 따라 포맷팅
    if (numbers.length <= 3) {
      return numbers;
    } else if (numbers.length <= 7) {
      return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    } else if (numbers.length <= 11) {
      return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7)}`;
    } else {
      return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    // settings는 이미 컴포넌트 상단에서 null 체크를 했으므로 불필요하지만, 타입 안전성을 위해 유지
    if (!settings) return;

    const { name, value, type } = e.target;

    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setSettings({ ...settings, [name]: checked });
    } else if (type === 'number') {
      setSettings({ ...settings, [name]: parseInt(value) || 0 });
    } else if (name === 'contactPhone') {
      // 전화번호 필드인 경우 자동 포맷팅
      const formatted = formatPhoneNumber(value);
      setSettings({ ...settings, [name]: formatted });
    } else {
      setSettings({ ...settings, [name]: value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    setSaving(true);
    try {
      const { data } = await displayApi.updateSettings(settings);
      setSettings(data);
      alert('설정이 저장되었습니다.');
    } catch (error: any) {
      alert(error.response?.data?.error?.message || '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-xl text-gray-600">로딩 중...</div>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-xl text-gray-600">설정을 불러올 수 없습니다.</div>
      </div>
    );
  }

  return (
    <main className="space-y-4 lg:space-y-6">
      <header>
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">디스플레이 설정</h1>
        <p className="text-gray-600 mt-2 text-sm lg:text-base">정보 디스플레이 화면 설정을 관리하세요</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4 lg:space-y-6" aria-label="디스플레이 설정 폼">
        {/* Header Settings */}
        <section className="bg-white rounded-xl shadow-md p-4 lg:p-6">
          <h2 className="text-lg lg:text-xl font-bold text-gray-900 mb-4">헤더 설정</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="headerText" className="block text-sm font-medium text-gray-700 mb-2">
                상단 헤더 텍스트
              </label>
              <input
                type="text"
                id="headerText"
                name="headerText"
                value={settings.headerText || ''}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="디스플레이 상단에 표시될 텍스트를 입력하세요"
              />
              <p className="text-xs text-gray-500 mt-1">
                비어있으면 계정명이 표시됩니다.
              </p>
            </div>
            <div>
              <label htmlFor="contactPhone" className="block text-sm font-medium text-gray-700 mb-2">
                문의 연락처
              </label>
              <input
                type="tel"
                id="contactPhone"
                name="contactPhone"
                value={settings.contactPhone || ''}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="010-1234-5678"
                maxLength={20}
              />
              <p className="text-xs text-gray-500 mt-1">
                디스플레이 화면 하단에 표시될 문의 연락처입니다.
              </p>
            </div>
          </div>
        </section>

        {/* Layout Settings */}
        <section className="bg-white rounded-xl shadow-md p-4 lg:p-6">
          <h2 className="text-lg lg:text-xl font-bold text-gray-900 mb-4">레이아웃 설정</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                그리드 열 수 (최대 5)
              </label>
              <input
                type="number"
                name="gridCols"
                value={settings.gridCols}
                onChange={handleChange}
                min="1"
                max="5"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
              <p className="text-xs text-gray-500 mt-1">
                1x1로 설정하면 풀스크린 모드처럼 표시됩니다. 최대 개수를 넘어가면 슬라이드 형식으로 전환됩니다.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                그리드 행 수 (최대 5)
              </label>
              <input
                type="number"
                name="gridRows"
                value={settings.gridRows}
                onChange={handleChange}
                min="1"
                max="5"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
              <p className="text-xs text-gray-500 mt-1">
                1x1로 설정하면 풀스크린 모드처럼 표시됩니다. 최대 개수를 넘어가면 슬라이드 형식으로 전환됩니다.
              </p>
            </div>
          </div>
        </section>

        {/* Theme Settings */}
        <section className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">테마 설정</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                테마
              </label>
              <select
                name="theme"
                value={settings.theme}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="LIGHT">라이트</option>
                <option value="DARK">다크</option>
                <option value="AUTO">자동</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                {settings.theme === 'AUTO' 
                  ? '시스템의 다크 모드 설정에 따라 자동으로 라이트/다크 모드가 전환됩니다. 사용자의 OS 설정을 따릅니다.'
                  : settings.theme === 'LIGHT'
                  ? '밝은 테마로 표시됩니다.'
                  : '어두운 테마로 표시됩니다.'}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                강조 색상
              </label>
              <input
                type="color"
                name="primaryColor"
                value={settings.primaryColor}
                onChange={handleChange}
                className="w-full h-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
              <p className="text-xs text-gray-500 mt-1">
                정보 유형 배지에 사용되는 색상입니다.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                배경 색상
              </label>
              <input
                type="color"
                name="backgroundColor"
                value={settings.backgroundColor}
                onChange={handleChange}
                className="w-full h-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
          </div>
        </section>

        {/* Display Options */}
        <section className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">표시 옵션</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="showPrice"
                checked={settings.showPrice}
                onChange={handleChange}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">가격 표시</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="showArea"
                checked={settings.showArea}
                onChange={handleChange}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">면적 표시</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="showFloor"
                checked={settings.showFloor}
                onChange={handleChange}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">층수 표시</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="showAddress"
                checked={settings.showAddress}
                onChange={handleChange}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">주소 표시</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="showOptions"
                checked={settings.showOptions}
                onChange={handleChange}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">옵션 표시</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="videoPriority"
                checked={settings.videoPriority}
                onChange={handleChange}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">비디오 우선 표시</span>
            </label>
          </div>
        </section>

        {/* Rotation Settings */}
        <section className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">자동 회전 설정</h2>
          <div className="max-w-md">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              자동 회전 간격 (초)
            </label>
            <input
              type="number"
              name="autoRotateInterval"
              value={settings.autoRotateInterval}
              onChange={handleChange}
              min="0"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              정보가 최대 개수를 넘어 슬라이드 형식으로 표시될 때, 설정한 시간(초)마다 자동으로 다음 페이지로 전환됩니다. 0으로 설정하면 자동 회전이 비활성화됩니다.
            </p>
          </div>
        </section>

        {/* Preview */}
        <section className="bg-white rounded-xl shadow-md p-4 lg:p-6">
          <h2 className="text-lg lg:text-xl font-bold text-gray-900 mb-4">디스플레이 URL</h2>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-2">디스플레이 화면 접속 주소:</p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              {tenantId ? (
                <>
                  <code className="text-xs sm:text-sm font-mono text-blue-600 break-all">
                    {typeof window !== 'undefined'
                      ? `${window.location.origin}/display/${tenantId}`
                      : `/display/${tenantId}`}
                  </code>
                  <IconButton
                    type="button"
                    onClick={() => {
                      const url = typeof window !== 'undefined'
                        ? `${window.location.origin}/display/${tenantId}`
                        : `/display/${tenantId}`;
                      navigator.clipboard.writeText(url);
                      alert('URL이 클립보드에 복사되었습니다.');
                    }}
                    variant="primary"
                    size="sm"
                    className="sm:ml-auto"
                    title="URL 복사"
                  >
                    <CopyIcon size="sm" />
                  </IconButton>
                </>
              ) : (
                <p className="text-sm text-gray-500">로딩 중...</p>
              )}
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="flex items-center justify-end gap-4">
          <Button
            type="submit"
            disabled={saving}
            size="md"
          >
            {saving ? '저장 중...' : '설정 저장'}
          </Button>
        </div>
      </form>

      {/* 정보 순서 관리 */}
      <section className="mt-8" aria-label="정보 순서 관리">
        <DraggableListings />
      </section>
    </main>
  );
}
