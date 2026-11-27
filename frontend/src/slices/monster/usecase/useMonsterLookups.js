import { useEffect, useState } from 'react';
import { getMonsterBooks, getMonsterChallengeRatings, getMonsterKeywords } from '../framework/api/monsterGateway.js';

const EMPTY_LOOKUPS = { books: [], challengeRatings: [], keywords: [] };

/** Books, challenge ratings and keywords for filter and form. */
export function useMonsterLookups() {
    const [lookups, setLookups] = useState(EMPTY_LOOKUPS);

    useEffect(() => {
        let active = true;
        const keep = (key) => (values) => {
            if (active) setLookups((current) => ({ ...current, [key]: values }));
        };

        getMonsterBooks().then(keep('books')).catch((err) => console.error('Fehler Bücher:', err));
        getMonsterChallengeRatings().then(keep('challengeRatings')).catch((err) => console.error('Fehler HG:', err));
        getMonsterKeywords().then(keep('keywords')).catch((err) => console.error('Fehler Schlagworte:', err));

        return () => { active = false; };
    }, []);

    return lookups;
}
