// Rights of the current user (role, admin, feature flags). Pure functions and the React context.
import { createContext, useContext } from 'react';

/** Keys of the backend enum Feature. */
export const FEATURE = {
    ITEM_BOARD: 'ITEM_BOARD',
    MONSTER_BOARD: 'MONSTER_BOARD',
    PAGE_LAYOUT_DRAFT: 'PAGE_LAYOUT_DRAFT',
};

export const ROLES = ['USER', 'TESTER', 'ADMIN'];

/** Before the answer of the backend: nothing is enabled, so hidden functions do not flash up. */
export const NO_ACCESS = { loaded: false, role: null, admin: false, features: [], readOnly: false };

export const hasFeature = (access, feature) => access.features.includes(feature);

/** Entry (link or route) with an optional feature or adminOnly. */
export const isAllowed = (access, entry) => (!entry.feature || hasFeature(access, entry.feature))
    && (!entry.adminOnly || access.admin);

export const AccessContext = createContext({ ...NO_ACCESS, reload: () => {} });

/**
 * Requires AccessProvider (comproot).
 * @returns {{ loaded: boolean, role: string|null, admin: boolean, features: string[], readOnly: boolean, reload: () => void }}
 */
export function useAccess() {
    return useContext(AccessContext);
}
