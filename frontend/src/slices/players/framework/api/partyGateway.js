import { apiClient } from '@/core/framework/http/apiClient.js';

const PARTIES_PATH = '/api/parties';
const INVENTORY_PATH = '/api/inventory-items';
const CHARACTERS_PATH = '/api/player-characters';
// Update of a whole party: one D&D Beyond request per member.
const PARTY_REFRESH_TIMEOUT_MS = 120000;

/** [{ id, name, purse, members: [{ id, characterName, playerName }], active }] */
export const getParties = () => apiClient.get(PARTIES_PATH);

export const createParty = (name) => apiClient.post(PARTIES_PATH, { name });

export const renameParty = (partyId, name) => apiClient.put(`${PARTIES_PATH}/${partyId}`, { name });

export const deleteParty = (partyId) => apiClient.delete(`${PARTIES_PATH}/${partyId}`);

/** partyId null: no active party, home and combat show all player characters. */
export const setActiveParty = (partyId) => apiClient.put(`${PARTIES_PATH}/active`, { partyId });

export const updatePartyPurse = (partyId, purse) => apiClient.put(`${PARTIES_PATH}/${partyId}/purse`, purse);

/** Answer: [{ characterId, characterName, ok, message }] */
export const refreshParty = (partyId) =>
    apiClient.post(`${PARTIES_PATH}/${partyId}/refresh`, undefined, { timeoutMs: PARTY_REFRESH_TIMEOUT_MS });

export const assignParty = (characterId, partyId) => apiClient.put(`${CHARACTERS_PATH}/${characterId}/party`, { partyId });

export const renamePlayer = (characterId, playerName) =>
    apiClient.patch(`${CHARACTERS_PATH}/${characterId}/player-name`, { playerName });

export const updateCharacterPurse = (characterId, purse) => apiClient.put(`${CHARACTERS_PATH}/${characterId}/purse`, purse);

/** holder: { playerCharacterId } or { partyId } */
export const getInventory = (holder) => apiClient.get(INVENTORY_PATH, { query: holder });

/** entry: holder plus { itemId } or { customName }, quantity, note */
export const addInventoryItem = (entry) => apiClient.post(INVENTORY_PATH, entry);

/** Quantity 0 removes the entry. */
export const changeInventoryQuantity = (entryId, quantity) =>
    apiClient.put(`${INVENTORY_PATH}/${entryId}/quantity`, { quantity });

export const moveInventoryItem = (entryId, holder, quantity = null) =>
    apiClient.put(`${INVENTORY_PATH}/${entryId}/holder`, { ...holder, quantity });

export const deleteInventoryItem = (entryId) => apiClient.delete(`${INVENTORY_PATH}/${entryId}`);
