import { apiClient } from './client';

export const commentsApi = {
  remove: (id) => apiClient.delete(`/comments/${id}`),
};
