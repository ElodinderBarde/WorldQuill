"""Builds the JSON files of the official rules (SRD 5.2.1) for backend/src/main/resources/srd."""
import json
import re
import sys
from pathlib import Path

import features
import gear
import items
import match_monsters
import match_spells
import monsters
import spells
import tables
from common import WORD_CONTINUES, join_text

EN, DE = "SRD_CC_v5.2.1", "DE_SRD_CC_v5.2.1"
TARGET = Path(sys.argv[1] if len(sys.argv) > 1 else "out")

# Pairs the fingerprints cannot separate (checked by hand against both PDFs).
SPELL_OVERRIDES = {"Hypnotic Pattern": "Hypnotisches Muster"}
ITEM_OVERRIDES = {
    "Boots of the Winterlands": "Stiefel der Winterlande", "Cloak of the Manta Ray": "Umhang des Mantarochens",
    "Manual of Gainful Exercise": "Handbuch der Körperlichen Ertüchtigung",
    "Manual of Bodily Health": "Handbuch der Körperlichen Gesundheit",
    "Tome of Clear Thought": "Leitfaden des Klaren Denkens", "Tome of Understanding": "Leitfaden des Verständnisses",
    "Talisman of Pure Good": "Talisman des Reinen Guten", "Talisman of Ultimate Evil": "Talisman des Absolut Bösen",
    "Necklace of Adaptation": "Halskette der Anpassung", "Cloak of Elvenkind": "Umhang der Elfen",
}
GEAR_OVERRIDES = {"Bedroll": "Schlafsack", "Spikes, Iron": "Stachel, Eisen", "Ladder": "Leiter", "String": "Schnur"}
TABLE_OVERRIDES = {"Longship": "Langschiff", "Sailing Ship": "Segelschiff"}
CLASS_FEATURE_OVERRIDES = {("Wizard", "Evocation Savant"): "Gelehrter der Hervorrufungsmagie",
                           ("Wizard", "Potent Cantrip"): "Kraftvoller Zaubertrick"}
FEATS = {"Alert": "Wachsam", "Magic Initiate": "Eingeweihter der Magie", "Savage Attacker": "Wilder Angreifer",
         "Skilled": "Begabt", "Ability Score Improvement": "Attributswerterhöhung", "Grappler": "Ringer",
         "Archery": "Bogenschießen", "Defense": "Verteidigung", "Great Weapon Fighting": "Kampf mit großen Waffen",
         "Two-Weapon Fighting": "Zwei-Waffen-Kampf", "Boon of Combat Prowess": "Gabe der Kampffertigkeit",
         "Boon of Dimensional Travel": "Gabe des Dimensionsreisens", "Boon of Fate": "Gabe des Schicksals",
         "Boon of Irresistible Offense": "Gabe des Unwiderstehlichen Angriffs",
         "Boon of Spell Recall": "Gabe der Zaubererinnerung", "Boon of the Night Spirit": "Gabe des Nachtgeists",
         "Boon of Truesight": "Gabe des Wahren Blicks"}
ORIGINS = {"Acolyte": "Akolyth", "Criminal": "Krimineller", "Sage": "Weiser", "Soldier": "Soldat",
           "Dragonborn": "Drachenblütiger", "Dwarf": "Zwerg", "Elf": "Elf", "Gnome": "Gnom", "Goliath": "Goliath",
           "Halfling": "Halbling", "Human": "Mensch", "Orc": "Ork", "Tiefling": "Tiefling"}
FEAT_CATEGORIES = {"Origin": "ORIGIN", "General": "GENERAL", "Fighting Style": "FIGHTING_STYLE", "Epic Boon": "EPIC_BOON"}

ITEM_TYPES = {"Armor": "Rüstung", "Potion": "Trank", "Ring": "Ring", "Rod": "Zepter", "Scroll": "Schriftrolle",
              "Staff": "Zauberstecken", "Wand": "Zauberstab", "Weapon": "Waffe", "Wondrous Item": "Wundersamer Gegenstand"}
TABLE_TYPES = {"Weapons": "Waffe", "Armor": "Rüstung", "Ammunition": "Munition", "Arcane Focuses": "Fokus",
               "Druidic Focuses": "Fokus", "Holy Symbols": "Fokus", "Mounts and Other Animals": "Tiere",
               "Tack, Harness, and Drawn Vehicles": "Transportmittel", "Airborne and Waterborne Vehicles": "Transportmittel"}
SADDLES = {"Exotic", "Military", "Riding"}
SERVICES = {"Feed per day": "Lebensmittel", "Stabling per day": "Dienstleistung"}


def key(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower().replace("’", "")).strip("-")


def text_of(paragraph_list):
    return "\n\n".join(paragraph_list)


