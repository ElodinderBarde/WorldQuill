import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSheet, isFormula, numberOf, sheetSections } from './sheetFormula.js';

const field = (name, value, section = '') => ({ section, name, value });
const valueOf = (fields, name) => evaluateSheet(fields).get(name.toLowerCase());

test('plain values: numbers and text', () => {
    const fields = [field('Mut', '14'), field('Clan', 'Brujah'), field('Gewicht', '2,5')];
    assert.equal(valueOf(fields, 'Mut').value, 14);
    assert.equal(valueOf(fields, 'Clan').value, 'Brujah');
    assert.equal(valueOf(fields, 'Gewicht').value, 2.5);
    assert.equal(numberOf('x'), null);
    assert.ok(isFormula(' = 1'));
});

test('formulas with fields, brackets, order of operations and functions', () => {
    const fields = [
        field('Stärke', '15'),
        field('Mod', '= abrunden((Stärke - 10) / 2)'),
        field('Max LeP', '= 2 * Mod + 3 * 4'),
        field('Rest', '= [Max LeP] - -1'),
        field('Best', '= max(Stärke, Mod, 3)'),
    ];
    assert.equal(valueOf(fields, 'Mod').value, 2);
    assert.equal(valueOf(fields, 'Max LeP').value, 16);
    assert.equal(valueOf(fields, 'Rest').value, 17);
    assert.equal(valueOf(fields, 'Best').value, 15);
});

test('field names are found case-insensitive; results are rounded to 2 decimals', () => {
    assert.equal(valueOf([field('A', '1'), field('B', '= a / 3')], 'B').value, 0.33);
});

test('errors: unknown field, text value, cycle, division by 0, bad syntax', () => {
    assert.match(valueOf([field('A', '= B + 1')], 'A').error, /Feld „B“ fehlt/);
    assert.match(valueOf([field('Clan', 'Brujah'), field('A', '= Clan')], 'A').error, /keine Zahl/);
    assert.match(valueOf([field('A', '= B'), field('B', '= A')], 'A').error, /Kreis/);
    assert.match(valueOf([field('A', '= 1 / 0')], 'A').error, /Division/);
    assert.match(valueOf([field('A', '= (1 + 2')], 'A').error, /fehlt/);
    assert.match(valueOf([field('A', '= 1 $ 2')], 'A').error, /Unbekanntes Zeichen/);
    assert.match(valueOf([field('A', '= runden(1, 2)')], 'A').error, /braucht 1/);
});

test('sheetSections groups the fields by section in their order', () => {
    const sections = sheetSections([field('Mut', '14', 'Eigenschaften'), field('LeP', '= Mut * 2', 'Werte'), field('Klugheit', '12', 'Eigenschaften')]);
    assert.deepEqual(sections.map((section) => section.section), ['Eigenschaften', 'Werte']);
    assert.deepEqual(sections[0].fields.map((entry) => entry.name), ['Mut', 'Klugheit']);
    assert.equal(sections[1].fields[0].result.value, 28);
});
