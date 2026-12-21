# AIO 2026 · Interactive Study Hub

Personal localhost & GitHub Pages learning hub for **AI VIET NAM — All-in-One Course 2026**, inspired by the UX of [tieng-duc](https://github.com/GiapVNguyen/tieng-duc) and tailored for Machine Learning & Deep Learning study.

## Quick Start

1. Double-click `chay-server.bat` (starts `python -m http.server 8002 --bind 0.0.0.0` and opens `http://localhost:8002/index.html`).
   - Port **8002** runs cleanly in parallel with your Korean (`8000`) and German (`8001`) study hubs.
2. Or run manually in terminal:
   ```bash
   python -m http.server 8002
   ```

## Folder Structure

- `index.html` — Single-page shell (KaTeX math rendering, Highlight.js code coloring, semantic `<dialog>` modals)
- `styles.css` — Responsive light/dark theme (`color-scheme`, `light-dark()`, `@container` responsive tables)
- `app.js` — Interactive tabs, 3D flashcards, quiz engine (with wrong-answer review & score persistence), highlight/notes toolbar, English TTS, global search (`Ctrl+K`)
- `data/roadmap.js` — Full course roadmap (Warm-up & Modules 1–5) and `AIO_REGISTER_LESSON` loader
- `data/module5-mlp-to-cnn.js` — Complete lesson content for **From MLP to CNN** (synthesized from Pre-class, Slide v4, Reading v2, and Quiz Solution v3)

## Adding New Lessons

1. Create a new file under `data/`, e.g. `data/module5-train-cnn.js`, calling `window.AIO_REGISTER_LESSON("module5", { ... })`.
2. Add `<script src="data/module5-train-cnn.js"></script>` in `index.html` right after `data/roadmap.js`.
3. `roadmap.js` automatically marks the registered lesson as `ready`.