def table_text(table_lines):
    """Table lines, one per row; a word split over two lines is joined again."""
    return "\n".join(table_lines).replace(WORD_CONTINUES + "\n", "").replace(WORD_CONTINUES, "")


def build_spells():
    english = spells.parse(EN, "en")
    german = spells.parse(DE, "de")
    pairs, _, _ = match_spells.match(english, german)
    by_name_de = {s["name"]: s for s in german}
    result = {}
    for s_en, s_de, _, _ in pairs:
        result[s_en["name"]] = s_de
    for name_en, name_de in SPELL_OVERRIDES.items():
        result[name_en] = by_name_de[name_de]
    by_en = {s["name"]: s for s in english}
    out = []
    for name_en, s_de in sorted(result.items()):
        fp = match_spells.fingerprint_en(by_en[name_en])
        out.append({
            "key": key(name_en), "nameEn": name_en, "nameDe": s_de["name"], "level": fp["level"],
            "school": fp["school"].upper(), "classes": [c.upper() for c in fp["classes"]], "header": s_de["meta"],
            "castingTime": s_de.get("castingTime", ""), "range": s_de.get("range", ""),
            "components": s_de.get("components", ""), "duration": s_de.get("duration", ""),
            "concentration": fp["concentration"], "ritual": fp["ritual"],
            "text": text_of(s_de["text"]), "page": s_de["page"],
        })
    assert len(out) == len(english) == len({s["nameDe"] for s in out}), "spell pairing not one to one"
    return out, {s["nameEn"]: s["nameDe"] for s in out}


CR_VALUES = {"1/8": 0.125, "1/4": 0.25, "1/2": 0.5}


def challenge(block_en):
    found = re.match(r"^\s*([\d/]+)", block_en.get("cr", ""))
    if not found:
        return None
    value = found.group(1)
    return CR_VALUES.get(value, float(value) if "/" not in value else None)


def experience(block_en):
    found = re.search(r"XP ([\d,]+)", block_en.get("cr", ""))
    return int(found.group(1).replace(",", "")) if found else None


def hit_points(block_en):
    found = re.match(r"^\s*(\d+)", block_en.get("hp", ""))
    return int(found.group(1)) if found else None


def armor_class(block_en):
    found = re.match(r"^\s*(\d+)", block_en.get("ac", ""))
    return int(found.group(1)) if found else None


def build_monsters():
    english = monsters.parse(EN, "en")
    german = monsters.parse(DE, "de")
    pairs, ue, ud = match_monsters.match(english, german)
    assert not ue and not ud
    out = []
    for e, d, _, _ in pairs:
        summoned = challenge(e) is None
        actions = []
        for section in ("traits", "actions", "bonusActions", "reactions", "legendaryActions"):
            for position, entry in enumerate(d.get(section, [])):
                actions.append({"section": section, "position": position, "name": entry["name"], "text": entry["text"]})
        out.append({
            "key": key(e["name"]) + ("-summoned" if summoned else ""), "nameEn": e["name"], "nameDe": d["name"],
            "type": d["type"], "armorClass": armor_class(e), "armorClassText": d.get("ac", ""),
            "hitPoints": hit_points(e), "hitPointsText": d.get("hp", ""), "initiative": d.get("initiative", ""),
            "speed": d.get("speed", ""), "skills": d.get("skills", ""), "resistances": d.get("resistances", ""),
            "vulnerabilities": d.get("vulnerabilities", ""), "immunities": d.get("immunities", ""),
            "gear": d.get("gear", ""), "senses": d.get("senses", ""), "languages": d.get("languages", ""),
            "challengeRating": challenge(e), "challengeText": d.get("cr", ""), "experience": experience(e),
            "abilities": d["abilities"], "summoned": summoned, "actions": actions, "page": d["page"],
        })
    keys = [m["key"] for m in out]
    assert len(keys) == len(set(keys)), "monster keys not unique"
    return out


def magic_item_rows(spell_names):
    english = items.parse(EN, "en")
    german = items.parse(DE, "de")
    pairs = items.strong_match(english, german, spell_names)
    chosen = {e["name"]: d for e, d, _ in pairs}
    by_de = {d["name"]: d for d in german}
    for name_en, name_de in ITEM_OVERRIDES.items():
        chosen[name_en] = by_de[name_de]
    assert len({d["name"] for d in chosen.values()}) == len(chosen) == len(english)
    by_en = {e["name"]: e for e in english}
    out = []
    for name_en, d in chosen.items():
        e = by_en[name_en]
        category = e["category"] or "Wondrous Item"
        text = text_of(d["text"])
        if d["tables"]:
            text += "\n\n" + table_text(d["tables"])
        out.append({"key": "magic-" + key(name_en), "nameEn": name_en, "nameDe": d["name"],
                    "itemType": ITEM_TYPES[category], "rarity": e["rarity"], "attunement": e["attunement"],
                    "magic": True, "priceCopper": None, "weightKg": None, "header": d["meta"],
                    "details": "", "text": text, "page": d["page"]})
    return out


