import { apiClient } from './client';

export const bidsApi = {
  submitBid:    (loadId: string, data: any)  => apiClient.post(`/loads/${loadId}/bids`, data),
  getLoadBids:  (loadId: string)             => apiClient.get(`/loads/${loadId}/bids`),
  getMyBids:    (params?: any)               => apiClient.get('/bids/my', { params }),
  withdrawBid:  (bidId: string)              => apiClient.patch(`/bids/${bidId}/withdraw`),
};
