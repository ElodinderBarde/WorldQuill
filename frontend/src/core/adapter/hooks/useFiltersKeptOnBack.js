import { useEffect, useState } from 'react';
import { useNavigationType } from 'react-router-dom';

const BACK = 'POP';

function readSession(storageKey) {
    try {
        const raw = sessionStorage.getItem(storageKey);
        return raw ? JSON.parse(raw) : null;
    } catch {
        sessionStorage.removeItem(storageKey);
        return null;
    }
}

/**
 * Filters of a list page that come back when the user returns with the back button (for example from a shop page).
 * A link of the navbar starts with emptyFilters. The filters stay only in this tab (sessionStorage).
 * Returns the initial filters; useKeepFilters stores the current ones.
 */
export function useFiltersKeptOnBack(storageKey, emptyFilters) {
    const navigationType = useNavigationType();
    const [initialFilters] = useState(() =>
        (navigationType === BACK ? { ...emptyFilters, ...readSession(storageKey) } : emptyFilters));
    return initialFilters;
}

/** Stores the filters for useFiltersKeptOnBack. */
export function useKeepFilters(storageKey, filters) {
    useEffect(() => {
        try {
            sessionStorage.setItem(storageKey, JSON.stringify(filters));
        } catch {
            // Full or blocked storage: the filters only do not come back.
        }
    }, [storageKey, filters]);
}
