/**
 * 이미지 URL을 백엔드 서버 URL로 변환
 * 환경 변수에 따라 자동으로 개발/운영 환경에 맞게 처리합니다.
 */
import { API_BASE_URL_ABSOLUTE, isDevelopment } from './env';

export function getImageUrl(url?: string | null): string {
  if (!url) {
    return '';
  }

  // 이미 절대 URL인 경우 (외부 이미지 URL, CDN 등)
  if (url.startsWith('http://') || url.startsWith('https://')) {
    try {
      const urlObj = new URL(url);
      const urlHost = urlObj.hostname;
      
      // localhost가 아닌 외부 도메인은 그대로 반환 (Unsplash, 외부 CDN 등)
      if (!urlHost.includes('localhost')) {
        return url;
      }
      
      // localhost URL은 개발 환경에서만 상대 경로로 변환
      // 운영 환경에서는 절대 URL 유지
      if (isDevelopment) {
        return urlObj.pathname;
      }
      
      // 운영 환경에서는 절대 URL 유지
      return url;
    } catch {
      // URL 파싱 실패 시 원본 반환
      return url;
    }
  }

  // 상대 경로인 경우
  // 환경 변수가 설정되어 있고 절대 URL이면 사용
  if (API_BASE_URL_ABSOLUTE && (API_BASE_URL_ABSOLUTE.startsWith('http://') || API_BASE_URL_ABSOLUTE.startsWith('https://'))) {
    // URL이 /로 시작하는지 확인
    if (url.startsWith('/')) {
      return `${API_BASE_URL_ABSOLUTE}${url}`;
    }
    // /로 시작하지 않으면 추가
    return `${API_BASE_URL_ABSOLUTE}/${url}`;
  }
  
  // 환경 변수가 없거나 상대 경로인 경우 상대 경로로 반환 (Next.js rewrites 활용)
  if (url.startsWith('/')) {
    return url;
  }
  
  // /로 시작하지 않으면 추가
  return `/${url}`;
}


