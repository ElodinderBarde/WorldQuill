import { useEffect, useState } from 'react';
import { getClans } from '@/slices/clan/framework/api/clanGateway.js';
import { getSubclassesByClassId } from '@/slices/npc/framework/api/npcGateway.js';
import { useNpcCreateLookups } from '@/slices/npc/usecase/useNpcCreateLookups.js';
import { getLevels } from '../framework/api/generatorLookupGateway.js';

const EMPTY_LIST = [];
const asList = (value) => (Array.isArray(value) ? value : EMPTY_LIST);

/** Select lists of the generator form: the lists of the NPC create form plus clans, levels and subclasses. */
export function useGeneratorLookups(classId) {
    const npcLookups = useNpcCreateLookups();
    const [clans, setClans] = useState(EMPTY_LIST);
    const [levels, setLevels] = useState(EMPTY_LIST);
    const [subclasses, setSubclasses] = useState(EMPTY_LIST);

    useEffect(() => {
        getClans().then((values) => setClans(asList(values)))
            .catch((err) => console.error('Fehler beim Laden der Clans:', err));
        getLevels().then((values) => setLevels(asList(values)))
            .catch((err) => console.error('Fehler beim Laden der Stufen:', err));
    }, []);

    useEffect(() => {
        if (!classId) {
            setSubclasses(EMPTY_LIST);
            return;
        }
        getSubclassesByClassId(classId)
            .then((values) => setSubclasses(asList(values)))
            .catch((err) => console.error('Fehler beim Laden der Subklassen:', err));
    }, [classId]);

    return { ...npcLookups, clans, levels, subclasses };
}
