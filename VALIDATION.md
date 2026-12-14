# Verified progressive mate course

Verified on 2026-12-14 at **https://sapircz.github.io/chess-training/**.

- [Adult mate course](https://sapircz.github.io/chess-training/chess-lab.html)
- [Ruti's Rabbit Chess](https://sapircz.github.io/chess-training/ruti-rabbit-chess.html)
- [Successful build, tests and deployment](https://github.com/SapirCZ/chess-training/actions/runs/49282357763)
- Runtime commit: `bc8880d86668172e0bf01883c53c609a9766a91c`.
- Service-worker cache: `chess-training-5b339e2a2955da84`.

| Check | Result |
| --- | --- |
| GitHub Actions browser matrix | 114 passed, 12 deliberate repeated-corpus cases skipped; deployment successful |
| Chess teaching logic | 11 tests passed |
| Published site | 16 targeted cases passed in Chromium desktop and WebKit desktop, iPhone portrait and iPad landscape emulation |
| Active curriculum | 15 mate-in-one → 25 mate-in-two → 15 mate-in-three puzzles; visible numbering 1–55 |
| Complete active puzzle corpus | All 55 mate puzzles and 14 rabbit puzzles solved through board controls in each engine in CI |
| Forced-mate proof | All 55 mate puzzles verified against every legal defender reply within the required depth after each authored learner move |
| Deployed artifact | All 37 runtime files returned HTTP 200 and matched the tested artifact byte-for-byte |
| Retained original input | All 83 original adult puzzle objects and all 13 original rabbit graphics unchanged |

The active adult game excludes the 28 non-mate exercises. Course puzzle 16 maps to original puzzle ID 34; puzzle 41 maps to ID 69. Tests verify progression across both stage boundaries, stopping at the end, random practice within the current stage, restoration after refresh, and migration from an old non-mate position. Original record IDs remain stable. Records for retired exercises remain in local storage/export but do not affect the active course's statistics.

The reported puzzle 13 is checkmate because the white pawn on f6 attacks g7. iPhone rendered the original Unicode pawn as a black emoji, making the correct position look wrong. A text-presentation selector did not reliably prevent this with every tested emoji font. Pawns now use authored inline SVG shapes with explicit white/black fills. The browser regression checks inspect actual rendered SVG pixels and the diagram's f6 → g7 control arrow, rather than relying only on CSS color declarations.

Visual explanations mark the checking piece and king, draw check/control arrows, distinguish attacked squares from squares occupied by the defending side, and let the learner tap an escape square to see the relevant defender. Tests verify tapping the board and coordinate controls, board flipping, hiding/restoring overlays, clearing them on restart, offline operation and preserved progress. The Hebrew interface uses instructions such as “מהלך של הלבן” and explicitly explains that mate-in-two counts two learner moves with an opponent reply between them. No material-gain or variation jargon appears in the active tasks.

The full matrix runs Chromium and WebKit in seven configurations per engine:

| Viewport | Dimensions |
| --- | --- |
| Desktop | 1440 × 1000 |
| iPhone portrait / landscape | 390 × 844 / 844 × 390 |
| iPad portrait / landscape | 768 × 1024 / 1024 × 768 |
| Android tablet portrait / landscape | 800 × 1280 / 1280 × 800 |

Other checks cover real piece taps/clicks, mouse dragging, hints, automatic replies, solution review, celebrations, progress persistence, malformed stored data, rotation, manifests/icons and offline direct links. The 12 skips avoid repeating the full corpus at every mobile size; all mobile configurations execute their interaction, curriculum, visual-explanation and offline cases. No application JavaScript exceptions were observed in the final runs.

WebKit offline tests disconnect a temporary forwarding proxy after installation to avoid [Playwright's offline-emulation issue](https://github.com/microsoft/playwright/issues/42775). JavaScript and CSS use content-hashed URLs so older installations receive the updated code without clearing saved progress. Upgrade checks passed in Chromium and iPhone WebKit emulation. Current and previous raw reports and the user's bug screenshots are retained privately, outside the deployed artifact.

Physical devices and the operating system's home-screen installation UI were not directly tested. Older Safari versions are not certified. Progress is local to the browser or installed app. See [README](README.md) for installation, maintenance, original-data retention and storage limitations.
