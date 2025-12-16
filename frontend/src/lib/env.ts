/**
 * 환경 변수 유틸리티
 * 모든 환경 변수는 이 파일을 통해 접근하여 타입 안정성과 중앙 관리를 제공합니다.
 */

/**
 * API Base URL
 * 개발 환경: /api (Next.js rewrites 사용)
 * 운영 환경: https://api.example.com/api
 */
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

/**
 * API Base URL (절대 URL이 필요한 경우)
 * 개발 환경: http://localhost:3000
 * 운영 환경: https://api.example.com
 */
export const API_BASE_URL_ABSOLUTE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';

/**
 * WebSocket URL
 * 개발 환경: ws://localhost:3000
 * 운영 환경: wss://api.example.com
 */
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3000';

/**
 * 이미지 도메인 (Next.js Image 컴포넌트용)
 * 개발 환경: localhost
 * 운영 환경: api.example.com
 */
export const IMAGE_DOMAIN = process.env.NEXT_PUBLIC_IMAGE_DOMAIN || 'localhost';

/**
 * 백엔드 URL (프록시 설정용)
 * 개발 환경: http://localhost:3000
 * 운영 환경: https://api.example.com
 */
export const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000';

/**
 * API 문서 URL
 * 개발 환경: http://localhost:3000/api-docs
 * 운영 환경: https://api.example.com/api-docs
 */
export const API_DOCS_URL = process.env.NEXT_PUBLIC_API_DOCS_URL || 'http://localhost:3000/api-docs';

/**
 * 현재 환경 확인
 */
export const isDevelopment = process.env.NODE_ENV === 'development';
export const isProduction = process.env.NODE_ENV === 'production';

/**
 * 환경 변수 검증
 * 필수 환경 변수가 없으면 경고를 출력합니다.
 */
export function validateEnv() {
  if (typeof window === 'undefined') {
    // 서버 사이드에서는 검증하지 않음
    return;
  }

  const required = [
    'NEXT_PUBLIC_API_URL',
  ];

  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0 && isDevelopment) {
    console.warn('⚠️ Missing environment variables:', missing.join(', '));
  }
}

// 개발 환경에서 자동 검증
if (isDevelopment && typeof window !== 'undefined') {
  validateEnv();
}

