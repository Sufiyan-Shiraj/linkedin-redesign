#!/usr/bin/env python3
"""Bundles data/*.json into data/seed-bundle.js so index.html works via file:// too."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
FILES = [
    ("organizations", "organizations.json"),
    ("profiles", "profiles.json"),
    ("connections", "connections.json"),
    ("posts", "posts.json"),
    ("messages", "messages.json"),
    ("notifications", "notifications.json"),
    ("jobs", "jobs.json"),
    ("news", "news.json"),
]

bundle = {}
for key, filename in FILES:
    path = DATA_DIR / filename
    with path.open("r", encoding="utf-8") as fh:
        bundle[key] = json.load(fh)

out_path = DATA_DIR / "seed-bundle.js"
payload = json.dumps(bundle, indent=2, ensure_ascii=False)
out_path.write_text(
    "/* Auto-generated from data/*.json by scripts/sync-seed.py for offline file:// fallback. */\n"
    f"window.VANTA_LINKEDIN_SEED = {payload};\n",
    encoding="utf-8",
)
print(f"Wrote {out_path} ({out_path.stat().st_size} bytes)")
