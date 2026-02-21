import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// ── Request interceptor: attach access token ─────────────────
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('lb_access_token');
    if (token && config.headers) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return config;
});

// ── Response interceptor: auto-refresh on 401 ────────────────
let isRefreshing = false;
let failedQueue: Array<{ resolve: (v: any) => void; reject: (e: any) => void }> = [];

function processQueue(error: any, token: string | null = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    error ? reject(error) : resolve(token);
  });
  failedQueue = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers['Authorization'] = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('lb_refresh_token') : null;

      if (!refreshToken) {
        processQueue(error, null);
        isRefreshing = false;
        if (typeof window !== 'undefined') {
          localStorage.removeItem('lb_access_token');
          localStorage.removeItem('lb_refresh_token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
        const { accessToken, refreshToken: newRefreshToken } = data.data;

        localStorage.setItem('lb_access_token', accessToken);
        localStorage.setItem('lb_refresh_token', newRefreshToken);

        api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;

        processQueue(null, accessToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('lb_access_token');
        localStorage.removeItem('lb_refresh_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

// ── Typed API helpers ─────────────────────────────────────────

export const authApi = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  logout: (refreshToken: string) => api.post('/auth/logout', { refreshToken }),
  getMe: () => api.get('/auth/me'),
};

export const loadsApi = {
  getLoads: (params?: any) => api.get('/loads', { params }),
  getMyLoads: (params?: any) => api.get('/loads/my', { params }),
  getLoad: (id: string) => api.get(`/loads/${id}`),
  createLoad: (data: any) => api.post('/loads', data),
  acceptBid: (loadId: string, bidId: string) => api.patch(`/loads/${loadId}/accept-bid/${bidId}`),
  updateStatus: (loadId: string, status: string, notes?: string) =>
    api.patch(`/loads/${loadId}/status`, { status, notes }),
  cancelLoad: (loadId: string) => api.delete(`/loads/${loadId}`),
  getStats: () => api.get('/loads/stats'),
};

export const bidsApi = {
  submitBid: (loadId: string, data: any) => api.post(`/loads/${loadId}/bids`, data),
  getLoadBids: (loadId: string) => api.get(`/loads/${loadId}/bids`),
  getMyBids: (params?: any) => api.get('/bids/my', { params }),
  withdrawBid: (bidId: string) => api.patch(`/bids/${bidId}/withdraw`),
};

export const transporterApi = {
  getProfile: () => api.get('/transporter/profile'),
  createProfile: (data: any) => api.post('/transporter/profile', data),
  updateProfile: (data: any) => api.patch('/transporter/profile', data),
  addVehicle: (data: any) => api.post('/transporter/vehicles', data),
  getDirectory: (params?: any) => api.get('/transporter/directory', { params }),
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params?: any) => api.get('/admin/users', { params }),
  updateUserStatus: (userId: string, status: string) =>
    api.patch(`/admin/users/${userId}/status`, { status }),
  verifyTransporter: (profileId: string) => api.patch(`/admin/transporters/${profileId}/verify`),
  getAllLoads: (params?: any) => api.get('/admin/loads', { params }),
};
