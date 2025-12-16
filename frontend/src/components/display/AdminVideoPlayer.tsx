'use client';

interface AdminVideoPlayerProps {
  youtubeUrl: string;
}

// 유튜브 URL을 embed URL로 변환 (자동 재생 포함)
function getYouTubeEmbedUrl(url: string): string | null {
  // 다양한 유튜브 URL 형식 지원
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      const videoId = match[1];
      // 자동 재생, 음소거, 반복 재생 + UI 최소화 파라미터
      return `https://www.youtube.com/embed/${videoId}` +
        `?autoplay=1` + // 자동 재생
        `&mute=1` + // 음소거 (브라우저 정책 우회)
        `&loop=1` + // 반복 재생
        `&playlist=${videoId}` + // loop 시 필요
        `&controls=0` + // 컨트롤 숨김
        `&modestbranding=1` + // 로고 최소화
        `&rel=0` + // 종료 시 추천영상 숨김(동일 채널만 허용)
        `&showinfo=0` + // 제목/작성자 숨김(구버전 파라미터, 호환용)
        `&iv_load_policy=3` + // 주석/알림 끄기
        `&fs=0` + // 전체화면 버튼 숨김
        `&disablekb=1` + // 키보드 조작 비활성화
        `&playsinline=1`; // iOS 인라인 재생
    }
  }

  return null;
}

export default function AdminVideoPlayer({ youtubeUrl }: AdminVideoPlayerProps) {
  const embedUrl = getYouTubeEmbedUrl(youtubeUrl);

  if (!embedUrl) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
        <p className="text-gray-500">유효하지 않은 유튜브 링크입니다.</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full rounded-lg overflow-hidden bg-black">
      <iframe
        src={embedUrl}
        className="w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        title="Admin video content"
      />
    </div>
  );
}

