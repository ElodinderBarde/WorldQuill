import { useCallback, useEffect, useMemo, useState } from 'react';
import { addNpcRelative, createNpc, getSubclassesByClassId } from '../framework/api/npcGateway.js';
import { createPresetEntry, getDefaultStats, getPresetEntries } from '../framework/api/npcLookupGateway.js';
import { PRESET_FIELDS, toPresetSelection } from '../adapter/presetFieldConfig.js';
import { toCreateNpcPayload, toNpcDraftViewModel } from '../adapter/npcCreateConverter.js';
import {
    INITIAL_NPC_FORM,
    INITIAL_NPC_STATS,
    applyNpcFormChange,
    applyPresetSelection,
    applyStatChange,
    findMissingSelection,
    resetStatsAfterCreate,
} from './npcCreateForm.js';
import { RANDOM_STATS_MAX_TOTAL, RANDOM_STATS_MIN_VALUE, rollStatsWithTotalConstraint } from './statsRoller.js';
import { shopTypesAtLocation, shopsAtLocationOfType } from './npcLocationRules.js';
import { resolveOrCreateId } from './resolveOrCreateId.js';
import { newEntryFieldsFor, presetText } from './presetText.js';
import { useNpcCreateLookups } from './useNpcCreateLookups.js';
import { withRelative, withoutRelative } from './relativeDraft.js';
import { emptyPresetFields, randomIndex, randomPresetEntries } from './emptyFieldFill.js';
import { PresetEntryError, npcSaveFailureMessage } from './npcSaveError.js';

const PRESET_GATEWAY = { getEntries: getPresetEntries, createEntry: createPresetEntry };
const EMPTY_LIST = [];

// Names must match the selected race (first and last name) and gender (first name).
function contextFilterFor(field, form) {
    const raceOf = (entry) => Number(entry?.raceId ?? entry?.race_id ?? entry?.race?.id);
    const genderOf = (entry) => Number(entry?.genderId ?? entry?.gender_id ?? entry?.gender?.id);

    if (field === 'vorname') {
        return (entry) => raceOf(entry) === Number(form.raceId) && genderOf(entry) === Number(form.genderId);
    }
    if (field === 'nachname') return (entry) => raceOf(entry) === Number(form.raceId);
    return undefined;
}

// The new NPC exists only after the save: its relatives are linked afterwards.
const linkRelatives = (npcId, relatives) =>
    Promise.all(relatives.map((relative) => addNpcRelative(npcId, relative.npcId, relative.relationType)));

async function resolvePresetIds(form) {
    const ids = {};
    for (const [field, config] of Object.entries(PRESET_FIELDS)) {
        ids[config.payloadIdKey] = await resolvePresetId(field, config, form);
    }
    return ids;
}

/** The error names the entry, so the user knows which field to change. */
async function resolvePresetId(field, config, form) {
    const value = presetText(field, form[field]);
    try {
        return await resolveOrCreateId(
            {
                resource: config.resource,
                value,
                idKey: config.idKey,
                matchField: config.matchField,
                contextFilter: contextFilterFor(field, form),
                // Without race and gender a new name breaks the save of the NPC (backend checks both).
                newEntryFields: newEntryFieldsFor(field, form),
            },
            PRESET_GATEWAY
        );
    } catch (err) {
        throw new PresetEntryError(value, err);
    }
}

