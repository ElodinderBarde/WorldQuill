import { useCallback, useMemo, useState } from 'react';

/**
 * Holds filter values and derives the filtered list.
 *
 * @param {Array} items source list
 * @param {(items: Array, filters: object) => Array} applyFilters pure function
 * @param {object} initialFilters
 */
export function useFilter(items, applyFilters, initialFilters = {}) {
    const [filters, setFilters] = useState(initialFilters);

    const setFilter = useCallback((name, value) => {
        setFilters((current) => ({ ...current, [name]: value }));
    }, []);

    const filtered = useMemo(
        () => applyFilters(Array.isArray(items) ? items : [], filters),
        [items, filters, applyFilters]
    );

    return { filters, setFilter, setFilters, filtered };
}
