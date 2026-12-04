"""Spells of both SRD languages as entries with fields."""
import re
from common import load, style, paragraphs, join_text

HEADING = ("GillSans-SemiBold", 12.0)
META = ("Cambria-Italic", 10.0)
LABEL_FONT = "GillSans-SemiBold"
FIELD_FONT = "GillSans"

SPELL_PAGES = {"en": (104, 175), "de": (122, 202)}
META_PATTERN = {"en": re.compile(r"^(Level \d|\w+ Cantrip)"), "de": re.compile(r"(\d\. Grades|^Zaubertrick)")}
LABELS = {
    "en": {"Casting Time": "castingTime", "Range": "range", "Components": "components", "Component": "components",
           "Duration": "duration"},
    "de": {"Zeitaufwand": "castingTime", "Reichweite": "range", "Komponenten": "components", "Komponente": "components",
           "Wirkungsdauer": "duration"},
}


def parse(name, lang):
    lines = load(name)
    first, last = SPELL_PAGES[lang]
    lines = [line for line in lines if first <= line["p"] <= last]
    spells = []
    index = 0
    while index < len(lines):
        line = lines[index]
        if line["f"].startswith("GillSans-SemiBold") and line["s"] == 12.0 and index + 1 < len(lines) and style(lines[index + 1]) == META \
                and META_PATTERN[lang].search(lines[index + 1]["t"]):
            spells.append({"name": line["t"].strip(), "page": line["p"], "start": index})
        index += 1
    for position, spell in enumerate(spells):
        end = spells[position + 1]["start"] if position + 1 < len(spells) else len(lines)
        fill(spell, lines[spell["start"] + 1:end], lang)
        del spell["start"]
    return spells


def fill(spell, lines, lang):
    meta = []
    index = 0
    while index < len(lines) and style(lines[index]) == META:
        meta.append(lines[index]["t"])
        index += 1
    spell["meta"] = join_text(meta)
    fields = {}
    current = None
    labels = LABELS[lang]
    while index < len(lines) and lines[index]["f"] in (LABEL_FONT, FIELD_FONT, "GillSans-Bold") \
            and lines[index]["s"] == 9.5:
        text = lines[index]["t"]
        label = next((key for key in labels if text.startswith(key + ":")), None)
        if label:
            current = labels[label]
            fields[current] = [text[len(label) + 1:]]
        elif current:
            fields[current].append(text)
        index += 1
    for key, parts in fields.items():
        spell[key] = join_text(parts)
    body = [line for line in lines[index:] if line["f"].startswith("Cambria") or line["f"].startswith("GillSans-Light")]
    spell["text"] = paragraphs(body)
    spell["tables"] = [line["t"] for line in lines[index:] if line["f"].startswith("GillSans") and line["s"] in (9.2, 9.5)]
