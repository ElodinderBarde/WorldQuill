import { useCallback, useEffect, useRef, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import {
    getNpcById, getSubclassesByClassId, updateNpcAttribute, updateNpcBasics, updateNpcHome, updateNpcPlace, updateNpcStats,
} from '../framework/api/npcGateway.js';
import { createPresetEntry, getPresetEntries } from '../framework/api/npcLookupGateway.js';
import { PRESET_FIELDS } from '../adapter/presetFieldConfig.js';
import { NPC_FIELDS, suggestionTexts, toBasicsRequest, toPlaceRequest, toStatsRequest } from '../adapter/npcEditFields.js';
import { newEntryFieldsFor, presetText } from './presetText.js';
import { resolveOrCreateId } from './resolveOrCreateId.js';

const PRESET_GATEWAY = { getEntries: getPresetEntries, createEntry: createPresetEntry };
const IDLE = { busy: false, message: null };

// A new name belongs to race and gender of the NPC (same rule as on the create page).
function nameContext(presetField, npc) {
    const ids = npc?.attributeIds ?? {};
    const draft = { raceId: ids.RACE, genderId: ids.GENDER };
    const raceOf = (entry) => Number(entry?.race?.id);
    const genderOf = (entry) => Number(entry?.gender?.id);
    const contextFilter = presetField === 'vorname'
        ? (entry) => raceOf(entry) === Number(draft.raceId) && genderOf(entry) === Number(draft.genderId)
        : presetField === 'nachname' ? (entry) => raceOf(entry) === Number(draft.raceId) : undefined;
    return { contextFilter, newEntryFields: newEntryFieldsFor(presetField, draft) };
}

/**
 * NPC page: loads the NPC and saves single values. Every save answers with the changed NPC; the page shows it at once.
 * Errors of the backend (for example a name that exists) appear in status.message.
 */
export function useNpcEditor(npcId) {
    const load = useCallback(() => (npcId ? getNpcById(npcId) : null), [npcId]);
    const { data: npc, setData: setNpc, loading } = useResource(load, null);
    const [status, setStatus] = useState(IDLE);
    const [suggestions, setSuggestions] = useState({});
    const [subclasses, setSubclasses] = useState([]);
    const loadedPresets = useRef(new Set());
    const classId = npc?.attributeIds?.CLASS ?? null;

    useEffect(() => {
        let active = true;
        if (classId == null) {
            setSubclasses([]);
            return undefined;
        }
        getSubclassesByClassId(classId)
            .then((list) => { if (active) setSubclasses(list ?? []); })
            .catch(() => { if (active) setSubclasses([]); });
        return () => { active = false; };
    }, [classId]);

    const run = useCallback(async (call) => {
        setStatus({ busy: true, message: null });
        try {
            const updated = await call();
            if (updated) setNpc(updated);
            setStatus(IDLE);
            return true;
        } catch (error) {
            setStatus({ busy: false, message: error?.message ?? 'Speichern fehlgeschlagen.' });
            return false;
        }
    }, [setNpc]);

    /** Suggestions of a free text field, loaded once per field. */
    const loadSuggestions = useCallback((presetField) => {
        if (loadedPresets.current.has(presetField)) return;
        loadedPresets.current.add(presetField);
        const { resource, entryValueKey } = PRESET_FIELDS[presetField];
        getPresetEntries(resource)
            .then((entries) => setSuggestions((current) => ({ ...current, [presetField]: suggestionTexts(entryValueKey, entries ?? []) })))
            .catch(() => loadedPresets.current.delete(presetField));
    }, []);

    /** Free text value: an existing entry with this text, or a new entry. Empty text clears the value. */
    const saveText = useCallback((attribute, text) => run(async () => {
        const { presetField } = NPC_FIELDS[attribute];
        const config = PRESET_FIELDS[presetField];
        const valueId = await resolveOrCreateId({
            resource: config.resource,
            value: presetText(presetField, text),
            idKey: config.idKey,
            matchField: config.matchField,
            ...nameContext(presetField, npc),
        }, PRESET_GATEWAY);
        // A new text is a new suggestion next time.
        loadedPresets.current.delete(presetField);
        return updateNpcAttribute(npc.npcId, attribute, valueId);
    }), [npc, run]);

    /** Value of a fixed list (race, level, ...); null clears it. */
    const saveChoice = useCallback((attribute, valueId) =>
        run(() => updateNpcAttribute(npc.npcId, attribute, valueId)), [npc, run]);

    const saveBasics = useCallback((draft) => run(() => updateNpcBasics(npc.npcId, toBasicsRequest(draft))), [npc, run]);

    const saveStats = useCallback((draft) => run(() => updateNpcStats(npc.npcId, toStatsRequest(draft))), [npc, run]);

    const savePlace = useCallback((draft) => run(() => updateNpcPlace(npc.npcId, toPlaceRequest(draft))), [npc, run]);

    /** Home and optionally a marker on its map; null location removes both. */
    const saveHome = useCallback((locationId, markerId) =>
        run(() => updateNpcHome(npc.npcId, { locationId, markerId: locationId == null ? null : markerId })), [npc, run]);

    return {
        npc, loading, status, suggestions, subclasses,
        loadSuggestions, saveText, saveChoice, saveBasics, saveStats, savePlace, saveHome,
    };
}
