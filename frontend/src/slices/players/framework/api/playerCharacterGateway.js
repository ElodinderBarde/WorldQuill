import { apiClient } from '@/core/framework/http/apiClient.js';

const CHARACTERS_PATH = '/api/player-characters';
// D&D Beyond can be slow; the backend waits up to 15 seconds itself.
const IMPORT_TIMEOUT_MS = 30000;

export const getPlayerCharacters = () => apiClient.get(CHARACTERS_PATH);

export const getPlayerCharacter = (characterId) => apiClient.get(`${CHARACTERS_PATH}/${characterId}`);

export function importCharacterPdf(file) {
    const form = new FormData();
    form.append('file', file);
    return apiClient.post(`${CHARACTERS_PATH}/imports/pdf`, form, { timeoutMs: IMPORT_TIMEOUT_MS });
}

export const importCharacterFromDndBeyond = (url) =>
    apiClient.post(`${CHARACTERS_PATH}/imports/dndbeyond`, { url }, { timeoutMs: IMPORT_TIMEOUT_MS });

export const refreshPlayerCharacter = (characterId) =>
    apiClient.post(`${CHARACTERS_PATH}/${characterId}/refresh`, undefined, { timeoutMs: IMPORT_TIMEOUT_MS });

export const updateHitPoints = (characterId, current, temporary) =>
    apiClient.put(`${CHARACTERS_PATH}/${characterId}/hit-points`, { current, temporary });

export const deletePlayerCharacter = (characterId) => apiClient.delete(`${CHARACTERS_PATH}/${characterId}`);

/** New character without import (CharacterSheetRequest). */
export const createPlayerCharacter = (sheet) => apiClient.post(CHARACTERS_PATH, sheet);

/** Changes the sheet; an update from D&D Beyond overwrites the sheet values again. */
export const updateCharacterSheet = (characterId, sheet) => apiClient.put(`${CHARACTERS_PATH}/${characterId}/sheet`, sheet);

/** ability: { kind, name, description, ruleRef, attackBonus, damageDice, damageType }. Answer: the character. */
export const addCharacterAbility = (characterId, ability) => apiClient.post(`${CHARACTERS_PATH}/${characterId}/abilities`, ability);

export const updateCharacterAbility = (characterId, abilityId, ability) =>
    apiClient.put(`${CHARACTERS_PATH}/${characterId}/abilities/${abilityId}`, ability);

export const removeCharacterAbility = (characterId, abilityId) =>
    apiClient.delete(`${CHARACTERS_PATH}/${characterId}/abilities/${abilityId}`);

/** Spells, class features and feats of the official rules by name; exact: only equal names. */
export const searchRuleAbilities = (query, exact = false) =>
    apiClient.get(`/api/rules/abilities?q=${encodeURIComponent(query)}&exact=${exact}`);
