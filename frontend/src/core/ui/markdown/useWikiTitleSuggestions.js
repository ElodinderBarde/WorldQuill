import { useEffect, useState } from 'react';
import { useDebouncedValue } from '@/core/adapter/hooks/useDebouncedValue.js';

const SUGGESTION_DELAY_MS = 200;
const MAX_SUGGESTIONS = 8;
const NO_TITLES = [];

/**
 * Note titles for the open [[ before the cursor. search(query) returns a promise of titles;
 * without search function or without open wiki link there are no suggestions.
 */
export function useWikiTitleSuggestions(openWikiLink, search) {
    const query = useDebouncedValue(openWikiLink ? openWikiLink.query.trim() : null, SUGGESTION_DELAY_MS);
    const [titles, setTitles] = useState(NO_TITLES);
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        let active = true;
        setActiveIndex(0);
        if (!search || query === null) {
            setTitles(NO_TITLES);
            return undefined;
        }
        search(query)
            .then((found) => { if (active) setTitles([...new Set(found)].slice(0, MAX_SUGGESTIONS)); })
            .catch(() => { if (active) setTitles(NO_TITLES); });
        return () => { active = false; };
    }, [query, search]);

    const visible = Boolean(openWikiLink) && titles.length > 0;
    const move = (step) => setActiveIndex((index) => (index + step + titles.length) % titles.length);

    return { visible, titles, activeIndex, setActiveIndex, move };
}
