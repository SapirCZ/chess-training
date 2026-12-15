# Advanced check practice · 15 December 2026

[Resume the advanced course](https://sapircz.github.io/chess-training/ruti-rabbit-chess.html?practice=chains) · [GitHub Pages workflow](https://github.com/SapirCZ/chess-training/actions/runs/49505865577)

The existing 232 lessons retain their order, data and IDs. The 200 new positions each have a distinct solution sequence. They introduce two to four consecutive checks with two or three pieces. Each move must leave the black king exactly one legal escape without capturing a piece.

- Runtime revision `1cd90fb1a9df68194a9ae67f87fef45cf2283a31`
- Offline cache `chess-training-a98f5623f97bd139`
- Previous revision `87e0bd1`

## Results

- All 19 unit tests passed. The new tests evaluate each of the 600 white moves, verify uniqueness under the lesson constraints, check every automatic reply and confirm the final escape. The independent audit replayed all 432 rabbit puzzles and 83 original adult records.
- A separate local iPhone WebKit run solved all 200 new positions through the illustrated board. The direct link returned to the start of the section once every lesson was solved.
- GitHub Actions passed 214 browser checks across 14 configurations. The 24 skips avoid repeating the desktop playthrough and projected touch sweep on mobile. Desktop tests solve all 432 rabbit lessons and 55 active adult puzzles. The extended sequence sweep activates board buttons in the DOM. Separate tests cover touch events, 3D animation, progress and refresh.
- Both Chromium desktop and iPhone WebKit passed the four-check lesson with hints and a mid-puzzle reload on the public HTTPS site. All 61 runtime files matched the local build. A fresh WebKit session verified the link advanced from lesson 233 to 234 after completion.
- Mobile devices are emulated. Physical devices were not tested.

See [README](README.md) for levels, generation and installation instructions and [previous checks](https://github.com/SapirCZ/chess-training/blob/87e0bd1/VALIDATION.md) for the introductory two-piece lesson.
