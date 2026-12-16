import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY_CONTACT, LANDING_FEATURES, contactProblemOf, iconOf, screenshotOf } from './landingContent.js';

test('every function has its own key, an icon and a screenshot path', () => {
    const keys = LANDING_FEATURES.map((feature) => feature.key);
    assert.equal(new Set(keys).size, keys.length);
    assert.equal(iconOf(LANDING_FEATURES[0]), '/Maps/ShopIcons/rathaus.Token.webp');
    assert.equal(screenshotOf(LANDING_FEATURES[0]), '/landing/welten.webp');
});

test('the contact form needs a name and a valid address', () => {
    assert.match(contactProblemOf(EMPTY_CONTACT), /Namen/);
    assert.match(contactProblemOf({ ...EMPTY_CONTACT, name: 'Mira', email: 'mira' }), /E-Mail/);
    assert.match(contactProblemOf({ ...EMPTY_CONTACT, name: 'Mira', email: 'mira@example.org', message: 'x'.repeat(2001) }), /zu lang/);
    assert.equal(contactProblemOf({ ...EMPTY_CONTACT, name: ' Mira ', email: 'mira@example.org' }), null);
});
