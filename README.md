# BUHAY: THE COST OF LIVING

A complete, offline pixel-art life-simulation RPG set in Metro Manila. You play Miguel Santos, a nineteen-year-old working student helping his mother Ana and younger sister Lara stretch one month of household money. Seven chapters, thirty-one days, two endings — and the last decision is the only thing that decides which one.

> "Sometimes, surviving another day is already an achievement."

---

## Start playing

Two ways to launch. Both run entirely in the browser.

**1. Direct-launch file (no server, recommended for first look)**

Open `PLAY_BUHAY.html` in a modern browser by double-clicking it. Images, fonts, code and styles are embedded in that single file, so it works with `file://` and with no internet connection. Save data is kept in this browser's local storage for that file.

**2. Full project with offline install (recommended for long play)**

```bash
cd buhay
python3 -m http.server 8000
```

Open <http://localhost:8000>. The first load registers a service worker and caches the whole game; after that it can be reopened with the network switched off (service workers require `localhost` or HTTPS — they do not run from `file://`). Any static server works (`npx serve`, Apache, Nginx); no backend, database or build step is needed.

There is nothing to install, no account, no telemetry, no network requests at runtime.

## Requirements

- A current desktop or mobile browser with Canvas 2D: Chrome/Edge 109+, Firefox 115+, Safari 16.4+.
- Keyboard for desktop movement; touch controls appear automatically on touch screens.
- Audio starts only after your first click or key press (browser autoplay rules). Sound is optional; every line is always visible as text.

## Controls

| Action | Desktop | Touch |
|---|---|---|
| Walk | WASD or arrow keys | on-screen D-pad |
| Interact / confirm | E, Space or Enter | context button (bottom centre) |
| Quick interactions | tap a name in the "Nearby" row | tap the row |
| Advance dialogue | Space, Enter, click or tap | tap the dialogue box |
| Skip typewriter | Space / tap once | tap once |
| Dialogue history | book button in the dialogue box | same |
| Pause / menu | Esc | ☰ in the HUD |
| Smartphone | P or the phone icon | phone icon in the HUD |
| Map & travel | M | Map button in the lower bar |
| Journal | J | Journal button |
| Fullscreen | F | Settings → Fullscreen |

Keyboard focus is always visible; Tab moves between dialogue choices and panel buttons, Escape closes the topmost layer.

## What is in the game

