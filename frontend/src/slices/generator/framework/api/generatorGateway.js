import { apiClient } from '@/core/framework/http/apiClient.js';

const GENERATOR_PATH = '/api/npc-generator';

/**
 * Body: fixed values (NpcWriteDTO). classGeneration: 'RANDOM' or 'NONE' (class when none is fixed).
 * Answer: { npc, draft, portraitPrompt }. Nothing is saved.
 */
export const previewGeneratedNpc = (fixedValues, classGeneration) =>
    apiClient.post(`${GENERATOR_PATH}/previews`, fixedValues, { query: { classGeneration } });

/** relativeClasses: 'RANDOM' or 'NONE'. Answer: [{ relationType, npc, draft }]. Nothing is saved. */
export const previewFamily = (sourceDraft, memberCount, relativeClasses) =>
    apiClient.post(`${GENERATOR_PATH}/family-previews`, { source: sourceDraft, memberCount, relativeClasses });

/** Saves the NPC and its relatives in one transaction. family: [{ relationType, npc: draft }]. */
export const saveGeneratedNpc = (draft, family) => apiClient.post(`${GENERATOR_PATH}/npcs`, { npc: draft, family });

export const getPortraitConfig = () => apiClient.get(`${GENERATOR_PATH}/portraits/config`);

/** Answer: { imageDataUrl }. 503 when no image AI is configured. */
export const generatePortrait = (prompt) => apiClient.post(`${GENERATOR_PATH}/portraits`, { prompt });
