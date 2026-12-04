"""Tools and adventuring gear with descriptions ("Rope (1 GP)") of both SRD languages."""
import re
from common import load, paragraphs, join_text
import items
from tables import copper

PAGES = {"en": (93, 100), "de": (105, 113)}
SECTIONS = {"en": {"Artisan’s Tools": "tool", "Other Tools": "tool", "Adventuring Gear": "gear"},
            "de": {"Handwerkszeug": "tool", "Anderes Werkzeug": "tool", "Abenteurerausrüstung": "gear"}}
HEADING = re.compile(r"^(.*?)\s*\((.*)\)\s*$")


def is_heading(line):
    return line["f"].startswith("GillSans-SemiBold") and line["s"] == 12.0


def is_section(line):
    return line["f"].startswith("GillSans-SemiBold") and line["s"] in (14.0, 18.0)


def parse(name, lang):
    first, last = PAGES[lang]
    lines = [line for line in load(name) if first <= line["p"] <= last]
    entries, current, section = [], None, None
    index = 0
    while index < len(lines):
        line = lines[index]
        if is_section(line):
            section = SECTIONS[lang].get(line["t"].strip(), section if line["s"] == 14.0 and section == "tool" else None)
            current = None
        elif is_heading(line) and section:
            heading = line["t"]
            while not heading.rstrip().endswith(")") and index + 1 < len(lines) and is_heading(lines[index + 1]):
                index += 1
                heading = join_text([heading, lines[index]["t"]])
            found = HEADING.match(heading)
            if found:
                current = {"name": found.group(1).strip(), "price": found.group(2).strip(), "kind": section,
                           "page": line["p"], "lines": []}
                current["copper"] = copper(current["price"], lang == "de")
                entries.append(current)
            else:
                current = None
        elif current is not None:
            current["lines"].append(line)
        index += 1
    for entry in entries:
        body = entry.pop("lines")
        entry["text"] = paragraphs([l for l in body if l["f"].startswith("Cambria")])
        entry["tables"] = [l["t"] for l in body if l["f"].startswith("GillSans")]
        entry["category"], entry["rarity"], entry["attunement"] = (entry["kind"], entry["copper"]), None, False
    return entries


def match(english, german, spell_names):
    return items.strong_match(english, german, spell_names)
