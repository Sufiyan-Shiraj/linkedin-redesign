# LinkedIn — Editorial Redesign Concept

An unofficial, fan-made website redesign concept for LinkedIn (`#ge-website-redesign`), built on top of a standalone client-side LinkedIn desktop recreation.

**Original website:** [https://www.linkedin.com/](https://www.linkedin.com/)  
**Live redesigned concept:** [https://sufiyan-shiraj.github.io/linkedin-redesign/](https://sufiyan-shiraj.github.io/linkedin-redesign/)

> Not affiliated with, endorsed by, or connected to LinkedIn Corporation. All profiles, posts, organizations, messages, notifications, and jobs are fictional demo data stored locally in your browser (IndexedDB / `localStorage`).

## What Changed in the Redesign ("Editorial Career Atelier")

- **Live Classic ↔ Redesign Compare Switch** — Flip between the original 2026 LinkedIn layout and the redesigned concept instantaneously with zero reload.
- **Dual Curated Themes** — Warm **Paper Light** (`#f5f2eb` archival ivory canvas, `#0b57d0` cobalt signal) and **Obsidian Dark** (`#0b0e14` deep slate with luminous `#4f9eff` highlights), persisted in `localStorage`.
- **Editorial Typography** — Pairs **Instrument Serif** display headlines with **Plus Jakarta Sans** body copy and **JetBrains Mono** technical metadata (`01`–`05` news ranks, reading times, salary chips, keycaps).
- **Floating Glass Navigation Bar** — Frosted translucent pill header with active cobalt indicators and a `⌘K` / `Ctrl+K` launcher.
- **Daily Briefing Hero & Focus Mode** — Time-aware greeting header with quick KPI tiles, plus one-click **Focus mode** that hides sidebars, ads, and prompts into a serene centered `720px` reading column.
- **Live Topic Filter Strip** — Filter feed posts by `#DesignSystems`, `#Engineering`, `#UXResearch`, `#Accessibility`, `#Reliability`, or `#OpenData`.
- **Command Palette (`⌘K` / `Ctrl+K`)** — Keyboard-navigable quick jumper for routes, people, theme switching, Focus Mode, Classic/Redesign comparison, composer, and Zip #644.
- **Refined Views** — Editorial numbered News briefing, rounded hover-zoom post media, dramatic gradient Article cards, Profile insight tiles, semantic Jobs tags (`Remote` / `Hybrid` / `On-site` + mono salary chips), and right-aligned conversational chat bubbles in Messaging & the floating dock.

## Local Preview

```bash
python -m http.server 8080
```

Open `http://127.0.0.1:8080/` in your browser (or open `index.html` directly via `file://`, which loads `data/seed-bundle.js`).

If you edit any file under `data/*.json`, rebuild the `file://` fallback bundle:

```bash
python scripts/sync-seed.py
```

Then open **Me ▾ → Settings & Privacy → Reset all seeded data** to load the updated seed.
