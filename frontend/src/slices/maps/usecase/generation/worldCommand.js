// Puts a generated world map into the map as one undoable step.

import { addElements, addLayer, batch } from '../history.js';
import { createLayer, LAYER_KIND } from '../mapDocument.js';

const TERRAIN_NAME = 'Gelände';

/**
 * Command for the result of generateWorld: the areas into the first terrain layer of the ground level, the rivers
 * after them (on top). A missing terrain layer is created at the bottom.
 */
export function worldCommand(document, result, newId) {
    const commands = [];
    const candidates = document.layers.filter((layer) => layer.kind === LAYER_KIND.TERRAIN);
    let terrain = candidates.find((layer) => layer.level === 0) ?? candidates[0];
    if (!terrain) {
        terrain = createLayer({ id: newId(), name: TERRAIN_NAME, kind: LAYER_KIND.TERRAIN });
        commands.push(addLayer(terrain, 0));
    }
    const elements = [...result.terrain, ...result.rivers];
    if (elements.length > 0) commands.push(addElements(terrain.id, elements));
    return batch(commands, 'Weltkarte generieren');
}

/** Message after the generation. */
export const worldReportText = (report) => `Weltkarte generiert: ${report.areas} Gebiete, ${report.rivers} Flüsse, `
    + `${report.landPercent} % Land (Startwert ${report.seed}). Ctrl+Z entfernt alles.`;
