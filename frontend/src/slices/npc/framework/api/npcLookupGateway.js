import { apiClient } from '@/core/framework/http/apiClient.js';

// Lookup tables for the NPC create form. The paths keep their historic spelling.

export const getRaces = () => apiClient.get('/api/Race');

export const getGenders = () => apiClient.get('/api/Gender');

export const getNpcClasses = () => apiClient.get('/api/npc-class');

export const getShopEmployeeRoles = () => apiClient.get('/api/ShopEmployee');

export const getShopCustomerRoles = () => apiClient.get('/api/ShopCustomer');

export const getDefaultStats = () => apiClient.get('/api/stats');

export const getSymbols = () => apiClient.get('/api/symbol');

// Preset tables. The resource name is the path segment: GET and POST /api/{resource}.
export const PRESET_RESOURCE = {
    FIRSTNAME: 'Firstname',
    LASTNAME: 'Lastname',
    BACKGROUND: 'background',
    PERSONALITY: 'Personality',
    OTHER_DESCRIPTION: 'OtherDescription',
    LIKES: 'Likes',
    FLAW: 'Flaw',
    DISLIKES: 'Dislikes',
    IDEALS: 'Ideals',
    KLEIDUNG_QUALI: 'KleidungQuali',
    JACKETS: 'Jackets',
    TROUSERS: 'Trousers',
    JEWELLERY: 'Jewellery',
    HAIRSTYLE: 'Hairstyle',
    HAIRCOLOR: 'Haircolor',
    BEARDSTYLE: 'Beardstyle',
    BETONUNG: 'Betonung',
    TALKING_STYLE: 'TalkingStyle',
};

export const getPresetEntries = (resource) => apiClient.get(`/api/${resource}`);

export const createPresetEntry = (resource, entry) => apiClient.post(`/api/${resource}`, entry);
