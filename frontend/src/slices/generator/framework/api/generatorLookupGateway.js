import { apiClient } from '@/core/framework/http/apiClient.js';

export const getLevels = () => apiClient.get('/api/levels');
