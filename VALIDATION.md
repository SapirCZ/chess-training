# Verified progressive mate course

Verified on 2026-12-14 at **https://sapircz.github.io/chess-training/**.

- [Adult mate course](https://sapircz.github.io/chess-training/chess-lab.html)
- [Ruti's Rabbit Chess](https://sapircz.github.io/chess-training/ruti-rabbit-chess.html)
- [Successful build, tests and deployment](https://github.com/SapirCZ/chess-training/actions/runs/49318086663)
- Runtime commit: `2d43ea8db972fee76f0997c12d71f5f9df6b786a`.
- Service-worker cache: `chess-training-842afcf1cf1f1043`.

| Check | Result |
| --- | --- |
| GitHub Actions browser matrix | 142 passed, 12 deliberate repeated-corpus cases skipped; deployment successful |
| Chess teaching logic | 16 tests passed |
| Published site | 24 targeted cases passed in Chromium desktop and WebKit desktop, iPhone portrait and iPad landscape emulation |
| Active curriculum | 15 mate-in-one → 25 mate-in-two → 15 mate-in-three puzzles; visible numbering 1–55 |
| Complete active puzzle corpus | All 55 mate puzzles and 214 rabbit puzzles solved through board controls in each engine in CI |
| Forced-mate proof | All 55 mate puzzles verified against every legal defender reply within the required depth after each authored learner move |
| Deployed artifact | All 41 runtime files returned HTTP 200 and matched the tested artifact byte-for-byte |
| Retained original input | All 83 original adult puzzle objects and all 13 original rabbit graphics unchanged |

The rabbit app now contains the 14 existing lessons and 200 new distinct boards: 120 basic piece lessons, 60 simple captures and 20 queen-and-king mates in one. The audit checks every supplied and accepted alternate move, all final mates, all 214 unique starting boards, and the original image hashes. The course groups lessons by level and preserves stable IDs for existing saved completions.

White and black rabbit pieces now have contrasting medallions and outlines, preserving all original PNG bytes. Mobile screenshots were visually inspected, including the white rook on purple and cream squares. Success leaves the actual final board and a Hebrew explanation in normal document flow, directly before lesson settings. It survives refresh and a switch to the full game; only explicit navigation advances to another puzzle.

The new easy complete game was exercised through real board controls: legal and illegal moves, automatic replies, move help, undo during a pending reply, restart, mode switching, saved-game replay, castling, en passant, underpromotion and checkmate. Unit tests also cover stalemate, insufficient pieces, repetition and move-count draws, invalid saved moves, and a complete legal game between two copies of the gentle opponent. The computer searches one move ahead with varied choices; it has no rated strength. There is no remote AI/chat service.

The extra local four-configuration matrix initially had 39 passes and three WebKit timing failures (two overall offline-test timeouts and one action-stability timeout). An isolated desktop offline retry passed. A duplicate local WebKit corpus run was intentionally stopped after the complete independent CI corpus passed in both engines, so testing could proceed against the deployed site. Those local failure/interruption reports, traces and screenshots are retained privately; they are not reported as successful local cases. Final live verification uses one worker and a 120-second overall test budget while keeping the normal action and assertion checks.

An installation-upgrade test passed in Chromium and iPhone WebKit emulation: an already-open 14-puzzle page kept its selected rook while the new worker activated, remained solvable, and retained its completed record after refreshing into the 214-puzzle version. The worker does not force a page reload.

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
