// Empty preset fields of a hand-made NPC and random values for them (dialog before the save). Pure functions.

import { filterPresetRows } from './presetRowFilter.js';

const isEmptyText = (value) => String(value ?? '').trim() === '';

/** Preset fields (keys of presetFields) without text, in the order of presetFields. */
export function emptyPresetFields(form, presetFields) {
    return Object.keys(presetFields).filter((field) => isEmptyText(form[field]));
}

/**
 * A random entry per field that fits race and gender of the form (same rules as the preset dialog).
 * Fields without a fitting entry are missing in the result.
 *
 * @param {string[]} fields
 * @param {Record<string, object[]>} entriesByField loaded preset entries per field
 * @param {object} form NPC form (raceId, genderId)
 * @param {Record<string, { columns: string[], filterKeys: string[] }>} presetFields
 * @param {(count: number) => number} pickIndex random index below count
 * @returns {Record<string, object>} chosen entry per field
 */
export function randomPresetEntries(fields, entriesByField, form, presetFields, pickIndex) {
    return Object.fromEntries(fields.flatMap((field) => {
        const { columns, filterKeys } = presetFields[field];
        const fitting = filterPresetRows({
            rows: entriesByField[field] ?? [], filterKeys, columns, title: field,
            selectedGenderId: form.genderId || undefined, selectedRaceId: form.raceId || undefined, search: '',
        });
        return fitting.length > 0 ? [[field, fitting[pickIndex(fitting.length)]]] : [];
    }));
}

export const randomIndex = (count) => Math.floor(Math.random() * count);
