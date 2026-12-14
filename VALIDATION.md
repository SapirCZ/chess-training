# Validation — 14 December 2026

Published application: **https://sapircz.github.io/chess-training/**.

- [3D build, test and deployment workflow](https://github.com/SapirCZ/chess-training/actions/runs/49349909302)
- Runtime commit: `6a22d5e02d9befe3985e3532f2def544e8380b01`.
- CI isolation: `ba1bea8aa93f28d4fa13e1a9d4bf71d5b032e1dc`.
- Browser-fixture correction: `f3dc85885d00a18707379b9a752b61cb0416844c`.
- Cache: `chess-training-ad2afbd725e75add`.

| Check | Result |
| --- | --- |
| GitHub Actions matrix | 186 passed; 24 intentional repeated-corpus/projection skips; all 14 browser/viewport jobs and deployment succeeded |
| Rule, geometry and corpus unit tests | 17 passed |
| Final local checks | 12 serialized Chromium/WebKit interaction cases and 10 targeted delayed-frame/projection cases passed |
| Published site | 24 passed on the actual HTTPS site in Chromium desktop and WebKit desktop/iPhone portrait/iPad landscape; all four 3D cases used real WebGL |
| Projected touch targets | All 214 rabbit positions and 216 supplied moves checked; no source/destination occlusion at the selected camera angle |
| Deployed artifact | All 43 runtime URLs returned HTTP 200 and matched the tested build byte for byte |
| Original inputs | Original ZIP retained privately; all 13 rabbit PNG hashes unchanged; all 83 original adult puzzle objects retained |

The rabbit board now has real WebGL geometry: a raised board with the original floral frame, plus sculpted rabbits with bodies, paws, ears, faces and role-specific headgear. The circular display medallions have been removed. Editable model and renderer recipes are in `src/rabbit-models.js` and `src/rabbit-scene.js`. The pinned Three.js renderer is bundled locally during the build, uses a content-hashed URL and is included in the offline cache. Its MIT notice is published in `assets/third-party.txt`; no runtime CDN or remote model service is used.

Real WebGL rendering and actual canvas pixels were checked locally in Chromium and iPhone WebKit emulation. Tests verify projected square controls, raised-piece picking, an airborne path rather than an instant relocation, both human and computer hops, castling's two moving pieces, captures, en passant, promotion, undo during a hop, rotation, and reduced-motion preferences. A camera comparison checked every supplied puzzle source and destination; the final view avoids neighboring-piece occlusion. The complete corpus is exercised through the supported illustrated renderer with reduced motion. A separate mesh/camera audit checks all 214 positions without redundant GPU draws; dedicated cases inspect real pixels and the animations.

Correct puzzle moves and full-game moves are saved before the visual hop completes. Refreshing during a successful hop restores the solved review. Navigation, restart and undo cancel obsolete motion and reply timers. Losing the WebGL context mid-hop finishes the already-committed move and switches to the playable illustrated board; tests verify that the computer turn still completes. A separately forced no-WebGL case verifies the initial fallback, also without medallions.

The animation starts its clock on the first rendered frame and guards startup time steps until an airborne frame is visible. A regression test deliberately delays the first frame by 750 ms while preserving the same airborne-height assertion. This prevents mobile scrolling or shader startup from skipping directly to the landing position.

CI isolates all 14 browser/viewport pairs and serializes cases within each runner, avoiding software-GPU contention. DOM/network/source traces and failure screenshots remain enabled; continuous trace screenshots are disabled. Special-move fixtures leave the preceding game before writing saved state, preventing its pending computer reply from overwriting the fixture. Earlier diagnostic reports and traces remain private.

The installation-upgrade test passed in Chromium and iPhone WebKit: an already-open illustrated page kept its selected rook while the new worker activated, remained solvable, and restored its completed review in the new WebGL scene after refresh. The worker never forces an active page to reload. Existing rabbit lesson IDs, completion records and full-game replay keys remain compatible.

The full CI matrix includes Chromium and WebKit at these sizes:

| Viewport | Dimensions |
| --- | --- |
| Desktop | 1440 × 1000 |
| iPhone portrait / landscape | 390 × 844 / 844 × 390 |
| iPad portrait / landscape | 768 × 1024 / 1024 × 768 |
| Android tablet portrait / landscape | 800 × 1280 / 1280 × 800 |

The desktop corpus cases solve all 55 active adult mate puzzles and all 214 rabbit puzzles through board controls once per engine. Repeated mobile corpus cases are deliberately skipped; every mobile configuration runs its own interaction, animation, progress, rotation and offline cases. The 3D cases record the renderer used: WebGL is required when the browser exposes WebGL 2; graphics-disabled runners exercise the illustrated fallback. WebKit's offline tests disconnect a temporary forwarding proxy to avoid [Playwright issue #42775](https://github.com/microsoft/playwright/issues/42775).

The adult course remains mate in one → two → three (15, 25 and 15 lessons), with original record IDs preserved. Its pawn SVGs and visual mate explanations are unchanged. In the reported adult puzzle 13, the white pawn on f6 controls g7; that position and its diagram remain covered by regression tests.

Physical phones/tablets and the operating system's home-screen installation UI were not directly tested. Current Safari and Chrome are the baseline; older releases are not certified. Full 3D requires WebGL 2; a playable illustrated fallback is supplied when graphics acceleration is unavailable. Progress remains local to the browser or installed app, without synchronization. See [README](README.md) for installation, maintenance, dependency versions, offline behavior and storage limits.

Scoped cleanup removed only task-owned browser downloads, preview staging and superseded unvalidated build copies after validation and open-file guards. The original inputs, editable sources, current artifact, previous validated production artifact/commit and diagnostic evidence remain. Installed project dependencies (about 52 MiB) are retained for maintenance. The measured free-space increase during cleanup was 956,747,776 bytes; OS swap and shared caches were untouched. A final HTTPS check after cleanup returned 200 for the landing page, both games and the byte-matching service worker.
