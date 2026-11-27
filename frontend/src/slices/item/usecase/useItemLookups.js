import { useEffect, useState } from 'react';
import { sortedText } from '@/core/usecase/sorting.js';
import { getItemRarities, getItemResources, getItemTypes } from '../framework/api/itemGateway.js';

const EMPTY_LOOKUPS = { resources: [], types: [], rarities: [] };

const asList = (value) => (Array.isArray(value) ? value : []);

/** Source books, item types (sorted) and rarities for filter and form. */
export function useItemLookups() {
    const [lookups, setLookups] = useState(EMPTY_LOOKUPS);

    useEffect(() => {
        let active = true;
        const keep = (key, values) => {
            if (active) setLookups((current) => ({ ...current, [key]: values }));
        };

        getItemResources()
            .then((resources) => keep('resources', asList(resources)))
            .catch((err) => console.error('Fehler beim Laden der Ressourcen:', err));
        getItemTypes()
            .then((types) => keep('types', sortedText(asList(types))))
            .catch((err) => console.error('Fehler beim Laden der Typen:', err));
        getItemRarities()
            .then((rarities) => keep('rarities', asList(rarities)))
            .catch((err) => console.error('Fehler beim Laden der Seltenheiten:', err));

        return () => { active = false; };
    }, []);

    return lookups;
}
