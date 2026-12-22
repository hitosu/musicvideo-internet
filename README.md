# HITOSU — INTERNET

A WebGL2 motion comic set to the original mix of **INTERNET** by HITOSU. One chapter, 17 scenes, 58 picture cues and a running time of 4:18.

Bell County, October 1986. One phone rings in the studio high above town. DJ Mira Vale puts the caller on air. She recognizes four voices on the line. All four listeners say their phones rang, too.

[Read the illustrated film’s shooting script](storyboard/INTERNET.md) for the panel sequence, dialogue and musical cues. The script contains spoilers.

Radio [DSS] takes its name from HITOSU’s *Deep Space Surveillance*.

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
| Speaker | Open the volume slider and mute or unmute the soundtrack |
| F | Toggle full screen |
| Esc | Close sound controls or return to the cover |

On mobile, **Play Film** requests fullscreen and landscape orientation. If the screen stays upright, the picture and controls rotate together. Browsers that block fullscreen keep their own navigation bars. Tap the fullscreen button to leave this view. Desktop playback starts in the window.

The player requests a screen wake lock during visible playback. As in DSS, Android and supported browsers without a working lock use a silent, locally generated video stream as a backup. Pausing, reading frame by frame or reaching the end releases the lock and stops the backup. Switching away pauses the film. Tap play to resume.

The comic keeps its 16:9 framing. The space outside the picture matches the color of the paper.

Several drawings can share a panel number. The number changes when the camera moves to a new scene. The last panel stays on screen after the music ends.

## GitHub Pages

