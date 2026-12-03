// Editing of an encounter in the form: texts in the fields, numbers only in the request. Pure functions.
import { parseDice } from './diceNotation.js';

export const NEW_GROUP = { name: '', monsterId: null, count: '1', hitPoints: '', armorClass: '', initiativeBonus: '' };
export const NEW_WAVE = { name: '', groups: [NEW_GROUP] };
export const NEW_ENCOUNTER = { id: null, name: '', categoryId: null, questId: null, waves: [NEW_WAVE] };

const toText = (value) => (value == null ? '' : String(value));
const toNumberOrNull = (text) => (String(text).trim() === '' ? null : Number.parseInt(text, 10));

/** Encounter of the server as form values. */
export const toEncounterDraft = (encounter) => ({
    id: encounter.id,
    name: encounter.name,
    categoryId: encounter.categoryId ?? null,
    questId: encounter.questId ?? null,
    waves: encounter.waves.map((wave) => ({
        name: wave.name ?? '',
        groups: wave.groups.map((group) => ({
            name: group.name,
            monsterId: group.monsterId ?? null,
            count: toText(group.count),
            hitPoints: group.hitPoints ?? '',
            armorClass: toText(group.armorClass),
            initiativeBonus: toText(group.initiativeBonus),
        })),
    })),
});

export const toEncounterRequest = (draft) => ({
    name: draft.name,
    categoryId: draft.categoryId,
    questId: draft.questId,
    waves: draft.waves.map((wave) => ({
        name: wave.name.trim() || null,
        groups: wave.groups.map((group) => ({
            name: group.name,
            monsterId: group.monsterId,
            count: toNumberOrNull(group.count),
            hitPoints: group.hitPoints.trim() || null,
            armorClass: toNumberOrNull(group.armorClass),
            initiativeBonus: toNumberOrNull(group.initiativeBonus),
        })),
    })),
});

const groupValid = (group) => group.name.trim() !== ''
    && Number.parseInt(group.count, 10) >= 1
    && (group.hitPoints.trim() === '' || parseDice(group.hitPoints) != null);

/** The form may be saved: a name and in every wave at least one valid group. The backend checks the limits. */
export const isEncounterValid = (draft) => draft.name.trim() !== ''
    && draft.waves.length > 0
    && draft.waves.every((wave) => wave.groups.length > 0 && wave.groups.every(groupValid));

/** Name of a wave in the list: its own name, else "Welle n". */
export const waveLabel = (wave, index) => wave.name || `Welle ${index + 1}`;

/** Short text of a group: "4 × Goblin · TP 2d6 · RK 15". */
export const groupText = (group) => [
    `${group.count} × ${group.name}`,
    group.hitPoints ? `TP ${group.hitPoints}` : null,
    group.armorClass != null ? `RK ${group.armorClass}` : null,
].filter(Boolean).join(' · ');
