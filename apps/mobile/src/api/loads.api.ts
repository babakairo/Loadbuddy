import { apiClient } from './client';

export const loadsApi = {
  getLoads:     (params?: any)                             => apiClient.get('/loads', { params }),
  getMyLoads:   (params?: any)                             => apiClient.get('/loads/my', { params }),
  getLoad:      (id: string)                               => apiClient.get(`/loads/${id}`),
  getStats:     ()                                         => apiClient.get('/loads/stats'),
  createLoad:   (data: any)                                => apiClient.post('/loads', data),
  acceptBid:    (loadId: string, bidId: string)            => apiClient.patch(`/loads/${loadId}/accept-bid/${bidId}`),
  updateStatus: (loadId: string, status: string, notes?: string) =>
    apiClient.patch(`/loads/${loadId}/status`, { status, notes }),
  cancelLoad:   (loadId: string)                           => apiClient.delete(`/loads/${loadId}`),
};
