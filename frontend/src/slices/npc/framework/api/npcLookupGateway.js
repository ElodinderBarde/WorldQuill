import { apiClient } from '@/core/framework/http/apiClient.js';

// Lookup tables for the NPC create form.

export const getRaces = () => apiClient.get('/api/races');

export const getGenders = () => apiClient.get('/api/genders');

export const getNpcClasses = () => apiClient.get('/api/npc-classes');

export const getLevels = () => apiClient.get('/api/levels');

export const getArmorClasses = () => apiClient.get('/api/armor');

export const getShopEmployeeRoles = () => apiClient.get('/api/shop-employees');

export const getShopCustomerRoles = () => apiClient.get('/api/shop-customers');

export const getDefaultStats = () => apiClient.get('/api/stats');

export const getSymbols = () => apiClient.get('/api/symbols');

// Preset tables. The resource name is the path segment: GET and POST /api/{resource}.
export const PRESET_RESOURCE = {
    FIRSTNAME: 'first-names',
    LASTNAME: 'last-names',
    BACKGROUND: 'backgrounds',
    PERSONALITY: 'personalities',
    OTHER_DESCRIPTION: 'other-descriptions',
    LIKES: 'likes',
    FLAW: 'flaws',
    DISLIKES: 'dislikes',
    IDEALS: 'ideals',
    KLEIDUNG_QUALI: 'clothing-qualities',
    JACKETS: 'jackets',
    TROUSERS: 'trousers',
    JEWELLERY: 'jewellery',
    HAIRSTYLE: 'hair-styles',
    HAIRCOLOR: 'hair-colors',
    BEARDSTYLE: 'beard-styles',
    BETONUNG: 'accents',
    TALKING_STYLE: 'talking-styles',
};

export const getPresetEntries = (resource) => apiClient.get(`/api/${resource}`);

export const createPresetEntry = (resource, entry) => apiClient.post(`/api/${resource}`, entry);
