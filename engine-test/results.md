# Engine test results

See `spec.md` for how to run each check.

## Devices

| Device | Browser | System version |
| --- | --- | --- |
| Windows laptop | Chrome | |
| Windows laptop | Edge | |
| iPad | Safari | |
| Pixel | Chrome | |

## Scorecard

| Check | How to test | Goal | Phaser | Godot |
| --- | --- | --- | --- | --- |
| First load | Private window, home wifi, time from opening the link to seeing Start | 5 seconds or less | | |
| Download size | Browser developer tools on the laptop | Smaller is better | 915 KB transferred (JS 407, font 336, images 135, audio 35) | |
| Dragging | Drag 20 tiles on each device | No lag, no stuck or lost tiles | | |
| Tapping | Place 20 tiles by tap or click | Every tap works | | |
| Sound delay | Press the speaker button 20 times | No noticeable delay, no missed or cut-off sounds | | |
| Color fade | Watch it 5 times | Smooth on every device | | |
| Long session | Play again and again for 10 minutes on the iPad | No crash, reload or slowdown | | |
| Interruptions | Switch apps and come back, lock the iPad and unlock it | Game and sound resume | | |
| Claude Code change | Change test, part 1 | Less time, fewer prompts | | |
| Change by hand | Change test, part 2 | Less time, less frustration | | |

## Change test

| Part | Phaser | Godot |
| --- | --- | --- |
| 1. Add "way" with Claude Code: time, prompts | | |
| 2. Change goat movement by hand: time, how it felt | | |

## Decision