/** prefill: form fields that every new NPC starts with (e.g. the workplace from the shop page); keep it stable. */
export function useNpcCreate(prefill = null) {
    const startForm = useMemo(() => ({ ...INITIAL_NPC_FORM, ...prefill }), [prefill]);
    const [form, setForm] = useState(startForm);
    const [stats, setStats] = useState(INITIAL_NPC_STATS);
    const [subclasses, setSubclasses] = useState(EMPTY_LIST);
    const [presetField, setPresetField] = useState(null);
    const [relatives, setRelatives] = useState(EMPTY_LIST);
    const [emptyFields, setEmptyFields] = useState(null);
    const lookups = useNpcCreateLookups();

    useEffect(() => {
        getDefaultStats().then(setStats).catch((err) => console.error('Fehler beim Laden der Werte:', err));
    }, []);

    useEffect(() => {
        if (!form.classId) {
            setSubclasses(EMPTY_LIST);
            return;
        }
        getSubclassesByClassId(form.classId)
            .then(setSubclasses)
            .catch((err) => console.error('Fehler beim Laden der Subklassen:', err));
    }, [form.classId]);

    const handleChange = useCallback((event) => {
        const { name, value } = event.target;
        setForm((current) => applyNpcFormChange(current, name, value));
    }, []);

    const changeStat = useCallback((key, value) => setStats((current) => applyStatChange(current, key, value)), []);

    const rollStats = useCallback(() => {
        setStats(rollStatsWithTotalConstraint(RANDOM_STATS_MIN_VALUE, RANDOM_STATS_MAX_TOTAL));
    }, []);

    const selectPreset = useCallback((entry) => {
        const { value, id } = toPresetSelection(presetField, entry);
        setForm((current) => applyPresetSelection(current, presetField, value, id));
        setPresetField(null);
    }, [presetField]);

    const save = useCallback(async (formToSave) => {
        let created;
        try {
            const presetIds = await resolvePresetIds(formToSave);
            created = await createNpc(toCreateNpcPayload(formToSave, stats, presetIds));
        } catch (err) {
            console.error(err);
            alert(npcSaveFailureMessage(err));
            return;
        }
        setForm(startForm);
        setStats(resetStatsAfterCreate);
        setRelatives(EMPTY_LIST);
        try {
            await linkRelatives(created.npcId, relatives);
            alert('NPC erfolgreich erstellt!');
        } catch (err) {
            console.error(err);
            alert('NPC erstellt. Die Verwandtschaft ist nicht vollständig gespeichert: bitte auf der NPC-Seite prüfen.');
        }
    }, [stats, relatives, startForm]);

    /** Checks the selection; with empty fields the dialog asks first (emptyFields), otherwise it saves. */
    const submit = useCallback(() => {
        const missingSelection = findMissingSelection(form);
        if (missingSelection) {
            alert(missingSelection);
            return;
        }
        const empty = emptyPresetFields(form, PRESET_FIELDS);
        if (empty.length > 0) {
            setEmptyFields(empty);
            return;
        }
        save(form);
    }, [form, save]);

    const fillEmptyAndSave = useCallback((fields) => {
        const chosen = randomPresetEntries(fields, lookups.presetEntries, form, PRESET_FIELDS, randomIndex);
        const filled = Object.entries(chosen).reduce((current, [field, entry]) => {
            const { value, id } = toPresetSelection(field, entry);
            return applyPresetSelection(current, field, value, id);
        }, form);
        setEmptyFields(null);
        setForm(filled);
        save(filled);
    }, [form, lookups.presetEntries, save]);

    const keepEmptyAndSave = useCallback(() => {
        setEmptyFields(null);
        save(form);
    }, [form, save]);

    const addRelative = useCallback((entry) => setRelatives((current) => withRelative(current, entry)), []);
    const removeRelative = useCallback((npcId) => setRelatives((current) => withoutRelative(current, npcId)), []);

    const availableShopTypes = useMemo(
        () => shopTypesAtLocation(lookups.shopTypes, lookups.shops, form.location),
        [lookups.shopTypes, lookups.shops, form.location]
    );
    const availableShops = useMemo(
        () => shopsAtLocationOfType(lookups.shops, form.location, form.shopType),
        [lookups.shops, form.location, form.shopType]
    );
    const npcDraft = useMemo(() => toNpcDraftViewModel(form, stats, lookups), [form, stats, lookups]);

    return {
        form,
        stats,
        lookups,
        subclasses,
        availableShopTypes,
        availableShops,
        npcDraft,
        handleChange,
        changeStat,
        rollStats,
        submit,
        emptyCheck: emptyFields && {
            fields: emptyFields,
            fill: fillEmptyAndSave,
            keepEmpty: keepEmptyAndSave,
            cancel: () => setEmptyFields(null),
        },
        relatives: { entries: relatives, add: addRelative, remove: removeRelative },
        preset: {
            field: presetField,
            open: setPresetField,
            close: () => setPresetField(null),
            select: selectPreset,
        },
    };
}
