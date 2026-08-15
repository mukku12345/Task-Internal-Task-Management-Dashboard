import { apiClient } from './client';

export const externalApi = {
  listUsers: () => apiClient.get('/external/users'),
};
