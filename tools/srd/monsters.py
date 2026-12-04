"""Stat blocks (monsters, animals, summoned creatures) of both SRD languages."""
import re
from common import load, style, paragraphs, join_text

NAME = ("GillSans-SemiBold", 14.8)
TYPE_LINE = ("Optima-Italic", 9.0)
SECTION = ("GillSans", 12.0)
SECTIONS = {
    "en": {"Traits": "traits", "Actions": "actions", "Bonus Actions": "bonusActions", "Reactions": "reactions",
           "Legendary Actions": "legendaryActions"},
    "de": {"Merkmale": "traits", "Aktionen": "actions", "Bonusaktionen": "bonusActions", "Reaktionen": "reactions",
           "Legendäre Aktionen": "legendaryActions"},
}
ABILITIES = {"en": ["Str", "Dex", "Con", "Int", "Wis", "Cha"], "de": ["Stä", "Ges", "Kon", "Int", "Wei", "Cha"]}
KEYS = ["str", "dex", "con", "int", "wis", "cha"]
FIELDS = {
    "en": {"AC": "ac", "Initiative": "initiative", "HP": "hp", "Speed": "speed", "Skills": "skills",
           "Resistances": "resistances", "Vulnerabilities": "vulnerabilities", "Immunities": "immunities",
           "Gear": "gear", "Senses": "senses", "Languages": "languages", "CR": "cr"},
    "de": {"RK": "ac", "Initiative": "initiative", "TP": "hp", "Bewegungsrate": "speed", "Fertigkeiten": "skills",
           "Resistenzen": "resistances", "Anfälligkeiten": "vulnerabilities", "Immunitäten": "immunities",
           "Ausrüstung": "gear", "Sinne": "senses", "Sprachen": "languages", "HG": "cr"},
}
MINUS = "−"


def parse(name, lang):
    lines = load(name)
    starts = [i for i in range(len(lines) - 1)
              if style(lines[i]) == NAME and style(lines[i + 1]) == TYPE_LINE]
    blocks = []
    for position, start in enumerate(starts):
        end = starts[position + 1] if position + 1 < len(starts) else len(lines)
        block = parse_block(lines[start:end], lang)
        if block:
            blocks.append(block)
    return blocks


def parse_block(lines, lang):
    block = {"name": lines[0]["t"].strip(), "page": lines[0]["p"], "type": lines[1]["t"].strip()}
    index = 2
    while index < len(lines) and style(lines[index]) == TYPE_LINE:
        block["type"] = join_text([block["type"], lines[index]["t"]])
        index += 1
    header, ability_tokens, rest = [], [], []
    stage = "header"
    for line in lines[index:]:
        if ends_block(line):
            break
        if stage != "body" and (line["f"].startswith("GillSans") and line["s"] in (6.0, 9.8, 6.8)):
            stage = "abilities"
            ability_tokens.append(line["t"])
            continue
        if style(line) == SECTION and line["t"].strip() in SECTIONS[lang]:
            stage = "body"
        if stage == "body":
            rest.append(line)
        elif stage == "abilities":
            stage = "after"
            header.append(line)
        else:
            header.append(line)
    read_fields(block, header, lang)
    read_abilities(block, " ".join(ability_tokens), lang)
    read_sections(block, rest, lang)
    return block


def ends_block(line):
    """Body text (Cambria) or a heading of a spell, an item or a chapter: the stat block is over.
    Without this rule a summoned creature in the spell chapter takes the following spells as its actions."""
    return line["f"].startswith("Cambria") or (line["f"].startswith("GillSans-SemiBold") and line["s"] >= 12.0)


def read_fields(block, lines, lang):
    labels = FIELDS[lang]
    current = None
    for line in lines:
        if line["f"] in ("Optima-Bold",) or (line["r"] and line["r"].split()[0] in labels):
            text = line["t"]
            # A line can carry two fields (AC and Initiative).
            parts = re.split(r"\s(?=(?:%s)\s)" % "|".join(map(re.escape, labels)), text)
            for part in parts:
                key = next((k for k in labels if part.startswith(k + " ") or part == k), None)
                if key:
                    current = labels[key]
                    block[current] = part[len(key):].strip()
                elif current:
                    block[current] = join_text([block[current], part])
        elif current and line["f"].startswith("Optima-Regular"):
            block[current] = join_text([block[current], line["t"]])


def read_abilities(block, text, lang):
    text = text.replace(MINUS, "-")
    names = ABILITIES[lang]
    # The save of some blocks lacks its sign in the PDF ("6 -2 2"); the sign of the modifier is not checked.
    pattern = r"(%s)\s*(\d+)\s+([+-]\d+)\s+([+-]?\d+)" % "|".join(map(re.escape, names))
    found = {}
    compact = re.sub(r"(?<=[A-ZÄÖÜ])\s+(?=[a-zäöü]{1,2}\b)", "", text)
    for name, score, modifier, save in re.findall(pattern, compact):
        save_value = int(save) if save[0] in "+-" else (-int(save) if int(modifier) < 0 else int(save))
        found[KEYS[names.index(name)]] = {"score": int(score), "mod": int(modifier), "save": save_value}
    block["abilities"] = found


def read_sections(block, lines, lang):
    names = SECTIONS[lang]
    current = None
    buckets = {}
    for line in lines:
        if style(line) == SECTION and line["t"].strip() in names:
            current = names[line["t"].strip()]
            buckets[current] = []
        elif current and (line["f"].startswith("Optima") or line["f"].startswith("Cambria")):
            buckets[current].append(line)
    for key, section_lines in buckets.items():
        block[key] = entries(paragraphs(section_lines, run_in_styles=("Optima-BoldItalic", "Optima-Bold")))


def entries(paragraph_list):
    """Paragraphs with a run-in name become {name, text}; following plain paragraphs belong to the entry."""
    result = []
    for paragraph in paragraph_list:
        found = re.match(r"^\*\*(.+?)\*\*\s*(.*)$", paragraph)
        if found:
            result.append({"name": found.group(1).rstrip(".:").strip(), "text": found.group(2).strip()})
        elif result:
            result[-1]["text"] += "\n\n" + paragraph
        else:
            result.append({"name": "", "text": paragraph})
    return result
