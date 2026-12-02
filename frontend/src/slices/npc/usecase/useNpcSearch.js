import { useEffect, useState } from 'react';
import { getNpcPage } from '../framework/api/npcGateway.js';
import { toRelativeChoice } from '../adapter/familyTreeConverter.js';

// Waits for a pause in the input: one request per search word, not per key.
const SEARCH_DELAY_MS = 300;
const MAX_RESULTS = 20;
const NO_RESULTS = [];

/** NPCs whose first or last name contains the search text: [{ npcId, name }]. The NPC excludedNpcId (number or text) is left out. */
export function useNpcSearch(searchText, excludedNpcId) {
    const [results, setResults] = useState(NO_RESULTS);
    const [error, setError] = useState(null);

    useEffect(() => {
        const search = searchText.trim();
        if (!search) {
            setResults(NO_RESULTS);
            return undefined;
        }
        let active = true;
        const timer = setTimeout(() => {
            getNpcPage({ search }, 0, MAX_RESULTS)
                .then((page) => {
                    if (!active) return;
                    setError(null);
                    setResults((page?.items ?? []).map(toRelativeChoice).filter((choice) => choice.npcId !== Number(excludedNpcId)));
                })
                .catch((err) => {
                    console.error(err);
                    if (active) setError(err);
                });
        }, SEARCH_DELAY_MS);
        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [searchText, excludedNpcId]);

    return { results, error };
}
