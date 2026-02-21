import { apiClient } from './client';

export const authApi = {
  login:   (data: { email: string; password: string }) => apiClient.post('/auth/login', data),
  register:(data: any)                                  => apiClient.post('/auth/register', data),
  refresh: (refreshToken: string)                       => apiClient.post('/auth/refresh', { refreshToken }),
  logout:  (refreshToken: string)                       => apiClient.post('/auth/logout', { refreshToken }),
  getMe:   ()                                           => apiClient.get('/auth/me'),
};
