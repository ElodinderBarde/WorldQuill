// Puts a generated settlement into the map as one undoable step.

import { addElements, addLayer, batch, changeSetting } from '../history.js';
import { createLayer, LAYER_KIND } from '../mapDocument.js';
import { POPULATION_KEY, STOCK_KEY } from '../publicationReport.js';

const TERRAIN_NAME = 'Gelände';
const OBJECTS_NAME = 'Objekte';
const STREETS_NAME = 'Strassen';

/**
 * Command for the result of generateSettlement. Ground and water go into the first terrain layer; streets and plazas
 * into the terrain layer "Strassen" right above it, so the user can hide or lock them alone; stamps into the first
 * objects layer of the ground level. A missing layer is created. The population stays in the document:
 * the publish dialog suggests it for the families in the dwellings. options.stockShops (boolean): the publish dialog
 * prechecks "Sortiment aus Item-Presets"; undefined leaves the document as it is.
 */
export function settlementCommand(document, result, newId, options = {}) {
    const commands = [];
    const layerOf = (kind, name, index, matches = () => true) => {
        const candidates = document.layers.filter((layer) => layer.kind === kind && matches(layer));
        const existing = candidates.find((layer) => layer.level === 0) ?? candidates[0];
        if (existing) return existing;
        const created = createLayer({ id: newId(), name, kind });
        commands.push(addLayer(created, index));
        return created;
    };
    const isStreetLayer = (layer) => layer.name === STREETS_NAME;
    const terrain = layerOf(LAYER_KIND.TERRAIN, TERRAIN_NAME, 0, (layer) => !isStreetLayer(layer));
    // A created terrain layer sits at index 0 once the commands run, so the next layers go right above it.
    const terrainIndex = document.layers.includes(terrain) ? document.layers.indexOf(terrain) : 0;
    const streetElements = result.streets ?? [];
    const streets = streetElements.length > 0
        ? layerOf(LAYER_KIND.TERRAIN, STREETS_NAME, terrainIndex + 1, isStreetLayer) : null;
    const streetsIndex = streets ? (document.layers.includes(streets) ? document.layers.indexOf(streets) : terrainIndex + 1) : terrainIndex;
    const objects = layerOf(LAYER_KIND.OBJECTS, OBJECTS_NAME, streetsIndex + 1);
    if (result.terrain.length > 0) commands.push(addElements(terrain.id, result.terrain));
    if (streets) commands.push(addElements(streets.id, streetElements));
    if (result.objects.length > 0) commands.push(addElements(objects.id, result.objects));
    const population = result.report?.population;
    if (Number.isInteger(population)) {
        commands.push(changeSetting(POPULATION_KEY, document[POPULATION_KEY] ?? null, population));
    }
    if (typeof options.stockShops === 'boolean') {
        commands.push(changeSetting(STOCK_KEY, document[STOCK_KEY] ?? null, options.stockShops));
    }
    return batch(commands, 'Ortschaft generieren');
}
