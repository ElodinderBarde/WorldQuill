import { useEffect, useState } from 'react';
import { searchRuleAbilities } from '../framework/api/playerCharacterGateway.js';

// Rule texts per name for the whole visit: the official rules do not change while the page is open.
const lookups = new Map();

function lookUp(name) {
    const key = name.trim().toLowerCase();
    if (!lookups.has(key)) {
        lookups.set(key, searchRuleAbilities(name.trim(), true).catch((err) => {
            lookups.delete(key);
            throw err;
        }));
    }
    return lookups.get(key);
}

/**
 * Entries of the official rules with exactly this name (German or English), loaded only when active.
 * { entries, loading, error }.
 */
export function useRuleLookup(name, active) {
    const [state, setState] = useState({ entries: [], loading: false, error: '' });
    useEffect(() => {
        if (!active || !name?.trim()) return undefined;
        let current = true;
        setState({ entries: [], loading: true, error: '' });
        lookUp(name)
            .then((entries) => { if (current) setState({ entries, loading: false, error: '' }); })
            .catch((err) => { if (current) setState({ entries: [], loading: false, error: err?.message || 'Regeltext nicht geladen' }); });
        return () => { current = false; };
    }, [name, active]);
    return state;
}

/** Search of the official rules for the picker; starts 300 ms after the last key. */
const SEARCH_DELAY_MS = 300;
const MIN_QUERY_LENGTH = 2;

export function useRuleSearch(query) {
    const [state, setState] = useState({ results: [], loading: false, error: '' });
    useEffect(() => {
        const text = query.trim();
        if (text.length < MIN_QUERY_LENGTH) {
            setState({ results: [], loading: false, error: '' });
            return undefined;
        }
        let current = true;
        const timer = setTimeout(() => {
            setState((previous) => ({ ...previous, loading: true }));
            searchRuleAbilities(text)
                .then((results) => { if (current) setState({ results, loading: false, error: '' }); })
                .catch((err) => { if (current) setState({ results: [], loading: false, error: err?.message || 'Suche fehlgeschlagen' }); });
        }, SEARCH_DELAY_MS);
        return () => { current = false; clearTimeout(timer); };
    }, [query]);
    return state;
}
