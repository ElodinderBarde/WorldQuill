"""Turns a PDF into a stream of styled lines: (page, font, size, x, text, runin)."""
import json, sys, pymupdf

BOLDISH = ("Bold", "SemiBold", "BoldItalic")

def styled_lines(path):
    doc = pymupdf.open(path)
    for index, page in enumerate(doc):
        for block in page.get_text("dict")["blocks"]:
            for line in block.get("lines", []):
                spans = [s for s in line["spans"] if s["text"].strip()]
                if not spans:
                    continue
                text = "".join(s["text"] for s in line["spans"]).replace("\t", " ").strip()
                first = spans[0]
                runin = ""
                for s in spans:
                    if any(b in s["font"] for b in BOLDISH) and "Italic" in s["font"] or s["font"].endswith("Bold"):
                        runin += s["text"]
                    else:
                        break
                yield {"p": index + 1, "f": first["font"], "s": round(first["size"], 1),
                       "x": round(first["bbox"][0]), "t": text, "r": runin.strip()}

if __name__ == "__main__":
    # Usage: python lines.py <pdf> <work folder>; writes <work folder>/<pdf name>.lines.jsonl
    from pathlib import Path
    pdf, work = Path(sys.argv[1]), Path(sys.argv[2])
    work.mkdir(parents=True, exist_ok=True)
    with open(work / f"{pdf.stem}.lines.jsonl", "w", encoding="utf-8") as out:
        for line in styled_lines(str(pdf)):
            out.write(json.dumps(line, ensure_ascii=False) + "\n")
