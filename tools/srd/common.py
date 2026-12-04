"""Shared helpers: styled lines, entry splitting, text assembly."""
import json
import os
import re
from pathlib import Path

# Folder with the line files of lines.py (default: current folder).
WORK = Path(os.environ.get("SRD_WORK", "."))

HEADER_STYLES = {("GillSans", 11.0), ("GillSans-SemiBold", 11.0)}
RIGHT_COLUMN_X = 300
PARAGRAPH_INDENT = 6
NBSP = " "


# Private use character: marks a word that continues on the next line (soft hyphen at the end of a line).
WORD_CONTINUES = chr(0xE000)
SOFT_HYPHEN = chr(0xAD)


def load(name):
    lines = []
    with open(WORK / f"{name}.lines.jsonl", encoding="utf-8") as source:
        for row in source:
            line = json.loads(row)
            if (line["f"], line["s"]) in HEADER_STYLES:
                continue
            # A soft hyphen at the end of a line splits a word: keep that as a mark for join_text.
            text = re.sub(SOFT_HYPHEN + r"\s*$", WORD_CONTINUES, line["t"])
            line["t"] = text.replace(NBSP, " ").replace("­", "").replace("‑", "-")
            line["r"] = line["r"].replace(NBSP, " ").replace("­", "")
            lines.append(line)
    return lines


def style(line):
    return line["f"], line["s"]


def column_start(x):
    return 313 if x >= RIGHT_COLUMN_X else 63


def is_paragraph_start(line):
    return line["x"] - column_start(line["x"]) >= PARAGRAPH_INDENT


def join_text(parts):
    """Joins wrapped lines; removes the hyphen of a split word (lower case continues)."""
    text = ""
    for part in parts:
        part = part.strip()
        if not part:
            continue
        if not text:
            text = part
        elif text.endswith(WORD_CONTINUES):
            text = text[:-1] + part
        elif re.search(r"[A-Za-zÄÖÜäöüß]-$", text) and part[:1].islower():
            text = text[:-1] + part
        elif text.endswith("-") and part[:1].isupper():
            text = text + part
        else:
            text = text + " " + part
    return re.sub(r"\s+", " ", text.replace(WORD_CONTINUES, "")).strip()


def paragraphs(lines, run_in_styles=("Cambria-BoldItalic", "Optima-BoldItalic", "Cambria-Bold")):
    """Body lines -> list of paragraphs; a run-in heading starts a paragraph and is kept as **text**."""
    result = []
    current = []

    def flush():
        if current:
            result.append(join_text(current))
            current.clear()

    for line in lines:
        text = line["t"]
        starts_run_in = line["r"] and line["f"] in run_in_styles and text.startswith(line["r"][:5])
        if starts_run_in or is_paragraph_start(line) or line["t"].startswith("•"):
            flush()
            if starts_run_in:
                run_in = line["r"].strip()
                rest = text[len(line["r"]):] if text.startswith(line["r"]) else text[len(run_in):]
                text = f"**{run_in}**" + rest
        current.append(text)
    flush()
    return merge_wrapped_run_ins(result)


RUN_IN_ONLY = re.compile(r"^\*\*(.+)\*\*$")
RUN_IN_START = re.compile(r"^\*\*(.+?)\*\*(.*)$", re.S)


def merge_wrapped_run_ins(paragraph_list):
    """A bold name that wraps ("Legendäre Resistenz (3-mal täglich, im Hort 4-mal" / "täglich)") gives two run-ins;
    the first one has an open parenthesis and no text. Both become one name."""
    result = []
    for paragraph in paragraph_list:
        previous = RUN_IN_ONLY.match(result[-1]) if result else None
        current = RUN_IN_START.match(paragraph)
        if previous and current and previous.group(1).count("(") > previous.group(1).count(")"):
            result[-1] = f"**{previous.group(1)} {current.group(1)}**{current.group(2)}"
        else:
            result.append(paragraph)
    return result


DICE_EN = re.compile(r"\b(\d+)d(\d+)\b")
DICE_DE = re.compile(r"\b(\d+)W(\d+)\b")


def dice(text, german):
    pattern = DICE_DE if german else DICE_EN
    return [f"{a}d{b}" for a, b in pattern.findall(text)]


def feet_to_meters(feet):
    return feet * 3 / 10
