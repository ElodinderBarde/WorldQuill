"""Tables of the equipment chapter (weapons, armor, mounts, tack, ships, food) by column positions."""
import re
from common import load, join_text

TITLE = ("GillSans-SemiBold", 10.5)
HEADER_SIZES = (9.2, 9.5)
COLUMN_TOLERANCE = 8


def find_tables(name, pages):
    lines = [line for line in load(name) if pages[0] <= line["p"] <= pages[1]]
    tables = {}
    for index, line in enumerate(lines):
        if (line["f"], line["s"]) == TITLE:
            tables.setdefault(line["t"].strip(), []).append(read_table(lines, index + 1, line["p"]))
    return tables


def read_table(lines, index, page):
    header = []
    while index < len(lines) and lines[index]["f"].startswith("GillSans-SemiBold") and lines[index]["s"] in HEADER_SIZES:
        header.append((lines[index]["x"], lines[index]["t"]))
        index += 1
    header.sort()
    columns = [x for x, _ in header]
    rows, group = [], None
    current = None
    while index < len(lines):
        line = lines[index]
        if line["f"] not in ("GillSans", "GillSans-Italic") or line["s"] != 9.5:
            if line["f"].startswith("GillSans-SemiBold") and line["s"] in HEADER_SIZES:
                index += 1  # repeated header of a second column block
                continue
            break
        column = max([i for i, x in enumerate(columns) if x - COLUMN_TOLERANCE <= line["x"]], default=0)
        if line["f"] == "GillSans-Italic" and column == 0:
            group = line["t"].strip()
            current = None
        elif column == 0:
            if current and len(current["cells"]) == 1 and current["cells"].get(0) and not line["x"] > columns[0] + 20:
                current["cells"][0] = join_text([current["cells"][0], line["t"]])
            else:
                current = {"group": group, "cells": {0: line["t"].strip()}, "page": line["p"]}
                rows.append(current)
        elif current:
            previous = current["cells"].get(column)
            current["cells"][column] = join_text([previous, line["t"]]) if previous else line["t"].strip()
        index += 1
    names = [text for _, text in header]
    return {"page": page, "columns": names,
            "rows": [{"group": r["group"], "page": r["page"],
                      "values": [r["cells"].get(i, "") for i in range(len(names))]} for r in rows]}


COIN_EN = {"CP": 1, "SP": 10, "EP": 50, "GP": 100, "PP": 1000}
COIN_DE = {"KM": 1, "SM": 10, "EM": 50, "GM": 100, "PM": 1000}


def copper(text, german):
    coins = COIN_DE if german else COIN_EN
    found = re.search(r"([\d.,]+)\s*(%s)\b" % "|".join(coins), text or "")
    if not found:
        return None
    value = found.group(1)
    value = value.replace(".", "") if german else value.replace(",", "")
    return int(float(value.replace(",", ".")) * coins[found.group(2)])


TABLE_PAIRS = [
    ("Weapons", ["Waffen"]), ("Armor", ["Rüstung"]), ("Adventuring Gear", ["Abenteurerausrüstung"]),
    ("Ammunition", ["Geschosse"]), ("Arcane Focuses", ["Arkane Fokusse"]), ("Druidic Focuses", ["Druidische Fokusse"]),
    ("Holy Symbols", ["Heilige Symbole"]), ("Mounts and Other Animals", ["Reittiere und andere Tiere"]),
    ("Tack, Harness, and Drawn Vehicles", ["Fuhrwerke"]), ("Food, Drink, and Lodging", ["Essen, Trinken und Unterkunft"]),
    ("Airborne and Waterborne Vehicles", ["Luft- und Wasserfahrzeuge"]),
]


TERMS_DE = {"Wucht": "Bludgeoning", "Stich": "Piercing", "Hieb": "Slashing", "Auslaugen": "Sap", "Einkerben": "Nick",
            "Plagen": "Vex", "Spalten": "Cleave", "Stoßen": "Push", "Streifen": "Graze", "Umstoßen": "Topple",
            "Verlangsamen": "Slow", "Köcher": "Quiver", "Behälter": "Case", "Beutel": "Pouch"}
TERMS_EN = set(TERMS_DE.values())


def weight_kg(text, german):
    if german:
        found = re.search(r"([\d,]+)\s*kg", text)
        return round(float(found.group(1).replace(",", ".")), 2) if found else None
    if re.search(r"1/4\s*lb", text):
        return 0.12
    found = re.search(r"([\d,]*)(½)?\s*lb", text)
    if not found or not (found.group(1) or found.group(2)):
        return None
    pounds = float(found.group(1).replace(",", "") or 0) + (0.5 if found.group(2) else 0)
    return round(pounds / 2, 2)


def row_features(row, german):
    text = " ".join(row["values"][1:])
    costs = re.findall(r"[\d.,½]+\s*(?:%s)\b" % "|".join(COIN_DE if german else COIN_EN), text)
    cost = copper(costs[-1], german) if costs else None
    dice_pattern = r"(\d+)W(\d+)" if german else r"(\d+)d(\d+)"
    words = re.findall(r"[A-Za-zÄÖÜäöüß]+", text)
    terms = sorted(TERMS_DE[w] for w in words if w in TERMS_DE) if german else sorted(w for w in words if w in TERMS_EN)
    amount = re.match(r"^\s*(\d+)\b", row["values"][1]) if len(row["values"]) > 1 else None
    return cost, re.findall(dice_pattern, text), terms, weight_kg(text, german), amount.group(1) if amount else None


def pair_rows(english_rows, german_rows):
    import numpy as np
    from scipy.optimize import linear_sum_assignment
    cost = np.full((len(english_rows), len(german_rows)), 50.0)
    for i, e in enumerate(english_rows):
        fe = row_features(e, False)
        for j, d in enumerate(german_rows):
            fd = row_features(d, True)
            score = (3 if fe[0] == fd[0] else 0) + (2 if fe[1] == fd[1] else 0) + (2 if fe[2] == fd[2] else 0)
            score += 1 if fe[3] is not None and fd[3] is not None and abs(fe[3] - fd[3]) < 0.3 else 0
            score += 1 if fe[4] == fd[4] else 0
            cost[i, j] = 10 - score
    rows, cols = linear_sum_assignment(cost)
    return [(english_rows[i], german_rows[j], 10 - cost[i, j]) for i, j in zip(rows, cols)]
