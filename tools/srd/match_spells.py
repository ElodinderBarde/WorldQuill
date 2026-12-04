"""Pairs English and German spells by their rule fingerprint."""
import re
import sys
import spells
from common import dice

SCHOOLS_EN = ["Abjuration", "Conjuration", "Divination", "Enchantment", "Evocation", "Illusion", "Necromancy", "Transmutation"]
SCHOOLS_DE = {"Bann": "Abjuration", "Beschwörung": "Conjuration", "Erkenntnis": "Divination", "Verzauberung": "Enchantment",
              "Hervorrufung": "Evocation", "Illusion": "Illusion", "Nekromantie": "Necromancy", "Verwandlung": "Transmutation"}
CLASSES_DE = {"Barde": "Bard", "Kleriker": "Cleric", "Druide": "Druid", "Paladin": "Paladin", "Waldläufer": "Ranger",
              "Zauberer": "Sorcerer", "Hexenmeister": "Warlock", "Magier": "Wizard"}
FEET_PER_METER_STEP = (5, 1.5)
RANGE_WORDS = {"Berührung": "Touch", "Selbst": "Self", "Sicht": "Sight", "Unbegrenzt": "Unlimited", "Speziell": "Special", "Besonders": "Special"}


def classes_of(meta):
    found = re.search(r"\(([^)]*)\)", meta)
    return tuple(sorted(part.strip() for part in found.group(1).split(","))) if found else ()


def fingerprint_en(spell):
    meta = spell["meta"]
    level = 0 if "Cantrip" in meta else int(re.search(r"Level (\d)", meta).group(1))
    school = next(s for s in SCHOOLS_EN if s in meta)
    return common_fields(spell, level, school, classes_of(meta), "S", "Concentration", "Ritual", english=True)


def fingerprint_de(spell):
    meta = spell["meta"]
    level = 0 if meta.startswith("Zaubertrick") else int(re.search(r"(\d)\. Grades", meta).group(1))
    school = next(value for key, value in SCHOOLS_DE.items() if key in meta)
    classes = tuple(sorted(CLASSES_DE[name] for name in classes_of(meta)))
    return common_fields(spell, level, school, classes, "G", "Konzentration", "Ritual", english=False)


def common_fields(spell, level, school, classes, somatic, concentration, ritual, english):
    components = spell.get("components", "")
    head = components.split("(")[0]
    parts = frozenset(p.strip().replace(somatic, "S") for p in head.split(",") if p.strip())
    material_cost = re.findall(r"(\d[\d.,]*)\+? ?(?:GP|GM)", components)
    material_cost = tuple(int(re.sub(r"[.,]", "", value)) for value in material_cost)
    text = " ".join(spell["text"])
    return {
        "level": level, "school": school, "classes": classes, "components": parts, "cost": material_cost,
        "concentration": spell.get("duration", "").startswith(concentration),
        "ritual": ritual in spell.get("castingTime", ""),
        "range": range_meters(spell.get("range", ""), english),
        "dice": dice(text, german=not english),
    }


def range_meters(text, english):
    found = re.search(r"([\d.,]+)\s*(feet|foot|mile|miles|Meter|Kilometer)", text)
    if not found:
        word = text.split()[0].strip(",") if text else ""
        return RANGE_WORDS.get(word, word)
    value = float(found.group(1).replace(".", "").replace(",", ".") if not english else found.group(1).replace(",", ""))
    unit = found.group(2)
    if unit in ("feet", "foot"):
        return round(value * FEET_PER_METER_STEP[1] / FEET_PER_METER_STEP[0], 1)
    if unit in ("mile", "miles"):
        return ("km", value)
    if unit == "Kilometer":
        return ("km-de", value)
    return round(value, 1)


def similarity(a, b):
    score = 0
    score += 3 if a["range"] == b["range"] else 0
    score += 2 if a["cost"] == b["cost"] else 0
    score += 2 if a["concentration"] == b["concentration"] else 0
    common = sum(1 for x, y in zip(a["dice"], b["dice"]) if x == y)
    score += common - abs(len(a["dice"]) - len(b["dice"])) * 0.5
    return score


def match(english, german):
    """Greedy pairing inside groups of equal level, school, classes, components and ritual flag."""
    pairs, unmatched_en = [], []
    used = set()
    fe = [(s, fingerprint_en(s)) for s in english]
    fd = [(s, fingerprint_de(s)) for s in german]
    candidates = []
    for i, (s_en, a) in enumerate(fe):
        for j, (s_de, b) in enumerate(fd):
            if (a["level"], a["school"], a["classes"], a["components"], a["ritual"]) == \
                    (b["level"], b["school"], b["classes"], b["components"], b["ritual"]):
                candidates.append((similarity(a, b), i, j))
    candidates.sort(reverse=True)
    done_en = set()
    best = {}
    for score, i, j in candidates:
        if i in done_en or j in used:
            continue
        done_en.add(i)
        used.add(j)
        best[i] = (j, score)
    for i, (s_en, a) in enumerate(fe):
        if i in best:
            j, score = best[i]
            rivals = [c for c in candidates if c[1] == i and c[2] != j and c[0] >= score]
            pairs.append((s_en, fd[j][0], score, len(rivals)))
        else:
            unmatched_en.append(s_en["name"])
    unmatched_de = [fd[j][0]["name"] for j in range(len(fd)) if j not in used]
    return pairs, unmatched_en, unmatched_de


if __name__ == "__main__":
    en = spells.parse("SRD_CC_v5.2.1", "en")
    de = spells.parse("DE_SRD_CC_v5.2.1", "de")
    pairs, ue, ud = match(en, de)
    print("pairs", len(pairs), "unmatched en", ue, "unmatched de", ud)
    for s_en, s_de, score, rivals in pairs:
        if rivals or "-v" in sys.argv:
            print(f"{score:5.1f} rivals={rivals} {s_en['name']} -> {s_de['name']}")
