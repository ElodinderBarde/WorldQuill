import { useEffect, useState } from 'react';
import { sortedText } from '@/core/usecase/sorting.js';
import { getLocations } from '@/slices/world/framework/api/locationGateway.js';
import {
    getClanPositionNames,
    getClassNames,
    getRaceNames,
    getSubclassNamesByClass,
} from '../framework/api/npcGateway.js';
import { getClanNames } from '@/slices/clan/framework/api/clanGateway.js';

const EMPTY_OPTIONS = { races: [], classes: [], clans: [], clanPositions: [] };
const EMPTY_LIST = [];

/** Select options of the NPC filter. Subclasses depend on the selected class. */
export function useNpcFilterOptions(npcClass) {
    const [options, setOptions] = useState(EMPTY_OPTIONS);
    const [locations, setLocations] = useState(EMPTY_LIST);
    const [subclasses, setSubclasses] = useState(EMPTY_LIST);

    useEffect(() => {
        getLocations()
            .then(setLocations)
            .catch((err) => console.error('Fehler beim Laden der Ortschaften:', err));

        Promise.all([getRaceNames(), getClassNames(), getClanNames(), getClanPositionNames()])
            .then(([races, classes, clans, clanPositions]) => setOptions({
                races: sortedText(races),
                classes: sortedText(classes),
                clans: sortedText(clans),
                clanPositions: clanPositions ?? EMPTY_LIST,
            }))
            .catch((err) => console.error('Fehler beim Laden der Dropdown-Werte', err));
    }, []);

    useEffect(() => {
        if (!npcClass) {
            setSubclasses(EMPTY_LIST);
            return;
        }

        getSubclassNamesByClass(npcClass)
            .then((names) => setSubclasses(sortedText(names)))
            .catch((err) => {
                console.error('Fehler beim Laden der Subklassen:', err);
                setSubclasses(EMPTY_LIST);
            });
    }, [npcClass]);

    return { ...options, subclasses, locations };
}
