# HITOSU — INTERNET

A WebGL2 motion comic set to the original mix of **INTERNET** by HITOSU. One chapter, 17 scenes, 58 picture cues and a running time of 4:18.

Bell County, October 1986. Four calls come in at once on the late show at DSS Radio, named for HITOSU’s *Deep Space Surveillance*. When DJ Mara Vale slows the tape down, she recognizes the voices of four regular listeners. None of them called. Mara plays the recording on the air to find out who did.

## Watch the film

[Watch INTERNET on GitHub Pages](https://hitosu.github.io/musicvideo-internet/)

From the repository root, serve the web edition with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [the film](http://127.0.0.1:8000/) in Chrome or Edge with WebGL2 enabled. A fresh clone includes the web soundtrack, encoded from the original mix as 320 kbps AAC.

| Control | Action |
| --- | --- |
| Space or click the artwork | Pause, resume or replay from the last panel |
| ← or → during playback | Seek five seconds |
| ❮ or ❯ on screen | Pause the music and step through individual drawings |
| ← or → while paused | Read the previous or next drawing |
| F | Toggle full screen |
| Esc | Return to the cover |

Several drawings can share a panel number. The number changes when the camera moves to a new scene. The last panel stays on screen after the music ends.

## GitHub Pages

Set the publishing source to **GitHub Actions** in [Pages settings](https://github.com/hitosu/musicvideo-internet/settings/pages). The [deployment workflow](https://github.com/hitosu/musicvideo-internet/actions/workflows/pages.yml) runs on pushes to `main` that change `docs/`, the Pages check or the workflow itself. You can also run it manually from `main`.

The workflow runs `node web/check-pages.cjs` and publishes only `docs/`. Keep asset paths relative so the player loads under `/musicvideo-internet/`. The original FLAC and the offline edition stay local.

## Build the local FLAC edition

Place the original recording at `audio/HITOSU - INTERNET.flac` and run the following from the repository root.

```sh
python web/build.py
```

The script verifies the recording's SHA-256 digest, rebuilds `docs/score.js` from the timing data and writes `build/INTERNET.html`. FFmpeg is needed only if the web soundtrack is missing.

Open `build/INTERNET.html` directly in Chrome or Edge. The file embeds the artwork and player and reads the recording from `../audio/HITOSU - INTERNET.flac`. Keep the two directories together. The FLAC and the separate timing viewer at `audio/INTERNET.html` stay local.

## Test playback and export the title

The checks use Chrome, Node.js, Python 3 and Playwright Core. Install dependencies once.

```sh
npm ci
node web/check.cjs
```

The check starts a local server and exercises both cover orientations, camera moves, artwork, dialogue, seeking, reading mode, the last panel and replay. To check a local build, pass its absolute file URL as the first argument.

```sh
node web/check.cjs "file:///C:/dev/musicvideo-internet/build/INTERNET.html"
```

After building locally, run `node web/title.cjs` to export the 3840 × 2160 YouTube title card to `build/INTERNET-title.png`. Append `?title` to the film URL to preview the cover with the original HITOSU logo and the controls hidden. The title card is separate from the film, so playback begins at the first audio sample.

## Editing and synchronization

The soundtrack is the clock. Times include the first 774 ms before the opening attack. Seeking reconstructs the camera, poses, lighting and fungal growth from the playback position.

Beat 0 marks the first attack. The build script takes the quarter-note grid from the timing JSON and snaps each beat to the nearest kick, snare or low impact within 45 ms. The camera moves at a fixed scale during the last half of each three-beat window, about 0.67 seconds, and arrives on the beat. Vocal pickups keep their recorded timing.

### Story and music

| Time | Music | Picture |
| --- | --- | --- |
| 0:00–0:22 | Pulse, sixteenth notes and the first riff | The crows turn. Lights appear in the reflection of a dark street. A drop of water hides the first hint of a mushroom. |
| 0:22–0:36 | Bell lead and “Internet” | A phone on Cedar Street rings after the lines go dead. |
| 0:36–1:46 | Riffs, sustained lead and plucked notes | Mara records the calls. Beneath Main Street, blue filaments connect the severed wires to a glowing seam. A second town comes into view. At half speed one voice splits into four. |
| 1:46–2:01 | Four repetitions of “Internet” | Each listener's panel lights up in turn. Each head turns on “net”. |
| 2:01–2:15 | Melody returns | Mara pushes the fader up. The DSS Radio beacon lights up and an inverted transmitter answers. |
| 2:15–2:30 | Four repetitions of “It's us connecting voice” | The diners turn together. On “voice” their mouths open in unison. A single balloon carries the next “IT’S US!!!”. |
| 2:30–3:12 | Modem, vocal fragments and sync tone | Mara cuts the transmission. The reflection breaks. The two water towers align on the sync tone, then the data burst lights up the streets before we return to Cedar Street. |
| 3:12.765 | Overdriven synth and slides | The first physical breach happens within the same panel. The mycelium spreads to the ink borders, gutters and captions. |
| 3:26–3:55 | Eight vocal repetitions | The story moves from the town square to a family in Tokyo and a view of Earth from orbit. |
| 3:55–4:18 | Drums drop out and the sound fades | Mara looks straight ahead. Her blue-eyed portrait fills the last panel in the reader's book. A mushroom tears through the page. Blue veins spread from the paper across the reader’s hands. The final ring appears in print. |

### Source files

- `audio/HITOSU - INTERNET (Timings).json` contains the beat grid, vocal cues and instrument estimates from the stereo mix. The artist confirmed the words. Note pitches and boundaries are estimates.
- `docs/story.js` defines the 17 camera stops in `scenes`, the inset geometry in `inserts` and the picture changes in `story`. Most poses and lines use beat numbers in `accents`. The four listener reactions use exact times in seconds in `netAt`.
- `docs/film.js` draws the WebGL2 layers and moves the camera across the page in alternating directions. The final book spread samples Mara's earlier portrait from the same texture sheet.
- `docs/lettering.js` draws captions, dialogue and sound effects. The first drawing of each scene supplies a caption. Subsequent drawings inherit it until the next story beat. The only lyric printed in the story is the shared cry in the diner.
- `docs/breach.js` draws the mycelium from beat 432 onward. All mushrooms along the frame fade in over 160 ms at a fixed position and size. Border clusters stay in place during camera moves. The small cluster beside the caption fades out before a move or a text change and returns once the new caption is stationary. Soft masks protect the lettering. The last caption gives way to “THE END?”.
- `docs/art/p*.webp` and `docs/art/s*.webp` contain ImageGen illustrations and transparent sprites. Each sheet has four cells in reading order. Picture IDs start at 1 and sprite IDs at 0. The `v1.webp` and `v2.webp` sheets hold the resting and vowel poses. The four voices enter in sequence at 1:35, 1:38.6, 1:42.1 and 1:45.7. Each pair has a short pause between “ee” and “ah”. The camera moves on the last vowel and lands during the first “Internet”. The HITOSU logo comes from DSS.
