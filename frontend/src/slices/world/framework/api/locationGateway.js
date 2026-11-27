import { apiClient } from '@/core/framework/http/apiClient.js';

export const getLocations = () => apiClient.get('/api/locations');

export const getLocationCities = () => apiClient.get('/api/locations/cities');
