# Emberglen engine test

Build the same small scene twice, once in Phaser with TypeScript and once in Godot 4.8. Use the results to pick the engine for the game.

This is throwaway code. Do not add features, abstractions or polish that the spec doesn't ask for.

## The scene

A goat blocks a bridge, and beside it is a cart. The picture is gray. The player spells **hay**, and the picture returns to color.

1. **Start screen.** Shows a single large Start button. Browsers block sound until the player taps or clicks, so no audio plays before this.
2. **Prompt.** The gray picture appears with two empty sound boxes below it and three letter tiles below those. The word "hay" is spoken once. A speaker button replays it.
3. **Spell.** The tiles are **h**, **ay** and **s**, in a random order. *ay* is one tile because it makes one sound. The boxes need **h**, then **ay**.
4. **Wrong tile.** The tile slides back to where it started and the word is spoken again. No buzzer, no red X, no score.
5. **Finished.** The picture fades from gray to color over 1.5 seconds and a chime plays. Then the goat hops twice.
6. **Play again.** A button returns to step 2 without reloading the page.

## Requirements

Both versions must meet all of these.

- **Input:** tiles work by dragging and by a single tap or click, which sends the tile to the first empty box. Both work with a mouse and with touch.
- **Missed drops:** a tile dropped outside a box slides back. Nothing gets stuck if the pointer leaves the window mid-drag.
- **Tile size:** at least 110 x 110 pixels in a 1024 x 768 layout.
- **Scaling:** the 1024 x 768 layout scales to fit any screen, centered, with no scrolling or stretching. On a phone in portrait, show a "turn your device" message.
- **Touch behavior:** dragging a tile never scrolls, zooms or selects the page.
- **Gray to color:** use one color image and turn it gray in code. Do not ship a second, gray image. The goat is a separate sprite and must fade with the background.
- **Text:** lowercase tile letters, in a font where *a* looks like handwritten **ɑ** if a free one is available. Include the font file so both versions match.
- **No tracking:** no analytics, accounts, cookies or outside requests.
- **Version label:** show the engine name and version in small text on the start screen.

## Shared files

Make these first. Both versions must use the same files.

| File | Contents |
| --- | --- |
| `background.png` | Bridge, stream and cart in full color, 2048 x 1536. Simple placeholder art is fine. |
| `goat.png` | Goat with a transparent background, about 600 x 600 |
| `hay.mp3` | The spoken word "hay" |
| `chime.mp3` | A soft chime, under 2 seconds |
| `font.ttf` | The tile font, with a license that allows sharing |

If an audio file is missing, generate a short placeholder tone and say so. Joshua will supply the real recording.

## Repo layout

```
engine-test/
  spec.md          this file
  results.md       the scorecard, filled in
  shared/          the files above
  phaser/          Phaser project
  godot/           Godot project
```

Publish to GitHub Pages with a GitHub Actions workflow. Use one simple index page that links to `/phaser/` and `/godot/`.

This repo is public. Never commit API keys, family names, children's recordings or notes about children.

## Engine settings

- **Phaser:** the current stable release, pinned to an exact version. TypeScript in strict mode, built with Vite. No other runtime libraries.
- **Godot:** 4.8 stable, standard build, GDScript only. Compatibility renderer. Web export with thread support turned off.

## Steps for Claude Code

Work on one step per session, and stop after each one so Joshua can check it.

1. Create the repo layout, the shared files and the Pages workflow. Publish the index page.
2. Build the Phaser version. Check it against every requirement, then publish it.
3. Build the Godot version the same way. Do not copy design choices from the Phaser version that this spec doesn't mention.
4. Run the change test below in both versions.

At the end of each step, list any requirement that isn't met. Do not mark one as met without testing it. Say which ones need a real device to check.

**Time limit:** about 3 hours per engine. If a version isn't finished by then, stop and record what was missing. That is a result too.

## Change test

This matters most over time, because the full game needs many stories.

1. **With Claude Code:** add a second word, **way**, that plays after *hay* with the tiles **w**, **ay** and **m**. Record the time and the number of prompts.
2. **By hand:** Joshua changes how the goat moves, without Claude Code. Record the time and how it felt.

## Scorecard

Test on the Windows laptop, iPad and Pixel. Try Chrome and Edge on the laptop, Safari on the iPad and Chrome on the Pixel. Write down each device's system version.

| Check | How to test | Goal | Phaser | Godot |
| --- | --- | --- | --- | --- |
| First load | Private window, home wifi, time from opening the link to seeing Start | 5 seconds or less | | |
| Download size | Browser developer tools on the laptop | Smaller is better | | |
| Dragging | Drag 20 tiles on each device | No lag, no stuck or lost tiles | | |
| Tapping | Place 20 tiles by tap or click | Every tap works | | |
| Sound delay | Press the speaker button 20 times | No noticeable delay, no missed or cut-off sounds | | |
| Color fade | Watch it 5 times | Smooth on every device | | |
| Long session | Play again and again for 10 minutes on the iPad | No crash, reload or slowdown | | |
| Interruptions | Switch apps and come back, lock the iPad and unlock it | Game and sound resume | | |
| Claude Code change | Change test, part 1 | Less time, fewer prompts | | |
| Change by hand | Change test, part 2 | Less time, less frustration | | |

## Choosing

1. **Rule out** an engine that fails dragging, sound delay or the long session on the iPad and can't be fixed within an hour.
2. **If both pass,** pick the one that did better on the change test.
3. **If it's still close,** pick Phaser, because Number Chef already uses TypeScript.

The 5-second goal and the time limits are starting guesses. Change them before testing, not after.
