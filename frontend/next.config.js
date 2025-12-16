/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    domains: process.env.NEXT_PUBLIC_IMAGE_DOMAIN 
      ? process.env.NEXT_PUBLIC_IMAGE_DOMAIN.split(',')
      : ['localhost'],
    remotePatterns: [
      {
        protocol: process.env.NEXT_PUBLIC_BACKEND_URL?.startsWith('https') ? 'https' : 'http',
        hostname: process.env.NEXT_PUBLIC_BACKEND_URL 
          ? new URL(process.env.NEXT_PUBLIC_BACKEND_URL).hostname
          : 'localhost',
      },
    ],
  },
  // API 프록시 설정
  // 개발 환경: localhost:3000으로 프록시
  // 운영 환경: 환경 변수에 설정된 백엔드 URL로 프록시
  async rewrites() {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000';
    
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
      // Swagger API 문서 프록시
      {
        source: '/api-docs',
        destination: `${backendUrl}/api-docs`,
      },
      {
        source: '/api-docs/:path*',
        destination: `${backendUrl}/api-docs/:path*`,
      },
      // 업로드된 이미지/동영상 파일도 프록시
      {
        source: '/uploads/:path*',
        destination: `${backendUrl}/uploads/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
