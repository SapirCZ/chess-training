# Two-piece check lessons · 15 December 2026

[Play the first unfinished check lesson](https://sapircz.github.io/chess-training/ruti-rabbit-chess.html?practice=check) · [GitHub Pages workflow](https://github.com/SapirCZ/chess-training/actions/runs/49501052185)

The first 214 lessons retain their order and IDs. Lessons 215–232 ask the player to capture a knight and then check with another piece. The black king has exactly one legal reply to the capture. After the check, a blue square shows one legal king escape.

- Runtime revision `a290043b0dbbfa6f1d0d79295ff9b3aed143f11f`
- Offline cache `chess-training-0da4e23f3f3b6508`
- Previous revision `b33e9e421827d8409f4e906da62c560c18ecd1a0`

## Results

- The 18 unit tests passed. The generator checks that no immediate check exists, that the capture is unique and that only one move by a different piece gives check after the forced reply. The test suite verifies the blue escape is legal. The independent audit replayed all 232 rabbit puzzles and 83 original adult records and verified the original images.
- Playwright checked the two hints, automatic reply, check, saved review and direct link in Chromium desktop and iPhone WebKit. A separate WebKit check verified that selecting the first piece again leaves the position playable.
- GitHub Actions passed 200 browser checks across 14 configurations. The 24 skips avoid repeating the desktop playthrough and projected touch sweep on mobile. Desktop tests solve all 232 rabbit lessons and 55 active adult puzzles through the UI.
- Both browser engines passed the new lesson test at the public HTTPS address. All 61 runtime files matched the local build.
- Phone and tablet sizes are emulated. Physical devices were not tested.

See [README](README.md) for the course, installation and build instructions.

[Previous character and offline verification](https://github.com/SapirCZ/chess-training/blob/b33e9e421827d8409f4e906da62c560c18ecd1a0/VALIDATION.md)
