import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/authStore';
import { WS_URL, isDevelopment } from './env';

// WebSocket URL 생성 (환경 변수 기반)
const getWebSocketUrl = (): string | null => {
  // 클라이언트 사이드에서만 실행
  if (typeof window === 'undefined') {
    return null;
  }
  
  // 환경 변수가 설정되어 있으면 사용
  if (WS_URL) {
    return WS_URL;
  }
  
  const host = window.location.hostname;
  
  // ngrok 환경인 경우 WebSocket 사용 안 함 (별도 터널 필요)
  if (host.includes('ngrok')) {
    // ngrok 환경에서는 WebSocket을 사용하지 않음
    // 실시간 업데이트는 30초 폴링으로 대체됨
    return null;
  }
  
  // 개발 환경 기본값
  if (isDevelopment) {
    return 'ws://localhost:3000';
  }
  
  return null;
};

let socket: Socket | null = null;
let isNgrokEnvironment: boolean | null = null;

// ngrok 환경인지 확인 (한 번만 확인)
const checkNgrokEnvironment = (): boolean => {
  if (isNgrokEnvironment !== null) {
    return isNgrokEnvironment;
  }
  
  if (typeof window === 'undefined') {
    isNgrokEnvironment = false;
    return false;
  }
  
  isNgrokEnvironment = window.location.hostname.includes('ngrok');
  return isNgrokEnvironment;
};

export function getSocket(): Socket | null {
  if (typeof window === 'undefined') return null;
  
  // ngrok 환경인지 먼저 확인
  if (checkNgrokEnvironment()) {
    // ngrok 환경에서는 기존 socket이 있어도 정리
    if (socket) {
      try {
        socket.disconnect();
      } catch (e) {
        // 무시
      }
      socket = null;
    }
    return null;
  }
  
  // WebSocket URL 동적으로 확인
  const WS_URL = getWebSocketUrl();
  
  // URL이 없으면 WebSocket 사용 안 함
  if (!WS_URL) {
    return null;
  }

  if (!socket || !socket.connected) {
    const accessToken = localStorage.getItem('accessToken');
    
    try {
      socket = io(WS_URL, {
        auth: {
          token: accessToken,
        },
        transports: ['websocket', 'polling'],
        // 연결 실패 시 자동 재시도 비활성화
        reconnection: false,
        // 타임아웃 설정
        timeout: 5000,
      });

      socket.on('connect', () => {
        console.log('WebSocket connected');
      });

      socket.on('disconnect', () => {
        console.log('WebSocket disconnected');
      });

      socket.on('connect_error', (error) => {
        console.error('WebSocket connection error:', error);
        // 연결 실패 시 socket을 null로 설정하여 재시도 방지
        socket = null;
      });

      socket.on('error', (error) => {
        console.error('WebSocket error:', error);
      });
    } catch (error) {
      console.warn('WebSocket initialization failed:', error);
      socket = null;
    }
  }

  return socket;
}

export function subscribeToTenant(tenantId: string): Socket | null {
  const socket = getSocket();
  if (socket) {
    socket.emit('subscribe', { tenantId });
    return socket;
  }
  return null;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function useWebSocketEvents(
  onListingCreated?: (data: any) => void,
  onListingUpdated?: (data: any) => void,
  onListingDeleted?: (data: any) => void,
  onDisplayUpdated?: (data: any) => void,
) {
  if (typeof window === 'undefined') return;

  const socket = getSocket();

  if (socket) {
    if (onListingCreated) {
      socket.on('listing:created', onListingCreated);
    }
    if (onListingUpdated) {
      socket.on('listing:updated', onListingUpdated);
    }
    if (onListingDeleted) {
      socket.on('listing:deleted', onListingDeleted);
    }
    if (onDisplayUpdated) {
      socket.on('display:updated', onDisplayUpdated);
    }
  }

  return () => {
    if (socket) {
      socket.off('listing:created');
      socket.off('listing:updated');
      socket.off('listing:deleted');
      socket.off('display:updated');
    }
  };
}




