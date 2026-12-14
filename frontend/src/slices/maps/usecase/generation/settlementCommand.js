// Puts a generated settlement into the map as one undoable step.

import { addElements, addLayer, batch, changeSetting } from '../history.js';
import { createLayer, LAYER_KIND } from '../mapDocument.js';
import { POPULATION_KEY } from '../publicationReport.js';

const TERRAIN_NAME = 'Gelände';
const OBJECTS_NAME = 'Objekte';

/**
 * Command for the result of generateSettlement. Water, roads and the plaza go into the first terrain layer, stamps
 * into the first objects layer of the ground level. A missing layer is created. The population stays in the document:
 * the publish dialog suggests it for the families in the dwellings.
 */
export function settlementCommand(document, result, newId) {
    const commands = [];
    const layerOf = (kind, name, index) => {
        const existing = document.layers.find((layer) => layer.kind === kind && layer.level === 0)
            ?? document.layers.find((layer) => layer.kind === kind);
        if (existing) return existing;
        const created = createLayer({ id: newId(), name, kind });
        commands.push(addLayer(created, index));
        return created;
    };
    const terrain = layerOf(LAYER_KIND.TERRAIN, TERRAIN_NAME, 0);
    // A created terrain layer sits at index 0 once the commands run, so the objects go right above it.
    const terrainIndex = document.layers.includes(terrain) ? document.layers.indexOf(terrain) : 0;
    const objects = layerOf(LAYER_KIND.OBJECTS, OBJECTS_NAME, terrainIndex + 1);
    if (result.terrain.length > 0) commands.push(addElements(terrain.id, result.terrain));
    if (result.objects.length > 0) commands.push(addElements(objects.id, result.objects));
    const population = result.report?.population;
    if (Number.isInteger(population)) {
        commands.push(changeSetting(POPULATION_KEY, document[POPULATION_KEY] ?? null, population));
    }
    return batch(commands, 'Ortschaft generieren');
}
