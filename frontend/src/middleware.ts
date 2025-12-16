import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // ngrok 경고 페이지 우회를 위한 헤더 추가
  const requestHeaders = new Headers(request.headers);
  
  // ngrok-skip-browser-warning 헤더 추가 (ngrok 경고 페이지 우회)
  // 모바일 브라우저에서도 작동하도록 설정
  requestHeaders.set('ngrok-skip-browser-warning', 'true');
  
  // 모바일 접근을 위한 추가 헤더
  // ngrok이 모바일 User-Agent를 차단하지 않도록
  const userAgent = request.headers.get('user-agent') || '';
  if (userAgent.includes('Mobile') || userAgent.includes('Android') || userAgent.includes('iPhone')) {
    // 모바일 접근 허용을 위한 추가 설정
    requestHeaders.set('X-Forwarded-User-Agent', userAgent);
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};

