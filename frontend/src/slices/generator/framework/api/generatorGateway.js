import { apiClient } from '@/core/framework/http/apiClient.js';

export const previewGeneratedNpc = (request) => apiClient.post('/api/npc-generator/previews', request);
