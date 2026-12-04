"""Class features, feats, species and backgrounds of both SRD languages."""
import re
from common import load, paragraphs, join_text

CLASS_PAGES = {"en": (28, 82), "de": (33, 92)}
ORIGIN_PAGES = {"en": (83, 86), "de": (93, 97)}
FEAT_PAGES = {"en": (87, 88), "de": (98, 100)}
CLASSES_DE = {"Barbar": "Barbarian", "Barde": "Bard", "Kleriker": "Cleric", "Druide": "Druid", "Kämpfer": "Fighter",
              "Mönch": "Monk", "Paladin": "Paladin", "Waldläufer": "Ranger", "Schurke": "Rogue", "Zauberer": "Sorcerer",
              "Hexenmeister": "Warlock", "Magier": "Wizard"}
FEATURE = {"en": re.compile(r"^Level (\d+): (.+)$"), "de": re.compile(r"^(\d+)\. Stufe: (.+)$")}
SUBCLASS = {"en": re.compile(r"Subclass:\s*(.*)$"), "de": re.compile(r"Unterklasse:\s*(.*)$")}


def semibold(line, size):
    return line["f"].startswith("GillSans-SemiBold") and line["s"] == size


def body_of(lines):
    return paragraphs([l for l in lines if l["f"].startswith("Cambria")])


def class_features(name, lang):
    first, last = CLASS_PAGES[lang]
    lines = [l for l in load(name) if first <= l["p"] <= last]
    classes = set(CLASSES_DE) if lang == "de" else set(CLASSES_DE.values())
    result, current, klass, subclass = [], None, None, None
    index = 0
    while index < len(lines):
        line = lines[index]
        text = line["t"].strip()
        if semibold(line, 18.0) and text in classes:
            klass, subclass, current = (CLASSES_DE[text] if lang == "de" else text), None, None
        elif semibold(line, 14.0) and ("Subclass" in text or "Unterklasse" in text):
            heading = text
            if heading.endswith(":") and index + 1 < len(lines) and semibold(lines[index + 1], 14.0):
                index += 1
                heading = join_text([heading, lines[index]["t"]])
            found = SUBCLASS[lang].search(heading)
            subclass = found.group(1).strip() if found else heading
            current = None
        elif semibold(line, 12.0) and klass:
            heading = text
            while not FEATURE[lang].match(heading) and index + 1 < len(lines) and semibold(lines[index + 1], 12.0) \
                    and heading.endswith(":"):
                index += 1
                heading = join_text([heading, lines[index]["t"]])
            found = FEATURE[lang].match(heading)
            # A long feature name wraps onto a second heading line ("Gelehrter der" / "Hervorrufung").
            while found and index + 1 < len(lines) and semibold(lines[index + 1], 12.0) \
                    and not FEATURE[lang].match(lines[index + 1]["t"].strip()):
                index += 1
                heading = join_text([heading, lines[index]["t"]])
                found = FEATURE[lang].match(heading)
            if found:
                current = {"class": klass, "subclass": subclass, "level": int(found.group(1)),
                           "name": found.group(2).strip(), "page": line["p"], "lines": []}
                result.append(current)
            else:
                current = None
        elif semibold(line, 14.0) or semibold(line, 18.0):
            current = None
        elif current is not None:
            current["lines"].append(line)
        index += 1
    for feature in result:
        feature["text"] = body_of(feature.pop("lines"))
    return result


def feats(name, lang):
    first, last = FEAT_PAGES[lang]
    lines = [l for l in load(name) if first <= l["p"] <= last]
    result, current = [], None
    index = 0
    while index < len(lines):
        line = lines[index]
        if semibold(line, 12.0) and index + 1 < len(lines) and lines[index + 1]["f"] == "Cambria-Italic":
            meta = []
            cursor = index + 1
            while cursor < len(lines) and lines[cursor]["f"] == "Cambria-Italic":
                meta.append(lines[cursor]["t"])
                cursor += 1
            current = {"name": line["t"].strip(), "page": line["p"], "meta": join_text(meta), "lines": []}
            result.append(current)
            index = cursor
            continue
        if semibold(line, 14.0) or semibold(line, 18.0):
            current = None
        elif current is not None:
            current["lines"].append(line)
        index += 1
    for feat in result:
        feat["text"] = body_of(feat.pop("lines"))
    return result


def origins(name, lang):
    """Backgrounds and species: 12-point headings after the section 'Background/Species Descriptions'."""
    first, last = ORIGIN_PAGES[lang]
    lines = [l for l in load(name) if first <= l["p"] <= last]
    sections = {"Background Descriptions": "background", "Species Descriptions": "species",
                "Beschreibungen der Hintergründe": "background", "Hintergrundbeschreibungen": "background",
                "Beschreibungen der Spezies": "species", "Speziesbeschreibungen": "species"}
    result, current, kind = [], None, None
    for line in lines:
        text = line["t"].strip()
        if semibold(line, 14.0) or semibold(line, 18.0):
            kind = sections.get(text)
            current = None
        elif semibold(line, 12.0) and kind:
            current = {"kind": kind, "name": text, "page": line["p"], "lines": []}
            result.append(current)
        elif current is not None:
            current["lines"].append(line)
    for origin in result:
        body = origin.pop("lines")
        origin["text"] = body_of(body)
        origin["facts"] = [l["t"] for l in body if l["f"].startswith("GillSans")]
    return result


def match_class_features(english, german, spell_names):
    """Same class, subclass flag and level; inside a level the order is alphabetical per language."""
    import numpy as np
    from scipy.optimize import linear_sum_assignment
    from collections import defaultdict
    from items import numbers_en, numbers_de, overlap
    groups_en, groups_de = defaultdict(list), defaultdict(list)
    for f in english:
        groups_en[(f["class"], f["subclass"] is not None, f["level"])].append(f)
    for f in german:
        groups_de[(f["class"], f["subclass"] is not None, f["level"])].append(f)
    pairs = []
    for key, group_en in groups_en.items():
        group_de = groups_de[key]
        cost = np.zeros((len(group_en), len(group_de)))
        for i, e in enumerate(group_en):
            te = " ".join(e["text"])
            refs_e = sorted(spell_names[n] for n in spell_names if n in te)
            for j, d in enumerate(group_de):
                td = " ".join(d["text"])
                refs_d = sorted(n for n in spell_names.values() if n in td)
                score = 2 * overlap(numbers_en(te), numbers_de(td)) + overlap(refs_e, refs_d)
                score -= abs(len(te) * 1.15 - len(td)) / max(len(te), len(td), 1) * 2
                cost[i, j] = -score
        rows, cols = linear_sum_assignment(cost)
        pairs += [(group_en[i], group_de[j], len(group_en)) for i, j in zip(rows, cols)]
    return pairs
