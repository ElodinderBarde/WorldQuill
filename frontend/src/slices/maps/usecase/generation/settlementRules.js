// Settlement rules ("Siedlungsregeln") in the generation: the test run of the rules for the place of the map
// (POST /api/settlement-rules/plan) says which shops the place must have and which shop types it must not have.
// The generator builds the required shops first and leaves the forbidden ones out. Fixed names of a rule
// ("Pontisbank") stay on the stamp (shopName), so publishing names the new shop with them.

import { BUILDING_FLAGS } from '../buildingFlags.js';

/** Longest shop name on a stamp (backend: SettlementRuleRules.MAX_FIXED_NAME_LENGTH, PublishedBuildings). */
export const MAX_SHOP_NAME_LENGTH = 80;

/** Stamp with the shop name, or without the field when the name is empty. */
export function withShopName(stamp, name) {
    const trimmed = (name ?? '').slice(0, MAX_SHOP_NAME_LENGTH);
    if (trimmed.trim() !== '') return { ...stamp, shopName: trimmed };
    const { shopName: _removed, ...rest } = stamp;
    return rest;
}

/** Rules without effect: a map without place, or a place without fitting rules. */
export const NO_SETTLEMENT_RULES = Object.freeze({ required: [], forbidden: [], appliedRules: [], notes: [] });

const FLAG_KEYS = BUILDING_FLAGS.map((flag) => flag.key);

/** Key of a name, as the backend builds it (ShopTypeMatch.key): lower case, umlauts as ae/oe/ue, other signs "_". */
export function nameKey(name) {
    return (name ?? '').toLowerCase()
        .replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss')
        .replaceAll(/[^a-z0-9]+/g, '_')
        .replaceAll(/^_+|_+$/g, '');
}

/**
 * Building flag of a shop type: the flag with the key of its name, else the longest flag that starts its key or that
 * its key starts ("Kräuterladen" -> kraeuter), as ShopTypeMatch on publishing. Without a fitting flag the key itself:
 * the generator then reports that no stamp exists.
 */
export function flagOfShopType(shopTypeName) {
    const key = nameKey(shopTypeName);
    if (FLAG_KEYS.includes(key)) return key;
    const related = FLAG_KEYS.filter((flag) => key.startsWith(flag) || flag.startsWith(key));
    return related.toSorted((left, right) => right.length - left.length)[0] ?? key;
}

/**
 * Wishes of the generation from the test run (SettlementPlanDTO). required: one entry per shop { flag, shopName };
 * shopName only for a fixed name of a rule (a generated name comes from publishing). forbidden: flags of the forbidden
 * shop types. A forbidden flag that a rule also demands stays required: the backend reports this conflict.
 */
export function settlementRulesOf(plan) {
    if (!plan) return NO_SETTLEMENT_RULES;
    const required = (plan.shops ?? []).map((shop) => ({
        flag: flagOfShopType(shop.shopTypeName),
        shopName: shop.source === 'RULE' ? shop.name : null,
    }));
    const requiredFlags = new Set(required.map((shop) => shop.flag));
    const forbidden = [...new Set((plan.forbiddenShopTypes ?? []).map(flagOfShopType))].filter((flag) => !requiredFlags.has(flag));
    return {
        required,
        forbidden,
        appliedRules: plan.appliedRules ?? [],
        notes: [...(plan.conflicts ?? []), ...(plan.specialNotes ?? [])],
    };
}

/** Shop names per flag, in the order of the rules; the generator takes one name for each stamp of the flag. */
export function shopNamesByFlag(required) {
    const names = new Map();
    required.filter((shop) => shop.shopName).forEach((shop) => names.set(shop.flag, [...(names.get(shop.flag) ?? []), shop.shopName]));
    return names;
}
