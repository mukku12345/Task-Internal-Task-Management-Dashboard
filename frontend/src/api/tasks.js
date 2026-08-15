import { apiClient } from './client';

export const tasksApi = {
  list: (params) => apiClient.get('/tasks', params),
  get: (id) => apiClient.get(`/tasks/${id}`),
  create: (data) => apiClient.post('/tasks', data),
  update: (id, data) => apiClient.put(`/tasks/${id}`, data),
  remove: (id) => apiClient.delete(`/tasks/${id}`),
  listComments: (id, params) => apiClient.get(`/tasks/${id}/comments`, params),
  addComment: (id, data) => apiClient.post(`/tasks/${id}/comments`, data),
};
