"""Magic items A-Z of both SRD languages, and the pairing EN -> DE."""
import re
from common import load, style, paragraphs, join_text, dice

META = ("Cambria-Italic", 10.0)
PAGES = {"en": (209, 253), "de": (242, 294)}
CATEGORIES = {
    "en": ["Armor", "Potion", "Ring", "Rod", "Scroll", "Staff", "Wand", "Weapon", "Wondrous Item"],
    "de": ["Rüstung", "Trank", "Ring", "Zepter", "Schriftrolle", "Stab", "Zauberstab", "Waffe", "Wundersamer Gegenstand"],
}
RARITIES = {
    "en": [("Very Rare", "very_rare"), ("Uncommon", "uncommon"), ("Common", "common"), ("Rare", "rare"),
           ("Legendary", "legendary"), ("Artifact", "artifact"), ("Varies", "varies")],
    "de": [("sehr selten", "very_rare"), ("ungewöhnlich", "uncommon"), ("gewöhnlich", "common"), ("selten", "rare"),
           ("legendär", "legendary"), ("Artefakt", "artifact"), ("unterschiedlich", "varies")],
}
ATTUNEMENT = {"en": "Requires Attunement", "de": "erfordert Einstimmung"}


def is_heading(line):
    return line["f"].startswith("GillSans-SemiBold") and line["s"] == 12.0


def parse(name, lang):
    first, last = PAGES[lang]
    lines = [line for line in load(name) if first <= line["p"] <= last]
    starts = []
    index = 0
    while index < len(lines):
        if is_heading(lines[index]):
            end = index
            while end + 1 < len(lines) and is_heading(lines[end + 1]):
                end += 1
            if end + 1 < len(lines) and style(lines[end + 1]) == META:
                starts.append((index, end))
            index = end + 1
        else:
            index += 1
    items = []
    for position, (start, heading_end) in enumerate(starts):
        stop = starts[position + 1][0] if position + 1 < len(starts) else len(lines)
        items.append(read_item(lines, start, heading_end, stop, lang))
    return items


def read_item(lines, start, heading_end, stop, lang):
    item = {"name": join_text([l["t"] for l in lines[start:heading_end + 1]]), "page": lines[start]["p"]}
    index = heading_end + 1
    meta = []
    while index < stop and style(lines[index]) == META:
        meta.append(lines[index]["t"])
        index += 1
    item["meta"] = join_text(meta)
    body = lines[index:stop]
    item["text"] = paragraphs([l for l in body if l["f"].startswith("Cambria")])
    item["tables"] = [l["t"] for l in body if l["f"].startswith("GillSans")]
    classify(item, lang)
    return item


def classify(item, lang):
    meta = item["meta"]
    item["category"] = next((CATEGORIES["en"][i] for i, c in enumerate(CATEGORIES[lang]) if meta.startswith(c)), None)
    lowered = meta if lang == "en" else meta
    item["rarity"] = next((key for label, key in RARITIES[lang] if re.search(r"\b" + label + r"\b", lowered)), None)
    item["attunement"] = ATTUNEMENT[lang] in meta


def fingerprint(item, lang):
    text = " ".join(item["text"]) + " " + " ".join(item["tables"])
    return item["category"], item["rarity"], item["attunement"], dice(text, german=(lang == "de"))


def match(english, german):
    candidates = []
    for i, e in enumerate(english):
        fe = fingerprint(e, "en")
        for j, d in enumerate(german):
            fd = fingerprint(d, "de")
            if fe[:3] != fd[:3]:
                continue
            common = sum(1 for a, b in zip(fe[3], fd[3]) if a == b)
            score = common - abs(len(fe[3]) - len(fd[3])) * 0.5 \
                - abs(len(" ".join(e["text"])) * 1.15 - len(" ".join(d["text"]))) / 400
            candidates.append((score, i, j))
    candidates.sort(reverse=True)
    done_en, done_de, pairs = set(), set(), []
    for score, i, j in candidates:
        if i in done_en or j in done_de:
            continue
        done_en.add(i)
        done_de.add(j)
        pairs.append((english[i], german[j], score))
    return pairs, [e["name"] for i, e in enumerate(english) if i not in done_en], \
        [d["name"] for j, d in enumerate(german) if j not in done_de]


# Second, stronger pairing: numbers (feet converted to meters), referenced spells, dice, length.
NUMBER_EN = re.compile(r"(\d[\d,]*)(?:\s|-)?(feet|foot|miles?)?")
NUMBER_DE = re.compile(r"(\d[\d.]*(?:,\d+)?)(?:\s)?(Meter|Kilometer|km|m\b)?")


def numbers_en(text):
    result = []
    for value, unit in NUMBER_EN.findall(text):
        number = float(value.replace(",", ""))
        if unit in ("feet", "foot"):
            number = number * 3 / 10
        elif unit in ("mile", "miles"):
            number = number * 1.5
        result.append(round(number, 1))
    return result


WORD_NUMBERS_DE = {"drei": 3, "sechs": 6, "neun": 9, "zwölf": 12, "achtzehn": 18}


def numbers_de(text):
    result = []
    for value, unit in NUMBER_DE.findall(text):
        number = float(value.replace(".", "").replace(",", "."))
        result.append(round(number, 1))
    for word, value in WORD_NUMBERS_DE.items():
        result += [float(value)] * len(re.findall(r"\b%s Meter" % word, text))
    return result


def overlap(a, b):
    if not a and not b:
        return 1.0
    from collections import Counter
    ca, cb = Counter(a), Counter(b)
    return sum((ca & cb).values()) / max(1, max(sum(ca.values()), sum(cb.values())))


def strong_match(english, german, spell_names):
    import numpy as np
    from scipy.optimize import linear_sum_assignment
    en_spells = sorted(spell_names, key=len, reverse=True)
    features_en = []
    for e in english:
        text = " ".join(e["text"] + e["tables"])
        refs = [spell_names[n] for n in en_spells if n in text]
        features_en.append((fingerprint(e, "en"), numbers_en(text), refs, len(text)))
    features_de = []
    for d in german:
        text = " ".join(d["text"] + d["tables"])
        refs = [n for n in spell_names.values() if n in text]
        features_de.append((fingerprint(d, "de"), numbers_de(text), refs, len(text)))
    cost = np.full((len(english), len(german)), 100.0)
    for i, (fe, ne, re_, le) in enumerate(features_en):
        for j, (fd, nd, rd, ld) in enumerate(features_de):
            if fe[0] != fd[0] or fe[2] != fd[2]:
                continue
            score = 2 * overlap(ne, nd) + 2 * overlap(sorted(re_), sorted(rd)) + overlap(fe[3], fd[3])
            score += 1 if fe[1] == fd[1] else 0
            score -= abs(le * 1.15 - ld) / max(le, ld, 1)
            cost[i, j] = 10 - score
    rows, cols = linear_sum_assignment(cost)
    return [(english[i], german[j], round(10 - cost[i, j], 2)) for i, j in zip(rows, cols)]
