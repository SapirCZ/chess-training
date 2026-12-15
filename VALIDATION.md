# Three.js rabbit sculptures · 15 December 2026

[Open the board](https://sapircz.github.io/chess-training/ruti-rabbit-chess.html) · [GitHub Pages workflow](https://github.com/SapirCZ/chess-training/actions/runs/49545823160)

The camera starts at roughly 44° above the board, with an optional 60° view. The six roles on each team use complete Three.js meshes. The existing ChatGPT artwork supplied design references, selection portraits and the fallback board. The close-up viewer rebuilds the same models with finer curves and supports rotation, role selection and both teams.

- Runtime revision `b1a422e441c18774025f3d8060382c7c53da2b67`
- Offline cache `chess-training-546496a23dd60af4`
- Previous revision `393f554`

## Verification

- All 19 unit tests passed, including checks for mesh depth, all six surface directions, compact footprints, contact with the board, distinct shapes and higher-detail geometry. The puzzle audit replayed all 432 rabbit lessons and 83 original adult records and verified the 13 original PNGs.
- The first workflow expected a square canvas at every camera angle. The revised layout tests at `ce68edba03bf365fc939a59e39e2be7666c31043` check the tilted and high camera ratios, preserve the original square check for flat boards and check that projected targets stay inside the board. Both rotation and touch passed locally in Chromium landscape and WebKit portrait.
- Four local tests passed in Chromium desktop and iPhone WebKit. The checks selected a rook, rotated the close-up, changed team and role, restored the original selection, switched cameras and solved the puzzle. Other checks exercised the full board, hopping pieces, computer replies and saved progress.
- In a local update simulation from the previous release, both engines preserved the selected rook, allowed the puzzle to finish and restored the completed position and score after loading the new board.
- GitHub Actions passed 228 browser tests in 14 configurations. The 24 intentional skips avoid repeating two desktop sweeps in mobile configurations. The desktop suites cover the controls of all 432 rabbit lessons and 55 active adult lessons, plus projected taps for all 1,270 rabbit moves.
- On the live HTTPS site, Chromium desktop and iPhone WebKit passed the 3D and camera tests. All 61 public files matched the local build. WebKit screenshots include both viewing angles, the 32-piece starting position, a puzzle and the six white sculptures in the close-up viewer.

Mobile checks use browser emulation. Physical devices were not tested. WebGL 2 is needed for the 3D board and viewer. The illustrated board remains playable without acceleration.

See [README](README.md) for artwork, game and deployment maintenance and [the previous validation](https://github.com/SapirCZ/chess-training/blob/393f554/VALIDATION.md) for advanced check lessons.