def gear_rows(spell_names):
    english = gear.parse(EN, "en")
    german = gear.parse(DE, "de")
    pairs = gear.match(english, german, spell_names)
    chosen = {e["name"]: d for e, d, _ in pairs}
    by_de = {d["name"]: d for d in german}
    for name_en, name_de in GEAR_OVERRIDES.items():
        chosen[name_en] = by_de[name_de]
    assert len({d["name"] for d in chosen.values()}) == len(chosen) == len(english)
    by_en = {e["name"]: e for e in english}
    out = []
    for name_en, d in chosen.items():
        e = by_en[name_en]
        item_type = "Werkzeug" if e["kind"] == "tool" else "Abenteurerausrüstung"
        if name_en == "Musical Instrument":
            item_type = "Instrument"
        out.append({"key": "gear-" + key(name_en), "nameEn": name_en, "nameDe": d["name"], "itemType": item_type,
                    "rarity": None, "attunement": False, "magic": False, "priceCopper": e["copper"],
                    "weightKg": None, "header": d["price"], "details": "",
                    "text": text_of(d["text"]) + ("\n\n" + table_text(d["tables"]) if d["tables"] else ""),
                    "page": d["page"]})
    return out


def table_rows():
    english = tables.find_tables(EN, (88, 103))
    german = tables.find_tables(DE, (101, 118))
    out = []
    for name_en, names_de in tables.TABLE_PAIRS:
        if name_en in ("Adventuring Gear", "Food, Drink, and Lodging"):
            continue
        rows_en = [r for t in english[name_en] for r in t["rows"]]
        rows_de = [r for n in names_de for t in german[n] for r in t["rows"]]
        columns_de = german[names_de[0]][0]["columns"]
        pairs = {e["values"][0]: d for e, d, _ in tables.pair_rows(rows_en, rows_de)}
        by_name_de = {d["values"][0]: d for d in rows_de}
        for name_en_row, name_de_row in TABLE_OVERRIDES.items():
            if name_en_row in pairs:
                pairs[name_en_row] = by_name_de[name_de_row]
        for e in rows_en:
            d = pairs.get(e["values"][0])
            if d is None:
                continue
            name_de = re.sub(r"\s+\d+W\d+.*$", "", d["values"][0]).strip()
            name_en_row = e["values"][0]
            item_type = TABLE_TYPES[name_en]
            if name_en_row in SADDLES:
                item_type, name_en_row = "Sattelzeug", name_en_row + " Saddle"
            item_type = SERVICES.get(name_en_row, item_type)
            cost, _, _, weight, _ = tables.row_features(e, False)
            details = "; ".join(f"{c}: {v}" for c, v in zip(columns_de[1:], d["values"][1:]) if v and c)
            out.append({"key": "table-" + key(name_en_row), "nameEn": name_en_row, "nameDe": name_de,
                        "itemType": item_type, "rarity": None, "attunement": False, "magic": False,
                        "priceCopper": cost, "weightKg": weight, "header": d.get("group") or "",
                        "details": details, "text": "", "page": d["page"]})
    return out


# The food table has two column blocks that the table reader mixes; the rows are taken over by hand
# (checked against both PDFs, DE page 115, EN page 101).
FOOD_PAGE = 115
FOOD = [
    ("Ale (mug)", "Bier (Humpen)", 4, "Lebensmittel"), ("Bread (loaf)", "Brot (Laib)", 2, "Lebensmittel"),
    ("Cheese (wedge)", "Käse (Ecke)", 10, "Lebensmittel"),
    ("Wine, Common (bottle)", "Wein, Gemeinsprache (Flasche)", 20, "Lebensmittel"),
    ("Wine, Fine (bottle)", "Wein, fein (Flasche)", 1000, "Lebensmittel"),
    ("Inn Stay, Squalid (per day)", "Gasthaus, ärmlich (pro Nacht)", 7, "Dienstleistung"),
    ("Inn Stay, Poor (per day)", "Gasthaus, schlecht (pro Nacht)", 10, "Dienstleistung"),
    ("Inn Stay, Modest (per day)", "Gasthaus, einfach (pro Nacht)", 50, "Dienstleistung"),
    ("Inn Stay, Comfortable (per day)", "Gasthaus, komfortabel (pro Nacht)", 80, "Dienstleistung"),
    ("Inn Stay, Wealthy (per day)", "Gasthaus, wohlhabend (pro Nacht)", 200, "Dienstleistung"),
    ("Inn Stay, Aristocratic (per day)", "Gasthaus, edel (pro Nacht)", 400, "Dienstleistung"),
    ("Meal, Squalid", "Mahlzeit, ärmlich", 1, "Lebensmittel"), ("Meal, Poor", "Mahlzeit, schlecht", 2, "Lebensmittel"),
    ("Meal, Modest", "Mahlzeit, einfach", 10, "Lebensmittel"),
    ("Meal, Comfortable", "Mahlzeit, komfortabel", 20, "Lebensmittel"),
    ("Meal, Wealthy", "Mahlzeit, wohlhabend", 30, "Lebensmittel"),
    ("Meal, Aristocratic", "Mahlzeit, edel", 60, "Lebensmittel"),
]


