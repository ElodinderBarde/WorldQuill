import { apiClient } from '@/core/framework/http/apiClient.js';

const RULES_PATH = '/api/settlement-rules';

export const getSettlementRules = () => apiClient.get(RULES_PATH);

/** Worlds, factions, place kinds, map types, shop types with positions ([{ id, name }]) and places, for the dropdowns. */
export const getSettlementRuleOptions = () => apiClient.get(`${RULES_PATH}/options`);

export const createSettlementRule = (request) => apiClient.post(RULES_PATH, request);

/** 409 when the rule changed in between (request.version is stale). */
export const updateSettlementRule = (ruleId, request) => apiClient.put(`${RULES_PATH}/${ruleId}`, request);

export const deleteSettlementRule = (ruleId) => apiClient.delete(`${RULES_PATH}/${ruleId}`);

/** Test run of the rules for a place: { place, shops, forbiddenShopTypes, specialNotes, appliedRules, conflicts }. */
export const planSettlement = (placeId, mapType, seed) =>
    apiClient.post(`${RULES_PATH}/plan`, { placeId, mapType: mapType || null, seed });

/** New generated name, free in the world and not in excludedNames. */
export const generateShopName = (worldId, shopTypeId, excludedNames) =>
    apiClient.post(`${RULES_PATH}/names`, { worldId, shopTypeId, excludedNames });

/** Duplicate check of a typed name: { taken, hint }. Only a hint, never a refusal. */
export const checkShopName = (worldId, name) =>
    apiClient.get(`${RULES_PATH}/names/check`, { query: { worldId: worldId ?? undefined, name } });

/** List "Tagesablauf": per shop type { shopTypeId, shopTypeName, workTimes, guestTimes, guestWeight, custom }. */
export const getDayRoutines = () => apiClient.get(`${RULES_PATH}/day-routines`);

/** Own rule of a shop type: { workTimes, guestTimes, guestWeight }; answers the saved row. */
export const saveDayRoutine = (shopTypeId, request) => apiClient.put(`${RULES_PATH}/day-routines/${shopTypeId}`, request);

/** Back to the default of the code; answers the row with the default. */
export const resetDayRoutine = (shopTypeId) => apiClient.delete(`${RULES_PATH}/day-routines/${shopTypeId}`);
