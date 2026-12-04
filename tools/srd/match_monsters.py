"""Pairs English and German stat blocks by abilities, hit points, armor class and challenge rating."""
import re
import monsters


def hp_key(block):
    text = block.get("hp", "").replace("W", "d").replace(" ", "").replace("−", "-")
    found = re.match(r"^(\d+)\(([^)]*)\)", text)
    return found.groups() if found else text[:12]


def ac_key(block):
    found = re.match(r"^\s*(\d+)", block.get("ac", ""))
    return found.group(1) if found else block.get("ac", "")[:2]


def cr_key(block):
    found = re.match(r"^\s*([\d/]+)", block.get("cr", ""))
    return found.group(1) if found else "-"


def abilities_key(block):
    return tuple(block["abilities"].get(k, {}).get("score") for k in monsters.KEYS)


def fingerprint(block):
    return (abilities_key(block), hp_key(block), ac_key(block), cr_key(block), len(block.get("actions", [])))


def match(english, german):
    pairs, used = [], set()
    unmatched_en = []
    for e in english:
        fe = fingerprint(e)
        candidates = []
        for j, d in enumerate(german):
            if j in used:
                continue
            fd = fingerprint(d)
            score = sum(1 for a, b in zip(fe, fd) if a == b) * 2 + (1 if e["page"] - d["page"] < 0 else 0)
            candidates.append((score, j))
        candidates.sort(reverse=True)
        if candidates and candidates[0][0] >= 8:
            score, j = candidates[0]
            ties = [c for c in candidates[1:] if c[0] == score]
            used.add(j)
            pairs.append((e, german[j], score, len(ties)))
        else:
            unmatched_en.append(e["name"])
    unmatched_de = [german[j]["name"] for j in range(len(german)) if j not in used]
    return pairs, unmatched_en, unmatched_de


if __name__ == "__main__":
    en = monsters.parse("SRD_CC_v5.2.1", "en")
    de = monsters.parse("DE_SRD_CC_v5.2.1", "de")
    pairs, ue, ud = match(en, de)
    print("pairs", len(pairs), "unmatched en", ue, "unmatched de", ud)
    for e, d, score, ties in pairs:
        if score < 10 or ties:
            print(score, ties, e["name"], "->", d["name"], fingerprint(e), fingerprint(d))
