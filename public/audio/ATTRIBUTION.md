# Recorded bottle-pouring sound

Game assets: `real-bottle-water-v5-1.wav`, `real-bottle-water-v5-2.wav`,
`real-bottle-water-v5-3.wav`.

- Recording: **Pouring From Bottle 2**
- Author: **AardsReal**
- Source: https://freesound.org/people/AardsReal/sounds/845134/
- License: **CC0 1.0**, https://creativecommons.org/publicdomain/zero/1.0/
- Downloaded source: public HQ MP3 preview,
  https://cdn.freesound.org/previews/845/845134_13307919-hq.mp3
- Changes: three 1.2-second excerpts, stereo-to-mono conversion, common gain,
  12 ms fade-in and 80 ms fade-out. No synthesized sounds added.

Original download and checksum: `work/audio-source/source.json`.
Preparation script: `work/prepare-recorded-water.py`.

Older audio assets are historical experiments and are not loaded by the game.

## Original interface cues

`ui-tab-v1.wav`, `ui-start-v1.wav`, `ui-purchase-v1.wav`, and
`ui-unlock-v1.wav` are original procedural sound designs created for Tapopolis.
They contain no third-party recordings. Deterministic source:
`work/create-ui-sounds.py`. Mechanical cues use damped, filtered noise;
ceramic and milestone cues use fixed-frequency, softly struck partials.
They are separate from the unmodified recorded water excerpts above.

## Background music

- Track: **Chills**
- Author: **Holizna**
- Source: https://opengameart.org/content/chills
- Published license: **CC0 1.0**,
  https://creativecommons.org/publicdomain/zero/1.0/
- Game file: `holizna-chills.mp3`, original MP3 without modification.
- Provenance, source file URL and SHA-256: `holizna-chills-source.json`.
- Playback uses adjustable gain and fades; music is bundled locally and makes
  no external streaming requests in the released game.
