# Rabbit chess character verification · 15 December 2026

[Open Rabbit Chess](https://sapircz.github.io/chess-training/ruti-rabbit-chess.html) · [GitHub Pages workflow](https://github.com/SapirCZ/chess-training/actions/runs/49498036456)

The twelve new characters share a single set of illustrations across the WebGL board, illustrated board and selection portraits. The chess rules and puzzle data are unchanged. The adult course still has 55 playable mate exercises with the original 83 source records preserved.

- Source revision `40fc148c323c5e44a93bb6de981a2dc08ba9f1d3`
- Offline cache `chess-training-45dd0f23831a3452`
- Previous production revision `13699c205405713876ae8a91ea4f723c03f22b5c`

## Results

| Check | Result |
| --- | --- |
| Rules, model geometry, explanations and corpus | 17 unit tests passed. All 214 rabbit lessons, 83 adult records and 13 original PNGs passed the audit. |
| Local play | Seven passes across Chromium desktop and iPhone WebKit in both orientations. The two duplicate mobile geometry sweeps were skipped. |
| Selecting characters | All 24 checks passed. Each of six roles displayed the right name and portrait on iPhone WebKit and Android tablet Chromium in both orientations. The portrait stayed clear of the move count. Selecting the rook after asking for a puzzle hint preserved the hint. |
| Update while playing | Both Chromium and iPhone WebKit preserved a selected rook in the previous version, completed the puzzle after the new worker activated, then restored the solved position, score and review with the new characters after refresh. |
| Browser matrix | 186 passed across 14 browser/viewport combinations. All 24 skips were duplicates of the two desktop sweeps. GitHub Pages deployment succeeded. |
| Published games | Twelve passes on the live HTTPS site in desktop Chromium, iPhone portrait WebKit and iPad landscape WebKit. All three 3D checks used WebGL. Both games passed puzzle, hint and refresh checks. Hops, computer replies and offline play also passed. |
| Public files | All 61 runtime files returned HTTP 200 and matched the tested build byte for byte, including the service worker, art and fonts. |

The published scene was also inspected in WebKit screenshots of a puzzle, a selected rook and a full 32-piece game at both desktop and phone sizes. Both used WebGL.

## What was checked

The full browser matrix covers Chromium and WebKit at desktop (1440 × 1000), phone (390 × 844), iPad (768 × 1024) and Android tablet (800 × 1280) sizes. Each mobile size runs in both orientations. Every browser/viewport pair runs on its own runner, with tasks executed serially within that runner.

The interaction tests exercise puzzle selection, hints, moves, the explanation after solving, switching modes, a computer reply, resume, undo, promotion, castling, en passant, checkmate, reduced motion, orientation changes and offline navigation. Puzzle 13 in the adult course still shows the white pawn on f6 guarding g7.

The desktop suites solve all 214 rabbit puzzles and all 55 active adult exercises through their board controls. The exhaustive rabbit playthrough uses the illustrated fallback with reduced motion. A separate 3D sweep checks source and destination hit testing against the actual meshes and camera for the 216 supplied rabbit moves. Only the repeated mobile copies of those two exhaustive checks are skipped.

The dedicated 3D tests inspect canvas pixels, decode all twelve character images on a full board, validate the selected rook's name and portrait, and check the scenery and the Hebrew typeface. They verify a visible airborne frame even after a deliberately delayed first paint and check both players' hops. Switching away from a hop cancels stale work. A lost graphics context switches to the playable illustrated board. The special-move test verifies that both pieces move when castling.

The mobile checks use browser emulation. No physical phones, tablets or system home-screen installation screens were exercised. The 3D view needs WebGL 2. Saved progress stays in the current browser or installed app. See [README](README.md) for build, maintenance and installation instructions.
