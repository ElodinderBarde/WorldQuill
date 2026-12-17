import { test } from 'node:test';
import assert from 'node:assert/strict';

import { caveTextures, isTextured } from './caveLook.js';

test('caves are textured unless the user switched it off', () => {
    assert.equal(isTextured({ wallColor: '#333333' }), true);
    assert.equal(isTextured({ textured: true }), true);
    assert.equal(isTextured({ textured: false }), false);
});

test('the wall texture follows the wall colour', () => {
    const textures = caveTextures({ wallColor: '#3b332b' });
    assert.equal(textures.wall.base, '#3b332b');
    assert.equal(textures.rock.pattern, 'gravel');
});
