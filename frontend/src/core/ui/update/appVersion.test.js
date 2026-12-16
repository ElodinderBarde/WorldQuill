import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isNewVersion, moduleScriptOf, pathOf } from './appVersion.js';

const HTML = '<head><script type="module" crossorigin src="/assets/index-AbC123.js"></script></head>';

test('the main script comes from index.html', () => {
    assert.equal(moduleScriptOf(HTML), '/assets/index-AbC123.js');
    assert.equal(moduleScriptOf('<html></html>'), null);
    assert.equal(pathOf('https://realmquill.com/assets/index-AbC123.js'), '/assets/index-AbC123.js');
});

test('another hash is a new version; an unknown side is not', () => {
    assert.equal(isNewVersion('https://realmquill.com/assets/index-AbC123.js', HTML), false);
    assert.equal(isNewVersion('https://realmquill.com/assets/index-Old999.js', HTML), true);
    assert.equal(isNewVersion(null, HTML), false);
    assert.equal(isNewVersion('/assets/index-Old999.js', '<html></html>'), false);
});
