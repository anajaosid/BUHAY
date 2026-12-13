# Assets, licensing and content notes — BUHAY: THE COST OF LIVING

## Summary

Everything shipped with this game is either original work created for this project or a font under the SIL Open Font License. There are **no** third-party game assets, photographs, music recordings, voice recordings, sprites, tilesets or code libraries from other games. The runtime has no dependencies: no frameworks, no CDNs, no remote APIs. All characters, businesses, phone companies, prices and events are fictional.

## Original artwork

All images in `assets/art/` and `assets/icons/` were produced for this project.

| File(s) | Content | How it was made |
|---|---|---|
| `title.png`, `home.png`, `street.png`, `market.png`, `kitchen.png`, `room.png`, `store.png`, `terminal.png`, `work.png`, `school.png` | 640×360 location backgrounds | Original pixel-art illustrations generated with an AI image model from prompts written for this project, then downsampled to the game's native resolution and palette |
| `clinic.png`, `hall.png`, `mart.png`, `court.png`, `diner.png`, `jeep.png`, `roof.png`, `bath.png` | Additional locations | Assembled programmatically by `tools/scenery.py` (palette, structures, signage, lighting) from the same palette family |
| `home-night.png`, `street-night.png`, `kitchen-night.png`, `room-night.png` | Night colour grades | `tools/scenery.py` re-grades of the original backgrounds |
| `actors.png` | Character sprite atlas (10 characters × idle/blink/walk/away frames) | Drawn in code by `tools/actors.py` |
| `faces.png` | Portrait atlas (10 characters × neutral/smile/worry/angry/closed) | Drawn in code by `tools/actors.py` |
| `logo.png` | BUHAY wordmark | Drawn in code by `tools/actors.py` |
| `assets/icons/192.png`, `512.png` | App icons | Drawn in code by `tools/actors.py` |

`PLAY_BUHAY.html` embeds byte-identical copies of these images. The generator scripts in `tools/` are included for transparency and reproducibility; they are not needed to play, and they are not loaded at runtime.

## Fonts

| Font | Use | License |
|---|---|---|
| **Pixelify Sans** (weight 600) | Headings, HUD, buttons, pixel text | SIL Open Font License 1.1 — `assets/fonts/pixelifysans-LICENSE.txt` |
| **Nunito Sans** (weight 600) | Dialogue and body text | SIL Open Font License 1.1 — `assets/fonts/nunitosans-LICENSE.txt` |

Both font files are stored locally in `assets/fonts/` and are loaded with `@font-face`; no font is downloaded at runtime. The OFL permits bundling and redistribution, including in a packaged game, provided the license texts travel with the fonts.

## Music, ambience and sound effects

There are **no audio files** in this project. All music, ambience and sound effects are synthesised live by the Web Audio API from original note, chord and rhythm data written for this game (`js/systems/audio.js`). Nothing is sampled, sequenced from existing works, or copied from another game. The score includes fourteen themes and procedural ambience (rain, traffic, engines, fans, kitchen, crowds, birds) plus interface, footstep, coin and notification effects. Because it is procedural, it is intentionally modest compared with recorded orchestral audio — that limitation is documented in the README rather than overstated.

## Voice

There is **no voice feature at all**. The build contains no narration, no read-aloud, no speech synthesis, no cloud speech service, no voice recordings and no voice settings screen; `window.speechSynthesis` is never called and the game ships no audio files of any kind. No human voice actor, narrator or recording should be inferred from anything in this package. Dialogue is presented as on-screen text only.

## Code

Game code in `js/`, `css/`, `index.html`, `manifest.json`, `sw.js` and `tools/` was written for this project and contains no copied libraries. The development-only tools listed in the README (`eslint`, `esbuild`, `prettier`, Playwright, Pillow) are not distributed and are not needed to play.

## Story, people and places

All characters are fictional: Miguel, Ana and Lara Santos, Mang Jun, Carlo, Aling Mercy, Ate Tess, Kuya Noel, Bea, Nurse Joy and everyone else. Calle Sampaguita, Mabini High, Tinta print shop, Mercy's sari-sari, Bente Mart and the phone brands and apps shown are invented. The peso figures are game-balancing numbers chosen for the design (starting cash ₱8,500 against a ₱9,750 monthly plan), not statistics about real households.

The gambling sequence is fictional, is not playable as a gambling game, has no real platform, account, deposit, withdrawal or monetisation, and always ends in loss. The game deliberately does not present gambling as a solution to financial hardship, and does not blame people for being poor.

You may redistribute this game as a whole (for instance the original `BUHAY_THE_COST_OF_LIVING.zip`) with this document and the font licenses attached. If you reuse or modify the original art or code in your own project, please credit "BUHAY: The Cost of Living" and keep the font license texts with the fonts.
