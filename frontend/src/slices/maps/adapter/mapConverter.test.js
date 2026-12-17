import { test } from 'node:test';
import assert from 'node:assert/strict';

import { splitGenerated } from './mapConverter.js';

const card = (id, name, extra = {}) => ({ id, name, sourceMapId: null, isChangeOfLive: false, ...extra });

test('splitGenerated: own maps apart, generated maps grouped by town and sorted by its name', () => {
    const zell = card(1, 'Zell');
    const aberg = card(2, 'Aberg');
    const smithy = card(3, 'Schmiede (Innen)', { sourceMapId: 1 });
    const tavern = card(4, 'Taverne (Innen)', { sourceMapId: 2 });
    const bakery = card(5, 'Bäckerei (Innen)', { sourceMapId: 1 });
    const result = splitGenerated([zell, smithy, tavern, bakery], [zell, aberg, smithy, tavern, bakery]);
    assert.deepEqual(result.own, [zell]);
    assert.deepEqual(result.generated.map((group) => [group.sourceName, group.cards.map((entry) => entry.id)]), [['Aberg', [4]], ['Zell', [3, 5]]]);
});

test('splitGenerated: a town that is not in the list is named "Unbekannte Karte"', () => {
    const orphan = card(3, 'Schmiede (Innen)', { sourceMapId: 99 });
    assert.equal(splitGenerated([orphan], [orphan]).generated[0].sourceName, 'Unbekannte Karte');
});
