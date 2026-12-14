import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createAssetCatalog } from './assetRoles.js';
import { planPurposes } from './purposePlan.js';
import { createRandom } from './random.js';
import { generateSettlement } from './settlementGenerator.js';
import { emptySettlementChoices, resolveSettlementChoices } from './settlementOptions.js';
import { settlementReportText } from './settlementReport.js';
import {
    flagOfShopType, MAX_SHOP_NAME_LENGTH, nameKey, NO_SETTLEMENT_RULES, settlementRulesOf, shopNamesByFlag, withShopName,
} from './settlementRules.js';

const PLAN = {
    shops: [
        { shopTypeId: 5, shopTypeName: 'Bank', name: 'Pontisbank', source: 'RULE' },
        { shopTypeId: 5, shopTypeName: 'Bank', name: 'Konföderiertenbank', source: 'RULE' },
        { shopTypeId: 7, shopTypeName: 'Bücherei', name: 'Zum Buch', source: 'GENERATED' },
    ],
    forbiddenShopTypes: ['Freudenhaus', 'Bank'],
    appliedRules: ['Aurelia'],
    conflicts: ['Bank ist gefordert und verboten.'],
    specialNotes: [],
};

test('the key of a shop type name is the key of the backend', () => {
    assert.equal(nameKey('Einkauf (Diverses)'), 'einkauf_diverses');
    assert.equal(nameKey('Bücherei'), 'buecherei');
    assert.equal(flagOfShopType('Kräuterladen'), 'kraeuter');
    assert.equal(flagOfShopType('Magische Gegenstände'), 'magische_gegenstaende');
    assert.equal(flagOfShopType('Luftschiffhafen'), 'luftschiffhafen');
});

test('the plan becomes required flags with fixed names and forbidden flags', () => {
    const rules = settlementRulesOf(PLAN);

    assert.deepEqual(rules.required, [
        { flag: 'bank', shopName: 'Pontisbank' },
        { flag: 'bank', shopName: 'Konföderiertenbank' },
        { flag: 'buecherei', shopName: null },
    ]);
    // A rule demands the bank: the demand wins, the backend reports the conflict.
    assert.deepEqual(rules.forbidden, ['freudenhaus']);
    assert.deepEqual(rules.notes, ['Bank ist gefordert und verboten.']);
    assert.deepEqual(shopNamesByFlag(rules.required).get('bank'), ['Pontisbank', 'Konföderiertenbank']);
    assert.equal(settlementRulesOf(null), NO_SETTLEMENT_RULES);
});

test('required flags come first and count, forbidden flags never appear', () => {
    const plan = planPurposes({
        mapType: 'CITY', count: 6, hasPurpose: (flag) => flag !== 'buecherei', random: createRandom(3),
        required: ['bank', 'bank', 'buecherei'], forbidden: ['taverne'],
    });

    assert.equal(plan.wished.length, 6);
    assert.deepEqual(plan.wished.slice(0, 3), ['bank', 'bank', 'buecherei']);
    assert.deepEqual(plan.missing, ['buecherei']);
    assert.equal(plan.built.filter((flag) => flag === 'bank').length, 2);
    assert.ok(!plan.built.includes('taverne'));
    assert.equal(plan.built.length, 5);
});

test('more required shops than purpose buildings: the settlement gets all of them', () => {
    const plan = planPurposes({ mapType: 'VILLAGE', count: 1, hasPurpose: () => true, random: createRandom(1), required: ['bank', 'bank'] });

    assert.deepEqual(plan.built.toSorted(), ['bank', 'bank']);
});

const asset = (id, key, extra = {}) => ({
    id, key: `system-${key}`, name: key, section: 'BUILDING', style: 'Standard', mapTypes: [], own: false, buildingFlag: null,
    sizeMinMeters: 8, sizeMaxMeters: 12, footprintCellsWide: 6, footprintCellsHigh: 4, ...extra,
});
const LIBRARY = [
    asset(1, 'hd-house-1'),
    asset(2, 'hd-shop-bank-1', { buildingFlag: 'bank' }),
    asset(3, 'hd-shop-taverne-1', { buildingFlag: 'taverne' }),
    asset(4, 'hd-shop-rathaus-1', { buildingFlag: 'rathaus' }),
];

function generate(settlementRules) {
    const random = createRandom(11);
    const choices = resolveSettlementChoices({ ...emptySettlementChoices('CITY'), population: 900, terrain: [] }, random);
    let next = 0;
    return generateSettlement({
        widthM: 400, heightM: 400, choices: { ...choices, settlementRules }, catalog: createAssetCatalog(LIBRARY, 'Standard', 'CITY'),
        aspectOf: () => null, random, newId: () => `g${++next}`,
    });
}

test('the generated stamps of a rule carry its fixed names, the report names the rule', () => {
    const result = generate(settlementRulesOf({ ...PLAN, forbiddenShopTypes: ['Taverne'], conflicts: [] }));
    const banks = result.objects.filter((stamp) => stamp.assetId === 2);

    assert.ok(banks.length >= 2);
    assert.deepEqual(banks.map((stamp) => stamp.shopName).filter(Boolean), ['Pontisbank', 'Konföderiertenbank']);
    assert.ok(result.objects.every((stamp) => stamp.assetId !== 3));
    assert.deepEqual(result.report.rules.namedShops, ['Pontisbank', 'Konföderiertenbank']);
    const text = settlementReportText({ ...result.report, seed: 11 });
    assert.match(text, /Siedlungsregeln: Aurelia\./);
    assert.match(text, /Feste Namen: Pontisbank, Konföderiertenbank\./);
    assert.match(text, /Ausgeschlossen: Taverne\./);
});

test('without rules the generation stays as before', () => {
    const plain = generate(NO_SETTLEMENT_RULES);

    assert.deepEqual(plain, generate(undefined));
    assert.ok(plain.objects.every((stamp) => stamp.shopName === undefined));
    assert.doesNotMatch(settlementReportText({ ...plain.report, seed: 11 }), /Siedlungsregeln/);
});

test('an empty shop name removes the field of the stamp', () => {
    const stamp = { id: 's', type: 'STAMP' };
    assert.deepEqual(withShopName(stamp, 'Pontisbank'), { ...stamp, shopName: 'Pontisbank' });
    assert.deepEqual(withShopName({ ...stamp, shopName: 'Alt' }, '  '), stamp);
    assert.equal(withShopName(stamp, 'x'.repeat(200)).shopName.length, MAX_SHOP_NAME_LENGTH);
});
