// Fixed group of every shop type (shops page, dropdowns). The shop types are a shared list in the database; the group
// follows the name key of the type, the same key as the building flags (ShopTypeMatch.key in the backend).

export const SHOP_GROUP = Object.freeze({
    SHOPS: 'laeden',
    CRAFT: 'handwerk',
    FOOD: 'verpflegung',
    SERVICES: 'dienstleistungen',
    PUBLIC: 'oeffentlich',
    ENTERTAINMENT: 'unterhaltung',
    HOUSING: 'wohnen',
    OTHER: 'sonstiges',
});

/** Order and labels of the groups in lists and dropdowns. */
export const SHOP_GROUPS = Object.freeze([
    { key: SHOP_GROUP.SHOPS, label: 'Läden & Verkauf' },
    { key: SHOP_GROUP.CRAFT, label: 'Handwerk' },
    { key: SHOP_GROUP.FOOD, label: 'Verpflegung & Unterkunft' },
    { key: SHOP_GROUP.SERVICES, label: 'Dienstleistungen' },
    { key: SHOP_GROUP.PUBLIC, label: 'Öffentliche Einrichtungen' },
    { key: SHOP_GROUP.ENTERTAINMENT, label: 'Unterhaltung' },
    { key: SHOP_GROUP.HOUSING, label: 'Wohnen' },
    { key: SHOP_GROUP.OTHER, label: 'Sonstiges' },
]);

const GROUP_OF_KEY = {
    [SHOP_GROUP.SHOPS]: ['einkauf_diverses', 'gemischwarenladen', 'magische_gegenstaende', 'marktstand', 'lebensmittel',
        'juwelier', 'pfandleihe', 'schatzladen', 'schwarzmarkt', 'tierhandel', 'haustierbedarf', 'kraeuterladen',
        'kraeuterhaus', 'kraeuter', 'apotheke', 'musikgeschaeft', 'instrumente', 'ruestungen', 'ruestungshaendler',
        'weinladen', 'parfuemerie', 'buecherei', 'truhe'],
    [SHOP_GROUP.CRAFT]: ['schmiede', 'schmied', 'waffenschmied', 'ruestungsschmied', 'bogner', 'gerber', 'lederer',
        'schneider', 'stofferei', 'schuster', 'tischler', 'zimmermann', 'toepferei', 'seifensieder', 'trankbrauer',
        'buerstenbinder', 'filzerei', 'knoepferei', 'tinteei', 'werft', 'brauerei', 'baeckerei', 'metzgerei', 'wilderei'],
    [SHOP_GROUP.FOOD]: ['taverne', 'restaurant', 'mensa', 'gasthaus', 'herberge'],
    [SHOP_GROUP.SERVICES]: ['bank', 'barbier', 'badehaus', 'massagehaus', 'taetowierer', 'kutscher', 'chauffeure',
        'botenhaus', 'stallung', 'schiffahrt', 'lagerhaus', 'krankenhaus', 'lazarett', 'freudenhaus'],
    [SHOP_GROUP.PUBLIC]: ['rathaus', 'kirche', 'friedhof', 'kaserne', 'schule', 'schulhaus', 'lehrtrakt',
        'universitaetstrakt', 'bibliothek', 'infrastruktur', 'hafen', 'clanhaus'],
    [SHOP_GROUP.ENTERTAINMENT]: ['theater', 'spielhaus', 'spielhalle', 'arena'],
    [SHOP_GROUP.HOUSING]: ['wohnhaus', 'bauernhaus'],
};

const GROUP_BY_KEY = new Map(Object.entries(GROUP_OF_KEY).flatMap(([group, keys]) => keys.map((key) => [key, group])));

/** Name key of a shop type: lower case, umlauts as ae/oe/ue, other characters as "_" (like ShopTypeMatch.key). */
export function shopTypeKey(name) {
    return String(name ?? '').trim().toLowerCase()
        .replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss')
        .replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

/** Group key of a shop type name; unknown types are "sonstiges". */
export const shopGroupOf = (typeName) => GROUP_BY_KEY.get(shopTypeKey(typeName)) ?? SHOP_GROUP.OTHER;

export const shopGroupLabel = (groupKey) => SHOP_GROUPS.find((group) => group.key === groupKey)?.label ?? groupKey;

/**
 * Items in the order of the groups, alphabetical inside a group: [{ key, label, items }] without empty groups.
 * nameOf: text of an item; typeNameOf: shop type name of an item.
 */
export function groupedByShopGroup(items, typeNameOf, nameOf) {
    return SHOP_GROUPS.map((group) => ({
        ...group,
        items: items.filter((item) => shopGroupOf(typeNameOf(item)) === group.key)
            .sort((left, right) => String(nameOf(left)).localeCompare(String(nameOf(right)), 'de')),
    })).filter((group) => group.items.length > 0);
}

/** Select options of shop types with their group (FilterPanel renders option.group as optgroup). */
export function groupedShopTypeOptions(shopTypes) {
    return groupedByShopGroup(shopTypes ?? [], (type) => type.name, (type) => type.name)
        .flatMap((group) => group.items.map((type) => ({ value: String(type.id), label: type.name, group: group.label })));
}
