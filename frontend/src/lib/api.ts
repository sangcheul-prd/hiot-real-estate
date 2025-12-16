import axios from 'axios';
import { useAuthStore } from '@/store/authStore';
import { API_BASE_URL } from './env';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30초 타임아웃 (모바일 네트워크 대응)
  paramsSerializer: {
    serialize: (params) => {
      const searchParams = new URLSearchParams();
      Object.keys(params).forEach((key) => {
        const value = params[key];
        // boolean false도 포함해야 함 (undefined/null만 제외)
        if (value !== undefined && value !== null) {
          // boolean 값을 문자열로 변환
          if (typeof value === 'boolean') {
            searchParams.append(key, value ? 'true' : 'false');
          } else {
            searchParams.append(key, value.toString());
          }
        }
      });
      return searchParams.toString();
    },
  },
});

// 요청 인터셉터 - JWT 토큰 자동 추가 및 ngrok 헤더 처리
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      
      // ngrok 경고 페이지 우회를 위한 헤더 추가
      // ngrok 도메인을 사용하는 경우 자동으로 헤더 추가
      const fullUrl = config.url 
        ? (config.baseURL ? `${config.baseURL}${config.url}` : config.url)
        : config.baseURL || '';
      const isNgrokUrl = fullUrl.includes('ngrok-free.dev') || 
                        fullUrl.includes('ngrok.io') || 
                        fullUrl.includes('ngrok.app');
      
      if (isNgrokUrl) {
        config.headers['ngrok-skip-browser-warning'] = 'true';
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 응답 인터셉터 - 토큰 만료 시 자동 갱신
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // 로그인, 회원가입, 이메일 찾기, 비밀번호 재설정 등 인증 관련 API는 인터셉터에서 제외
    const isAuthEndpoint = originalRequest.url?.includes('/auth/login') ||
                          originalRequest.url?.includes('/auth/register') ||
                          originalRequest.url?.includes('/auth/find-email') ||
                          originalRequest.url?.includes('/auth/verify-email') ||
                          originalRequest.url?.includes('/auth/reset-password') ||
                          originalRequest.url?.includes('/auth/verify-password-reset');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        // 상대 경로 사용 (rewrites가 처리)
        const refreshUrl = API_BASE_URL.startsWith('http') 
          ? `${API_BASE_URL}/auth/refresh`
          : '/api/auth/refresh';
        const { data } = await axios.post(refreshUrl, {
          refreshToken,
        });

        localStorage.setItem('accessToken', data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        
        // authStore 업데이트 (클라이언트 사이드에서만 실행)
        const store = useAuthStore.getState();
        if (store.isAuthenticated && store.user) {
          store.setAuth(store.user, data.accessToken, refreshToken);
        }

        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),

  register: (data: {
    email: string;
    name: string;
    password: string;
    passwordConfirm: string;
    phone?: string;
    tenantId?: string;
  }) => api.post('/auth/register', data),

  findEmail: (name: string, phone: string) =>
    api.post('/auth/find-email', { name, phone }),
  
  verifyEmail: (name: string, phone: string, verificationCode?: string) =>
    api.post('/auth/verify-email', { name, phone, verificationCode }),
  
  verifyPasswordReset: (email: string, name: string, phone: string, verificationCode?: string) =>
    api.post('/auth/verify-password-reset', { email, name, phone, verificationCode }),

  resetPassword: (data: {
    email: string;
    name: string;
    phone: string;
    newPassword: string;
    newPasswordConfirm: string;
  }) => api.post('/auth/reset-password', data),

  logout: () => api.post('/auth/logout'),

  me: () => api.get('/auth/me'),

  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),

  getAdmins: () => api.get('/auth/admins'),

  updateProfile: (data: { name?: string; phone?: string }) =>
    api.put('/auth/profile', data),

  changePassword: (data: {
    currentPassword: string;
    newPassword: string;
    newPasswordConfirm: string;
  }) => api.put('/auth/password', data),

  updateTenant: (data: {
    name?: string;
    businessName?: string;
    phone?: string;
    email?: string;
    address?: string;
    addressDetail?: string;
  }) => api.put('/auth/tenant', data),
};

// Admin Content API
export const adminContentApi = {
  create: (data: {
    userId: string;
    images?: Array<{ imageUrl: string; displayOrder: number }>;
    youtubeUrl?: string;
  }) => api.post('/admin-content', data),

  update: (userId: string, data: {
    images?: Array<{ imageUrl?: string; displayOrder?: number }>;
    youtubeUrl?: string;
  }) => api.put(`/admin-content/${userId}`, data),

  getByUserId: (userId: string) => api.get(`/admin-content/${userId}`),

  delete: (userId: string) => api.delete(`/admin-content/${userId}`),
};

// Listings API
export const listingsApi = {
  getAll: async (params?: any) => {
    const response = await api.get('/listings', { params });
    // 백엔드 응답이 { items, pagination } 형식이므로 items와 pagination 모두 반환
    if (response.data?.items) {
      return {
        data: response.data.items,
        pagination: response.data.pagination,
      };
    }
    // 응답이 직접 배열인 경우 (하위 호환성)
    if (Array.isArray(response.data)) {
      return {
        data: response.data,
        pagination: (response.data as any).pagination,
      };
    }
    return response;
  },

  getOne: (id: string) => api.get(`/listings/${id}`),
  getById: (id: string) => api.get(`/listings/${id}`),

  create: (data: any) => api.post('/listings', data),

  update: (id: string, data: any) => api.put(`/listings/${id}`, data),

  delete: (id: string) => api.delete(`/listings/${id}`),

  toggleActive: (id: string, isActive: boolean) =>
    api.patch(`/listings/${id}/toggle-active`, { isActive }),
};

// Display API
export const displayApi = {
  getSettings: () => api.get('/display/settings'),

  updateSettings: (data: any) => api.put('/display/settings', data),

  getListings: () => api.get('/display/listings'),

  reorderListings: (orders: Array<{ listingId: string; displayOrder: number }>) =>
    api.put('/display/listings/reorder', { orders }),

  toggleVisibility: (listingId: string, isVisible: boolean) =>
    api.patch(`/display/listings/${listingId}/visibility`, { isVisible }),
};

// Public API
// 상대 경로 사용하여 Next.js rewrites 활용
const getPublicApiUrl = (path: string) => {
  return API_BASE_URL.startsWith('http') 
    ? `${API_BASE_URL}${path}`
    : `/api${path}`;
};

export const publicApi = {
  getDisplayData: (tenantId: string) =>
    axios.get(getPublicApiUrl(`/public/display/${tenantId}`), {
      timeout: 30000, // 30초 타임아웃 (모바일 네트워크 대응)
    }),
  getListingDetail: (id: string) =>
    axios.get(getPublicApiUrl(`/public/listings/${id}`), {
      timeout: 30000,
    }),
  getActiveTenants: () =>
    axios.get(getPublicApiUrl('/public/tenants'), {
      timeout: 30000,
    }),
};

// Upload API
export const uploadApi = {
  uploadMedia: (file: File, type: 'image' | 'video') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    return api.post('/upload/media', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  deleteFile: (url: string) => api.delete('/upload/media', { data: { url } }),
};
