import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPresetEntry, getPresetEntries } from '@/slices/npc/framework/api/npcLookupGateway.js';
import { PRESET_FIELDS, toPresetSelection } from '@/slices/npc/adapter/presetFieldConfig.js';
import { resolveOrCreateId } from '@/slices/npc/usecase/resolveOrCreateId.js';
import { presetText } from '@/slices/npc/usecase/presetText.js';
import {
    generatePortrait,
    getPortraitConfig,
    previewFamily,
    previewGeneratedNpc,
    saveGeneratedNpc,
} from '../framework/api/generatorGateway.js';
import { toFullName } from '../adapter/relationLabels.js';
import {
    INITIAL_GENERATOR_FORM,
    applyPendingTexts,
    changeAbility,
    changeField,
    familyMemberCount,
    npcClassGeneration,
    relativeClassGeneration,
    newEntryFieldsFor,
    pendingTexts,
    resolvePendingIds,
    selectPreset,
    toFixedValues,
    typePreset,
} from './generatorForm.js';
import { useGeneratorLookups } from './useGeneratorLookups.js';

const PRESET_GATEWAY = { getEntries: getPresetEntries, createEntry: createPresetEntry };
const NO_FAMILY = [];
const IDLE = { busy: false, message: '', error: false };
const LASTNAME_FIELD = 'nachname';

// An existing name only counts when it belongs to the race (first name: and gender) of the NPC.
function nameContextFilter(field, draft) {
    const raceOf = (entry) => Number(entry?.race?.id ?? entry?.raceId);
    const genderOf = (entry) => Number(entry?.gender?.id ?? entry?.genderId);
    if (field === 'vorname') return (entry) => raceOf(entry) === draft.raceId && genderOf(entry) === draft.genderId;
    if (field === LASTNAME_FIELD) return (entry) => raceOf(entry) === draft.raceId;
    return undefined;
}

function resolvePresetId(field, text, draft) {
    const { resource, idKey, matchField } = PRESET_FIELDS[field];
    return resolveOrCreateId({
        resource,
        value: presetText(field, text),
        idKey,
        matchField,
        contextFilter: nameContextFilter(field, draft),
        newEntryFields: newEntryFieldsFor(field, draft),
    }, PRESET_GATEWAY);
}

const errorText = (err) => err?.message || 'Unbekannter Fehler';

/**
 * State of the generator page. Generating never saves; save() saves the NPC, its relatives and both
 * directions of every relation in one request. Free texts become preset entries only on save.
 */
export function useNpcGenerator() {
    const [form, setForm] = useState(INITIAL_GENERATOR_FORM);
    const [generated, setGenerated] = useState(null);
    const [family, setFamily] = useState(NO_FAMILY);
    const [portrait, setPortrait] = useState({ available: false, imageUrl: null, busy: false });
    const [status, setStatus] = useState(IDLE);
    const [presetField, setPresetField] = useState(null);
    // Relative whose character sheet the preview shows; null = the generated NPC itself.
    const [viewedRelativeKey, setViewedRelativeKey] = useState(null);
    const lookups = useGeneratorLookups(form.classId);
    const viewedRelative = useMemo(
        () => family.find((relative) => relative.key === viewedRelativeKey) ?? null,
        [family, viewedRelativeKey]
    );

    useEffect(() => {
        getPortraitConfig()
            .then(({ available }) => setPortrait((current) => ({ ...current, available })))
            .catch(() => setPortrait((current) => ({ ...current, available: false })));
    }, []);

    const run = useCallback(async (action, successMessage) => {
        setStatus({ busy: true, message: '', error: false });
        try {
            await action();
            setStatus({ busy: false, message: successMessage ?? '', error: false });
        } catch (err) {
            console.error(err);
            setStatus({ busy: false, message: errorText(err), error: true });
        }
    }, []);

    const loadFamily = useCallback(async (source, count, relativeClasses) => {
        if (count === 0) {
            setViewedRelativeKey(null);
            setFamily(NO_FAMILY);
            return;
        }
        // Relatives take over the last name; a new last name exists only as text until saving.
        const inheritedTexts = source.pending.filter(({ field }) => field === LASTNAME_FIELD);
        const relatives = await previewFamily(source.draft, count, relativeClasses);
        setViewedRelativeKey(null);
        setFamily(relatives.map((relative, index) => ({ key: String(index), ...applyPendingTexts(relative, inheritedTexts) })));
    }, []);

    const generate = useCallback(() => run(async () => {
        const pending = pendingTexts(form);
        const result = applyPendingTexts(await previewGeneratedNpc(toFixedValues(form), npcClassGeneration(form)), pending);
        const source = { ...result, pending, saved: false };
        setGenerated(source);
        setPortrait((current) => ({ ...current, imageUrl: null }));
        await loadFamily(source, familyMemberCount(form), relativeClassGeneration(form));
    }), [form, loadFamily, run]);

    const regenerateFamily = useCallback(() => {
        if (!generated) return undefined;
        return run(() => loadFamily(generated, familyMemberCount(form), relativeClassGeneration(form)));
    }, [form, generated, loadFamily, run]);

    const save = useCallback(() => {
        if (!generated || generated.saved) return undefined;
        return run(async () => {
            const draft = await resolvePendingIds(generated.draft, generated.pending, resolvePresetId);
            const lastnameIsNew = generated.pending.some(({ field }) => field === LASTNAME_FIELD);
            const relatives = family.map(({ relationType, draft: relativeDraft }) => ({
                relationType,
                npc: lastnameIsNew ? { ...relativeDraft, lastnameId: draft.lastnameId } : relativeDraft,
            }));
            await saveGeneratedNpc(draft, relatives);
            setGenerated((current) => ({ ...current, saved: true }));
        }, `${toFullName(generated.npc)} gespeichert${family.length > 0 ? ` mit ${family.length} Verwandten` : ''}.`);
    }, [family, generated, run]);

    const createPortrait = useCallback(() => {
        if (!generated) return undefined;
        setPortrait((current) => ({ ...current, busy: true }));
        return run(async () => {
            try {
                const { imageDataUrl } = await generatePortrait(generated.portraitPrompt);
                setPortrait((current) => ({ ...current, imageUrl: imageDataUrl }));
            } finally {
                setPortrait((current) => ({ ...current, busy: false }));
            }
        });
    }, [generated, run]);

    const selectPresetEntry = useCallback((entry) => {
        const { value, id } = toPresetSelection(presetField, entry);
        setForm((current) => selectPreset(current, presetField, value, id));
        setPresetField(null);
    }, [presetField]);

    return {
        form,
        lookups,
        generated,
        family,
        viewedRelative,
        viewRelative: setViewedRelativeKey,
        viewGeneratedNpc: () => setViewedRelativeKey(null),
        portrait,
        status,
        changeField: (name, value) => setForm((current) => changeField(current, name, value)),
        changeAbility: (key, value) => setForm((current) => changeAbility(current, key, value)),
        typePreset: (field, text) => setForm((current) => typePreset(current, field, text)),
        resetForm: () => setForm(INITIAL_GENERATOR_FORM),
        generate,
        regenerateFamily,
        save,
        createPortrait,
        preset: {
            field: presetField,
            open: setPresetField,
            close: () => setPresetField(null),
            select: selectPresetEntry,
        },
    };
}