def food_rows():
    return [{"key": "food-" + key(name_en), "nameEn": name_en, "nameDe": name_de, "itemType": item_type,
             "rarity": None, "attunement": False, "magic": False, "priceCopper": price, "weightKg": None,
             "header": "", "details": "", "text": "", "page": FOOD_PAGE}
            for name_en, name_de, price, item_type in FOOD]


def build_items(spell_names):
    out = magic_item_rows(spell_names) + gear_rows(spell_names) + table_rows() + food_rows()
    keys = [i["key"] for i in out]
    duplicates = {k for k in keys if keys.count(k) > 1}
    assert not duplicates, duplicates
    return out


def build_class_features(spell_names):
    english = features.class_features(EN, "en")
    german = features.class_features(DE, "de")
    pairs = features.match_class_features(english, german, spell_names)
    by_de = {(f["class"], f["name"]): f for f in german}
    out = []
    for e, d, _ in pairs:
        override = CLASS_FEATURE_OVERRIDES.get((e["class"], e["name"]))
        if override:
            d = by_de[(e["class"], override)]
        out.append({"key": key(f"{e['class']}-{e['subclass'] or 'base'}-{e['level']}-{e['name']}"),
                    "className": e["class"].upper(), "subclassEn": e["subclass"], "subclassDe": d["subclass"],
                    "level": e["level"], "nameEn": e["name"], "nameDe": d["name"], "text": text_of(d["text"]),
                    "page": d["page"]})
    assert len({o["key"] for o in out}) == len(out)
    out.sort(key=lambda f: (f["className"], f["subclassEn"] or "", f["level"], f["nameDe"]))
    return out


def build_feats():
    english = {f["name"]: f for f in features.feats(EN, "en")}
    german = {f["name"]: f for f in features.feats(DE, "de")}
    out = []
    for name_en, name_de in FEATS.items():
        e, d = english[name_en], german[name_de]
        category = next(value for prefix, value in FEAT_CATEGORIES.items() if e["meta"].startswith(prefix))
        out.append({"key": key(name_en), "nameEn": name_en, "nameDe": name_de, "category": category,
                    "header": d["meta"], "text": text_of(d["text"]), "page": d["page"]})
    assert len(out) == len(english) == len(german)
    return out


def build_origins():
    english = {o["name"]: o for o in features.origins(EN, "en")}
    german = {o["name"]: o for o in features.origins(DE, "de")}
    out = []
    for name_en, name_de in ORIGINS.items():
        e, d = english[name_en], german[name_de]
        out.append({"key": key(name_en), "kind": e["kind"].upper(), "nameEn": name_en, "nameDe": name_de,
                    "facts": "\n".join(d["facts"]), "text": text_of(d["text"]), "page": d["page"]})
    assert len(out) == len(english) == len(german)
    return out


def write(name, payload):
    TARGET.mkdir(parents=True, exist_ok=True)
    with open(TARGET / name, "w", encoding="utf-8", newline="\n") as target:
        json.dump(payload, target, ensure_ascii=False, indent=1)
        target.write("\n")
    print(name, len(payload["entries"]))


SOURCE = {"source": "System Reference Document 5.2.1 (SRD 5.2.1), deutsche Fassung",
          "license": "CC-BY-4.0", "attribution":
              "Dieses Werk enthält Material aus dem System Reference Document 5.2.1 (\"SRD 5.2.1\") von "
              "Wizards of the Coast LLC, verfügbar unter https://www.dndbeyond.com/srd. Das SRD 5.2.1 ist "
              "lizenziert unter der Creative Commons Attribution 4.0 International License, verfügbar unter "
              "https://creativecommons.org/licenses/by/4.0/legalcode.",
          "generator": "tools/srd/assemble.py"}


if __name__ == "__main__":
    spell_entries, spell_names = build_spells()
    write("spells.json", {**SOURCE, "entries": spell_entries})
    write("monsters.json", {**SOURCE, "entries": build_monsters()})
    write("items.json", {**SOURCE, "entries": build_items(spell_names)})
    write("class-features.json", {**SOURCE, "entries": build_class_features(spell_names)})
    write("feats.json", {**SOURCE, "entries": build_feats()})
    write("origins.json", {**SOURCE, "entries": build_origins()})
