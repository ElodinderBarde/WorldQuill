#!/bin/bash
# Builds backend/src/main/resources/srd/*.json from the two SRD PDFs in docs/ (Git Bash).
# Needs Python 3.12+ with the packages of requirements.txt, for example in a venv:
#   python -m venv .venv && .venv/Scripts/python -m pip install -r requirements.txt
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$HERE/../.."
PYTHON="${PYTHON:-$HERE/.venv/Scripts/python}"
WORK="$HERE/work"
export PYTHONIOENCODING=utf-8 SRD_WORK="$WORK"
"$PYTHON" "$HERE/lines.py" "$ROOT/docs/SRD_CC_v5.2.1.pdf" "$WORK"
"$PYTHON" "$HERE/lines.py" "$ROOT/docs/DE_SRD_CC_v5.2.1.pdf" "$WORK"
cd "$HERE"
"$PYTHON" assemble.py "$ROOT/backend/src/main/resources/srd"