Set the publishing source to **GitHub Actions** in [Pages settings](https://github.com/hitosu/musicvideo-internet/settings/pages). The [deployment workflow](https://github.com/hitosu/musicvideo-internet/actions/workflows/pages.yml) runs on pushes to `main` that change `docs/`, the Pages check or the workflow itself. You can also run it manually from `main`.

The workflow runs `node web/check-pages.cjs` and publishes only `docs/`. Keep asset paths relative so the player loads under `/musicvideo-internet/`. The original FLAC and the offline edition stay local.

## Build the local FLAC edition

Place the original recording at `audio/HITOSU - INTERNET.flac` and run the following from the repository root.

```sh
python web/build.py
```

The script verifies the recording's SHA-256 digest, rebuilds `docs/score.js` from the timing data and writes `build/INTERNET.html`. FFmpeg measures the left and right levels of the original FLAC throughout the studio sequences, including the hilltop view on page 10. Stereo pairs follow their respective channels. The middle needle on a three-meter desk and the single rack meters show the combined RMS level. The needles follow the recorded music independently of playback volume.

Open `build/INTERNET.html` directly in Chrome or Edge. The file embeds the artwork and player and reads the recording from `../audio/HITOSU - INTERNET.flac`. Keep the two directories together. The FLAC and the separate timing viewer at `audio/INTERNET.html` stay local.

## Test playback and export the title

The checks use Chrome, Node.js, Python 3 and Playwright Core. Install dependencies once.

```sh
npm ci
node web/check.cjs
```

The check starts a local server and exercises both cover orientations, camera moves, artwork, dialogue, seeking, reading mode, the last panel and replay. A touch viewport test checks fullscreen entry, rotation, controls and screen lock cleanup with simulated device permissions. Screenshots go to `build/screenshots/`. To check a local build, pass its absolute file URL as the first argument.

```sh
node web/check.cjs "file:///C:/dev/musicvideo-internet/build/INTERNET.html"
```

After building locally, run `node web/title.cjs` to export the 3840 × 2160 YouTube title card to `build/exports/INTERNET-title.png`. Append `?title` to the film URL to preview the cover with the original HITOSU logo and the controls hidden. The title card is separate from the film, so playback begins at the first audio sample.

## Release assets

Run the commands from the repository root. Generated files go into the ignored `build/` directory. Keep the original FLAC in `audio/`.

### Cover and subtitles

The [Bandcamp artwork](production/bandcamp/INTERNET-cover-art.png) is the original textless illustration. The cover script adds the film's SVG title and HITOSU logo at 3000 × 3000. Use Chrome with Impact installed to match the release lettering.

```sh
node production/bandcamp/bandcamp.cjs
node production/captions/subtitles.cjs
node production/captions/commentary.cjs
python -X utf8 production/captions/audio-description.py
```

These commands create the Bandcamp JPEG, comic lettering, lyrics, story commentary and audio description scripts in `build/exports/`. The English and Russian SRT tracks include the three-second YouTube title. Lyrics are English only. The audio description script also exports plain text for screen readers.

### YouTube

Build the local FLAC edition first. The [upload description](production/youtube/INTERNET-description.txt) and [tags](production/youtube/INTERNET-tags.txt) are editable text files. The original [art production notes](storyboard/ImageGen-prompts.md) record the illustration prompts.

```sh
node web/title.cjs
node production/youtube/thumbnail.cjs
node production/youtube/uhd.cjs --test
node production/youtube/uhd.cjs
node production/youtube/mux-uhd.cjs
```

The Windows render uses Chrome with hardware H.264 encoding. The test samples seven scenes. The full render writes chunks to `build/production/uhd/`. FFmpeg combines them with the original mix at 60 fps and FFprobe checks the 4:21 master in `build/exports/`. Use `node production/youtube/mux-uhd.cjs --verify` to recheck an existing MP4. The optional `node production/youtube/review-uhd.cjs` checks for black frames and creates a contact sheet using CUDA-enabled FFmpeg.

## Editing and synchronization

The soundtrack is the clock. Times include the first 774 ms before the opening attack. Seeking reconstructs the camera, poses, lighting and fungal growth from the playback position.

Beat 0 marks the first attack. The build script takes the quarter-note grid from the timing JSON and snaps each beat to the nearest kick, snare or low impact within 45 ms. The camera moves at a fixed scale during the last half of each three-beat window, about 0.67 seconds, and arrives on the beat. Vocal pickups keep their recorded timing.

### Story and music

| Time | Music | Picture |
| --- | --- | --- |
| 0:00–0:22 | Pulse, sixteenth notes and the first riff | Evening settles over Bell County. The flock crosses once. A blue glint falls from a telephone wire. |
| 0:22–0:36 | Bell lead and “Internet” | A man answers the phone on Cedar Street. Something reaches his ear. He looks up Radio [DSS] in his address book and dials the station. |
| 0:36–1:26 | Lead, bass and short vocal fragments | Mira takes a call. A buried mycelium has reached the telephone cable. Four more phones ring. |
| 1:26–1:46 | Four pairs of vowels | Four calls come through on the same line. Each voice sounds out Mira’s name. |
| 1:46–2:01 | Four repetitions of “Internet” | The four regulars turn on “net”. None of them dialed in. |
| 2:01–2:15 | Melody returns | Lisa stops talking. The radio finishes her question. |
| 2:15–2:30 | First shared refrain | The broadcast wakes the growth beneath the diner. The whole block answers. |
| 2:30–3:12 | Modem, vocal fragments and sync tone | From the ridge Mira watches the valley light up. A strand follows a cable up the rock. In the kitchen, the data burst lifts a glowing mushroom out of the caller’s coffee. |
| 3:12.765 | Overdriven synth and slides | A giant mushroom splits the street. The mycelium spreads to the ink borders, gutters and captions. |
| 3:26–3:55 | Eight vocal repetitions | Lisa joins the chorus. It reaches New York, Tokyo, Paris and orbit. An astronaut turns to face the reader. |
| 3:55–4:18 | Drums drop out | Mira invites the reader to join. The reader turns the page. A mushroom fades into view with a thread reaching the reader’s thumb. |

### Source files

- `audio/HITOSU - INTERNET (Timings).json` contains the beat grid, vocal cues and instrument estimates from the stereo mix. The artist confirmed the words. Note pitches and boundaries are estimates.
- `docs/story.js` defines the 17 camera stops in `scenes`, the inset geometry in `inserts` and the picture changes in `story`. Most poses and lines use beat numbers in `accents`. The four listener reactions use exact times in seconds in `netAt`.
- `docs/film.js` draws the WebGL2 layers and moves the camera across the page in alternating directions. The orbital turn uses four suit poses. The final pose has glowing eyes painted directly into the artwork. The final page uses four registered drawings of the reader’s desk.
- `docs/lettering.js` draws captions, dialogue and sound effects. The first drawing of each scene supplies a caption. Subsequent drawings inherit it until the next story beat. The only lyric printed in the story is the shared cry in the diner.
- `docs/breach.js` draws the mycelium from beat 432 onward. Panels slide beneath a single screen-wide frame of strands and mushrooms. Fixed soft masks keep the lettering readable. The small ornaments beside the captions occupy a separate layer and fade away during swipes. Mushrooms fade in over 160 ms at their final size. On the final spread, the mushroom fades in over two beats and the rotary phone follows immediately over the next two beats, before the last ring. Its cord meets the mushroom across the fold. The sound lettering gives way to “THE END?” on the open spread.
- `docs/art/p*.webp` and `docs/art/s*.webp` contain ImageGen illustrations and transparent sprites. Each sheet has four cells in reading order. Picture IDs start at 1 and sprite IDs at 0. Keep the JSON array in `atlasKeys` in sync with the sheets used by the film. Retired sheet numbers stay vacant. The `v1.webp` and `v2.webp` sheets hold the resting and vowel poses. The four voices enter in sequence at 1:35, 1:38.6, 1:42.1 and 1:45.7. Each voice sounds out Mira's name. Its balloon holds “MI...” through the pause after “ee” and switches to “...RA!” on “ah”. The camera moves on the last vowel and lands during the first “Internet”. The HITOSU logo comes from DSS.
