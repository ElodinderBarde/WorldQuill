// Item presets per shop type: which item types (ItemDTO.itemType) and rarities a preset adds, and how many.

export const RARITY = {
    COMMON:    "Gewöhnlich",
    UNCOMMON:  "Ungewöhnlich",
    RARE:      "Selten",
    VERY_RARE: "Sehr selten",
    LEGENDARY: "Legendär",
};

export const SHOP_ITEM_PRESETS = {
    taverne: {
        label: "Taverne",
        items: [
            { itemType: "Lebensmittel",        rarity: RARITY.COMMON,   quantity: 10 },
            { itemType: "Lebensmittel",        rarity: RARITY.UNCOMMON, quantity: 10 },
            { itemType: "Other",               rarity: RARITY.COMMON,   quantity: 2  },
            { itemType: "Wundersamer Gegenstand", rarity: null,          quantity: 1  },
        ]
    },
    cityshopbig: {
        label: "Shop Stadt gross",
        items: [
            { itemType: "Wundersamer Gegenstand", rarity: null,            quantity: 5 },
            { itemType: "Wundersamer Gegenstand", rarity: null,            quantity: 3 },
            { itemType: "Wundersamer Gegenstand", rarity: RARITY.COMMON,   quantity: 10 },
            { itemType: "Tränke",                 rarity: null,            quantity: 5 },
            { itemType: "Edelsteine",             rarity: null,            quantity: 3 },
            { itemType: "Gift",                   rarity: null,            quantity: 2 },
            { itemType: "Ring",                   rarity: null,            quantity: 2 },
        ]
    },
    cityshopsmall: {
        label: "Shop Stadt klein",
        items: [
            { itemType: "Wundersamer Gegenstand", rarity: RARITY.RARE,     quantity: 1  },
            { itemType: "Wundersamer Gegenstand", rarity: RARITY.UNCOMMON, quantity: 3  },
            { itemType: "Wundersamer Gegenstand", rarity: RARITY.COMMON,   quantity: 10 },
            { itemType: "Tränke",                 rarity: null,            quantity: 5  },
            { itemType: "Edelsteine",             rarity: null,            quantity: 1  },
        ]
    },
    alchemist: {
        label: "Alchemist",
        items: [
            { itemType: "Trank",   rarity: RARITY.RARE,     quantity: 2  },
            { itemType: "Trank",   rarity: RARITY.UNCOMMON, quantity: 5  },
            { itemType: "Trank",   rarity: RARITY.COMMON,   quantity: 10 },
            { itemType: "Zutaten", rarity: null,            quantity: 15 },
        ]
    },
    waffenladen: {
        label: "Waffenladen",
        items: [
            { itemType: "Waffe",   rarity: null, quantity: 1 },
            { itemType: "Waffe",   rarity: null, quantity: 3 },
            { itemType: "Waffe",   rarity: null, quantity: 5 },
            { itemType: "Rüstung", rarity: null, quantity: 5 },
        ]
    },
    schmied: {
        label: "Schmied",
        items: [
            { itemType: "Rüstung",  rarity: RARITY.RARE,     quantity: 1  },
            { itemType: "Rüstung",  rarity: RARITY.UNCOMMON, quantity: 2  },
            { itemType: "Werkzeug", rarity: null,            quantity: 5  },
            { itemType: "Rohstoff", rarity: null,            quantity: 10 },
            { itemType: "Waffe",    rarity: null,            quantity: 8  },
        ]
    },
    circus: {
        label: "Zirkus",
        items: [
            { itemType: "Tiere",          rarity: RARITY.COMMON, quantity: 10 },
            { itemType: "Sattelzeug",     rarity: null,          quantity: 5  },
            { itemType: "Transportmittel",rarity: null,          quantity: 5  },
        ]
    },
    magierladen: {
        label: "Magierladen",
        items: [
            { itemType: "Zauberstab",        rarity: RARITY.RARE,     quantity: 1  },
            { itemType: "Zauberstab",        rarity: RARITY.UNCOMMON, quantity: 2  },
            { itemType: "Schriftrolle",      rarity: RARITY.RARE,     quantity: 2  },
            { itemType: "Schriftrolle",      rarity: RARITY.UNCOMMON, quantity: 5  },
            { itemType: "Schriftrolle",      rarity: RARITY.COMMON,   quantity: 10 },
            { itemType: "Wundersamer Gegenstand", rarity: RARITY.UNCOMMON, quantity: 3 },
            { itemType: "Zutaten",           rarity: null,            quantity: 8  },
        ]
    },
    tempel: {
        label: "Tempel / Heiler",
        items: [
            { itemType: "Trank",          rarity: RARITY.UNCOMMON, quantity: 3  },
            { itemType: "Trank",          rarity: RARITY.COMMON,   quantity: 8  },
            { itemType: "Schriftrolle",   rarity: RARITY.COMMON,   quantity: 5  },
            { itemType: "Heiliges Symbol",rarity: RARITY.UNCOMMON, quantity: 2  },
            { itemType: "Zutaten",        rarity: null,            quantity: 10 },
        ]
    },
    hafen: {
        label: "Hafenladen",
        items: [
            { itemType: "Werkzeug",       rarity: null,            quantity: 8  },
            { itemType: "Rohstoff",       rarity: null,            quantity: 15 },
            { itemType: "Transportmittel",rarity: null,            quantity: 2  },
            { itemType: "Waffe",          rarity: null,            quantity: 4  },
            { itemType: "Lebensmittel",   rarity: null,            quantity: 20 },
            { itemType: "Karte",          rarity: RARITY.UNCOMMON, quantity: 3  },
        ]
    },
    diebesgilde: {
        label: "Diebesgilde",
        items: [
            { itemType: "Gift",                  rarity: RARITY.RARE,     quantity: 1 },
            { itemType: "Gift",                  rarity: RARITY.UNCOMMON, quantity: 3 },
            { itemType: "Werkzeug",              rarity: RARITY.UNCOMMON, quantity: 4 },
            { itemType: "Wundersamer Gegenstand",rarity: RARITY.UNCOMMON, quantity: 2 },
            { itemType: "Edelsteine",            rarity: null,            quantity: 5 },
        ]
    },
    bibliothek: {
        label: "Bibliothek / Skriptorium",
        items: [
            { itemType: "Schriftrolle", rarity: RARITY.RARE,     quantity: 1  },
            { itemType: "Schriftrolle", rarity: RARITY.UNCOMMON, quantity: 4  },
            { itemType: "Schriftrolle", rarity: RARITY.COMMON,   quantity: 10 },
            { itemType: "Karte",        rarity: RARITY.RARE,     quantity: 1  },
            { itemType: "Karte",        rarity: RARITY.UNCOMMON, quantity: 3  },
        ]
    },
    stall: {
        label: "Stall / Tierhändler",
        items: [
            { itemType: "Tiere",       rarity: RARITY.UNCOMMON, quantity: 2  },
            { itemType: "Tiere",       rarity: RARITY.COMMON,   quantity: 5  },
            { itemType: "Sattelzeug",  rarity: null,            quantity: 6  },
            { itemType: "Lebensmittel",rarity: null,            quantity: 10 },
            { itemType: "Werkzeug",    rarity: null,            quantity: 3  },
        ]
    },
    schwarzmarkt: {
        label: "Schwarzmarkt",
        items: [
            { itemType: "Wundersamer Gegenstand", rarity: RARITY.VERY_RARE, quantity: 1 },
            { itemType: "Wundersamer Gegenstand", rarity: RARITY.RARE,      quantity: 2 },
            { itemType: "Gift",                   rarity: RARITY.RARE,      quantity: 2 },
            { itemType: "Edelsteine",             rarity: RARITY.RARE,      quantity: 3 },
            { itemType: "Schriftrolle",           rarity: RARITY.RARE,      quantity: 2 },
            { itemType: "Ring",                   rarity: RARITY.RARE,      quantity: 1 },
        ]
    },
    // Added 2026-11-27 (wish "einige passende Presets ergänzen"); only item types that the presets above use.
    gemischtwaren: {
        label: "Gemischtwarenladen",
        items: [
            { itemType: "Lebensmittel", rarity: RARITY.COMMON, quantity: 10 },
            { itemType: "Werkzeug",     rarity: RARITY.COMMON, quantity: 6  },
            { itemType: "Rohstoff",     rarity: null,          quantity: 6  },
            { itemType: "Other",        rarity: RARITY.COMMON, quantity: 8  },
            { itemType: "Trank",        rarity: RARITY.COMMON, quantity: 2  },
        ]
    },
    abenteuerbedarf: {
        label: "Abenteuerbedarf",
        items: [
            { itemType: "Werkzeug",     rarity: null,          quantity: 6 },
            { itemType: "Lebensmittel", rarity: RARITY.COMMON, quantity: 8 },
            { itemType: "Trank",        rarity: RARITY.COMMON, quantity: 4 },
            { itemType: "Karte",        rarity: RARITY.COMMON, quantity: 2 },
            { itemType: "Waffe",        rarity: RARITY.COMMON, quantity: 2 },
            { itemType: "Rüstung",      rarity: RARITY.COMMON, quantity: 1 },
        ]
    },
    juwelier: {
        label: "Juwelier",
        items: [
            { itemType: "Edelsteine", rarity: RARITY.RARE,     quantity: 1 },
            { itemType: "Edelsteine", rarity: null,            quantity: 6 },
            { itemType: "Ring",       rarity: RARITY.UNCOMMON, quantity: 2 },
            { itemType: "Ring",       rarity: null,            quantity: 3 },
        ]
    },
    kartograf: {
        label: "Kartograf",
        items: [
            { itemType: "Karte",        rarity: RARITY.RARE,     quantity: 1 },
            { itemType: "Karte",        rarity: RARITY.UNCOMMON, quantity: 4 },
            { itemType: "Karte",        rarity: RARITY.COMMON,   quantity: 8 },
            { itemType: "Schriftrolle", rarity: RARITY.COMMON,   quantity: 3 },
            { itemType: "Werkzeug",     rarity: null,            quantity: 2 },
        ]
    },
    kraeuterhandel: {
        label: "Kräuterhändler",
        items: [
            { itemType: "Zutaten", rarity: RARITY.UNCOMMON, quantity: 5  },
            { itemType: "Zutaten", rarity: null,            quantity: 15 },
            { itemType: "Trank",   rarity: RARITY.COMMON,   quantity: 5  },
            { itemType: "Gift",    rarity: RARITY.COMMON,   quantity: 1  },
        ]
    },
    bogner: {
        label: "Bogner / Jagdbedarf",
        items: [
            { itemType: "Waffe",      rarity: RARITY.UNCOMMON, quantity: 1 },
            { itemType: "Waffe",      rarity: null,            quantity: 6 },
            { itemType: "Rüstung",    rarity: RARITY.COMMON,   quantity: 2 },
            { itemType: "Werkzeug",   rarity: null,            quantity: 3 },
            { itemType: "Sattelzeug", rarity: null,            quantity: 2 },
        ]
    },
};
