#!/bin/sh
cd "$(dirname "$0")/.." || exit 1
[ -d .venv ] || { python3 -m venv .venv && .venv/bin/pip install -q edge-tts; }
.venv/bin/python tools/tts_pack.py
