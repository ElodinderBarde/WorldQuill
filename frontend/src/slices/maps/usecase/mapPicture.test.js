import { test } from 'node:test';
import assert from 'node:assert/strict';

import { LAYER_KIND, VISIBILITY } from './mapDocument.js';
import { BACKGROUND_KEY, MAP_PICTURE, pictureLayersOf, pictureRatio } from './mapPicture.js';

const layer = (id, kind, { level = 0, visibility = VISIBILITY.VISIBLE, elements = [{ id: 'e' }] } = {}) => ({
    id, name: id, kind, level, visibility, elements,
});

test('preview scales the width to 480 pixels', () => {
    assert.equal(pictureRatio(MAP_PICTURE.PREVIEW, 960, 2000), 0.5);
});

test('layer picture scales the long side to 4096 pixels', () => {
    assert.equal(pictureRatio(MAP_PICTURE.LAYER, 1024, 2048), 2);
    assert.equal(pictureRatio(MAP_PICTURE.LAYER, 2048, 1024), 2);
});

test('picture layers: ground first, no notes, no grid, no empty layers', () => {
    const document = {
        layers: [
            layer('gelaende', LAYER_KIND.TERRAIN),
            layer('leer', LAYER_KIND.OBJECTS, { elements: [] }),
            layer('raster', LAYER_KIND.GRID, { elements: [] }),
            layer('objekte', LAYER_KIND.OBJECTS),
            layer('notizen', LAYER_KIND.NOTES),
        ],
    };

    assert.deepEqual(pictureLayersOf(document).map((entry) => entry.key), [BACKGROUND_KEY, 'gelaende', 'objekte']);
});

test('hidden layers and other height levels are hidden by default', () => {
    const document = {
        layers: [
            layer('boden', LAYER_KIND.OBJECTS),
            layer('kanal', LAYER_KIND.TERRAIN, { level: -1 }),
            layer('geheim', LAYER_KIND.OBJECTS, { visibility: VISIBILITY.HIDDEN }),
        ],
    };

    const hidden = Object.fromEntries(pictureLayersOf(document).map((entry) => [entry.key, entry.hiddenByDefault]));
    assert.deepEqual(hidden, { [BACKGROUND_KEY]: false, boden: false, kanal: true, geheim: true });
    const levelHidden = pictureLayersOf({ ...document, levels: { active: 0, hidden: [0] } });
    assert.equal(levelHidden.find((entry) => entry.key === 'boden').hiddenByDefault, true, 'eye of the level');
});
