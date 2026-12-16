// Puts a generated interior into the map as one undoable step.

import { addElements, addLayer, batch } from '../history.js';
import { createLayer, LAYER_KIND } from '../mapDocument.js';
import { buildingTypeLabel } from './interiorRooms.js';

const LAYER_NAMES = { [LAYER_KIND.TERRAIN]: 'Gelände', [LAYER_KIND.OBJECTS]: 'Objekte', [LAYER_KIND.NOTES]: 'Notizen' };

/**
 * Floors into the first terrain layer, furniture, walls, doors and windows into the first objects layer, room names into the
 * notes layer, each of the ground level. A missing layer is created (terrain at the bottom, the others on top).
 */
export function interiorCommand(document, result, newId) {
    const commands = [];
    const created = [];
    const layerOf = (kind, index) => {
        const candidates = document.layers.filter((layer) => layer.kind === kind);
        const existing = candidates.find((layer) => layer.level === 0) ?? candidates[0];
        if (existing) return existing;
        const layer = createLayer({ id: newId(), name: LAYER_NAMES[kind], kind });
        commands.push(addLayer(layer, index ?? document.layers.length + created.length));
        created.push(layer);
        return layer;
    };
    const parts = [[LAYER_KIND.TERRAIN, result.terrain, 0], [LAYER_KIND.OBJECTS, result.objects], [LAYER_KIND.NOTES, result.notes]];
    parts.filter(([, elements]) => elements.length > 0).forEach(([kind, elements, index]) => {
        commands.push(addElements(layerOf(kind, index).id, elements));
    });
    return batch(commands, 'Interieur generieren');
}

/** German message after the generation. */
export function interiorReportText(report) {
    const parts = [`${buildingTypeLabel(report.buildingType)} generiert (Startwert ${report.seed}): ${report.building.w} × ${report.building.h} m, `
        + `${report.rooms.length} Räume (${report.rooms.join(', ')}), ${report.doors} Türen, ${report.windows} Fenster, ${report.furniture} Möbelstücke.`];
    if (report.dropped > 0) parts.push(`${report.dropped} Räume hatten keinen Platz.`);
    if (report.noStamps) parts.push('Die Bibliothek hat keine Interieur-Stempel: nur Räume, Wände, Türen und Fenster.');
    else if (report.missing.length > 0) parts.push(`Ohne Stempel in der Bibliothek: ${report.missing.join(', ')}.`);
    return parts.join(' ');
}
