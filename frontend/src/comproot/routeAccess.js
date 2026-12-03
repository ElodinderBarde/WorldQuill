import { FEATURE } from '@/slices/admin/usecase/access.js';

const ADMIN_ONLY = { adminOnly: true };

// Pages that need a right (feature flag or admin). Key: route path. Links: navigationLinks.js.
export const ROUTE_ACCESS = {
    '/itemboard': { feature: FEATURE.ITEM_BOARD },
    '/monster': { feature: FEATURE.MONSTER_BOARD },
    '/monster/testsetup': { feature: FEATURE.MONSTER_BOARD },
    '/admin': ADMIN_ONLY,
};