- **Story** — 7 chapters across 31 in-game days (July 1–31), 62 main scenes, 6 opt-in family evenings, 31 optional daily scenes, 7 scripted incoming calls, 14 hidden conversations and 14 fieldwork walk-throughs: **134 playable scene IDs**, each with conditional lines and full choice replies.
- **Economy** — ₱8,500 starting cash against a ₱9,750 July plan. The ₱1,250 gap is intentional and never "balanced away": the month is meant to be short. Transparent available cash, reserved fund, expected income, unpaid dues and debt; no spending below zero and no unlimited money. Goods and prices live in `js/data/economy.js` (rice ₱55, eggs ₱48, oil ₱95, vegetables ₱80, with explained chapter price changes).
- **Daily life** — clock and calendar, hunger, fatigue, stress, health, education, stability, meals and cooking, market shopping with vendor comparison, commuting by jeepney or on foot, work shifts, church/community, rest and optional evening reading.
- **17 locations** — the Santos apartment (living room, kitchen, washroom, Miguel's room), rooftop, Calle Sampaguita street, Mercy's sari-sari store, half court, barangay hall, Mabini High, jeepney terminal, jeepney interior, public market, Ana's carinderia, Bente Mart, Tinta print shop and the public health center. The two endings are staged in the same apartment and street rather than separate places. Each has interactive objects, proximity prompts, ambient sound and colour-grade changes for night/rain.
- **Smartphone** — Messages (timestamps, unread, decision-dependent threads), Contacts, Calls with accept/decline and call history, Calendar, Reminders, Notifications, Expenses, Journal (daily reflections, decisions, memories), Gallery and Settings.
- **Relationships** — trust, affection, respect and conflict tracked separately per character, plus promises, memories and logged decisions that change later dialogue.
- **Puzzles and fieldwork** — 3 daily design series in "Masilungan" (93 seeded nonogram, offcut and cable-routing puzzles), 14 architecture fieldwork sites with 28 day/night line-of-sight surveys. These are optional and never gate the story.
- **Presentation** — 640×360 pixel art, integer scaling, parallax, foreground framing, eased camera pans, close-ups, rain, day/night grades, typewriter dialogue with portraits and expressions, procedural Web Audio score (14 themes) and ambience, two authored endings with cinematics.
- **Achievements and gallery** — 18 achievements, ending gallery locked until reached, replay from a read-only snapshot that never touches your campaign save.
- **Saves** — three manual slots plus autosave and Continue, versioned and validated, with a previous-snapshot backup, corruption recovery and an IndexedDB chapter checkpoint archive. **Download backup** / **Restore from file** on the Load Game screen exports every slot, your settings, achievements and unlocked endings to one JSON file and imports it again on another device, so clearing browser data or changing phones is not the end of the month.
- **Recap** — loading a save or using Continue opens a short "Previously" page with the chapter, the day, your cash, the last important decision and the last few choices, instead of dropping you cold into the middle of a scene.

## Project layout

```
buhay/
  index.html            modular entry point
  PLAY_BUHAY.html       single-file build (same game, embedded assets)
  manifest.json  sw.js  PWA manifest and generated offline cache
  css/                  base, game, panels, responsive
  js/main.js            controller: boot, input, rendering, overlays, saves
  js/engine/            stage (canvas, cameras, movement), simulation, court minigame
  js/systems/           ledger, activities, save, audio, settings, studio, silong
  js/data/              world, economy, scenes, phone, endings, badges, studio, silong
  js/ui/                dom helpers, game, ledger, phone, panels
  assets/art  fonts  icons
  tests/                Node simulation tests and Playwright browser tests
  tools/                optional asset generators and release helpers (Python 3 + Pillow)
```

Story content is plain data in `js/data/scenes.js` and `js/data/world.js`; the engine never invents scenes at runtime. Every `next` target and location reference is validated by `tests/simulation.mjs`.

## Development and testing

```bash
cd buhay
node tests/simulation.mjs                        # state, choices, puzzles, saves
npm test                                         # the same suite via package.json
python tests/browser.py http://localhost:8000/   # full 31-day Playwright campaign + offline reload
python tests/interactions.py http://localhost:8000/ ../screens   # panels, devices, sound, FPS
python tools/cache.py                            # regenerate sw.js after changing cached files
```

Browser tests need Playwright with Chromium (`pip install playwright && playwright install chromium`); set `PLAYWRIGHT_BROWSERS_PATH` if your browsers live outside the default location. The asset generators in `tools/` are optional: every generated image is already included, and nothing at runtime needs Python.

Edit content, then regenerate the cache manifest (`python tools/cache.py`) so offline installs pick up the change. `PLAY_BUHAY.html` is regenerated with `python tools/portable.py` (needs `esbuild` on the PATH) — the modular sources remain the source of truth.

## Sound

All music, ambience and sound effects are synthesised at runtime with the Web Audio API from original note and rhythm data in `js/systems/audio.js`. There are no sampled or licensed recordings, so the soundtrack is intentionally small: 14 themes (menu, home morning/evening, market, commute, work, school, clinic, rain, family, decision, both endings, credits) and procedural ambience such as traffic, rain, fans, kitchen and crowds.

**There is no voice acting and no speech synthesis.** The game is text-only by design: no narration, no read-aloud, no system text-to-speech, no voice picker anywhere. Dialogue is read at your own pace and every line stays on screen.

Settings → Audio has volume sliders for master, music and sound effects, a mute toggle, and fades/ducking. Nothing autoplays before your first gesture.

## Saves and offline

Progress is stored in this browser's local storage, plus an IndexedDB chapter archive. Saves are versioned, validated on load, and keep one previous snapshot as a backup; corrupt data is reported and recovered rather than crashing. Clearing site data or the browser's storage for the game deletes your saves. There is no cloud sync and nothing leaves your device.

Ending-gallery replays use a read-only snapshot: watching an ending again cannot change your campaign or its autosave.

Offline: open the game once from `localhost` or HTTPS so the service worker can cache it, then it runs with no connection. The single-file `PLAY_BUHAY.html` needs no server and no cache at all.

## Troubleshooting

- **Blank page or missing images from the folder version** — serve it over HTTP (`python3 -m http.server`), do not open `index.html` directly; or use `PLAY_BUHAY.html`, which has no external files.
- **No offline cache** — service workers need `localhost` or HTTPS; `file://` and plain-IP HTTP will not register one. The game still runs online-only.
- **No sound** — click or press a key once; check Settings → Audio and the mute button in the HUD.
- **"Local storage blocked" toast** — private/incognito mode or blocked site data; saves will only last for the session.
- **Save says "not valid"** — the slot is corrupt; the game offers the previous backup. Other slots are untouched.
- **Text too small on a phone** — Settings → Text size, and turn the device to landscape for the wider dialogue box.
- **Motion discomfort** — Settings → Reduced motion removes pans, rain and fades.

## Honest notes on scope

This is a complete, tested game, but please read these plainly:

- The design target was a long full-content campaign. Actual length depends on how much optional content you pursue. The critical path is much shorter than a completionist run; nothing here is padded with waiting or grinding, and the game never asks you to come back later in real time.
- Times in the test logs are automated-play timings, not human playthrough measurements. No claim is made that the game takes exactly 32 hours.
- Music and ambience are procedural, not recorded orchestral audio; there are no audio files.
- All characters, businesses, prices and events are fictional. The budget figures are game-balancing numbers, not Philippine household statistics, and the gambling sequence is fictional and always ends in loss — it is not a playable gambling simulator and contains no real platform, payment or monetisation.

## License

Game code and original art: see `LICENSE-ASSETS.md`. Bundled fonts: Pixelify Sans and Nunito Sans, SIL Open Font License 1.1 (license texts in `assets/fonts/`).
