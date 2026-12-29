# The theme song

`public/audio/theme.mp3` plays over the loading screen. It is an original tune,
written for this app note by note in a script. It uses no samples from any
record and no melody from a game.

## What it is

Jazz over a club beat: a swung walking bass, a saxophone hook, horn stabs and
house piano, with a kick on every beat. The shaker is somebody typing, and a
chat ping lands where the producer tag would be.

| | |
| --- | --- |
| Tempo | 120 beats a minute, so one bar is 2 seconds and a picture lasts 6 beats |
| Key | D minor |
| Drop | 2.77 s, when the first picture lands |
| Pictures | change every 3.0 s after the drop, always on a beat |
| Last hit | 21.77 s, with the title; the chord rings until 24.6 s |
| Loudness | -13.3 LUFS, peaks at -1.5 dB |

## How it plays

`src/components/intro/theme.ts` keeps one clock for the pictures and the song.
Tapping to the next picture moves the song to the same spot, and skipping fades
it out. If the file is missing or the device has no sound, the pictures play
without it. The song can be switched off on the loading screen and with the
music button on the main menu; the choice is remembered.

Browsers only allow sound after a tap, so on the web the loading screen shows a
small hint until then. The Android app starts it by itself.

To change the timing of the pictures, change it in both places: `DROP` in
`theme.ts` is the moment of the first picture, and the tune expects a new one
every 3 seconds.

## Instruments

The notes were played by two free soundfonts, both under the MIT licence. Only
the finished recording is in the app, not the soundfonts.

- **MuseScore_General**, by S. Christian Collins and contributors, based on
  FluidR3
- **FluidR3 GM**, copyright 2000-2002 and 2008 Frank Wen
