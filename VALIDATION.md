# Verified deployment and mate explanations

Verified on 2026-12-14 against **https://sapircz.github.io/chess-training/**.

- [Ruti's Rabbit Chess](https://sapircz.github.io/chess-training/ruti-rabbit-chess.html)
- [Chess Lab and Hebrew mate explanations](https://sapircz.github.io/chess-training/chess-lab.html)
- [Successful build, tests and deployment](https://github.com/SapirCZ/chess-training/actions/runs/49270096624)
- Current runtime commit: `e19d0e4921dd4cc863d82ebd922fe10e88b14a0e`.
- Current service-worker cache: `chess-training-ec1c105dd6ff9b7f`.

| Verification | Result |
| --- | --- |
| GitHub Actions on Linux | 86 browser scenarios passed; 12 deliberate repeated-corpus cases skipped; deployment successful |
| Teaching logic | 10 tests passed, including all 55 authored mate endings |
| Published site | 8 targeted explanation and offline scenarios passed in Chromium desktop, WebKit desktop, iPhone portrait and iPad landscape emulation |
| Upgrade from the original deployed version | Chromium and iPhone WebKit preserved completed progress and showed the explanation on the first refresh, and again after the new worker activated |
| Published runtime files | All 37 files returned HTTP 200 and matched the validated deployment artifact byte-for-byte |
| Original data and artwork | All 83 Chess Lab puzzle objects unchanged; all 13 original images match their SHA-256 digests |
| Full puzzle corpus in CI | All 83 Chess Lab puzzles and all 14 rabbit puzzles solved through board controls once in each engine |

The new teaching scenarios verify the checking piece and square, all escape-square explanations, capture/block reasoning, the guide, final-position navigation, explanations updating during backward/forward review, distinction from non-mating positions, absence of horizontal overflow, and offline rendering. The ten logic cases also cover protected queens, king-capture x-rays, legal capture/block defenses, stalemate, double check, pinned defenders and en passant.

The complete browser matrix uses Chromium and WebKit at seven viewport configurations per engine:

| Viewport | Dimensions |
| --- | --- |
| Desktop | 1440 × 1000 |
| iPhone portrait / landscape | 390 × 844 / 844 × 390 |
| iPad portrait / landscape | 768 × 1024 / 1024 × 768 |
| Android tablet portrait / landscape | 800 × 1280 / 1280 × 800 |

The other regression checks cover pieces and board rendering, real taps/clicks, mouse dragging, hints, automatic replies, navigation/filters, board flipping, solution review, celebrations, progress after refresh, invalid stored data, rotation, manifests/icons and offline direct links. The 12 intentional skips avoid repeating the whole corpus at each mobile size; all mobile configurations still run their interaction, explanation and offline scenarios.

The upgrade test reproduced a browser continuing to execute the old same-URL game script despite having an updated worker cache. The build now publishes JavaScript and CSS at content-hashed URLs. The same existing browser sessions then loaded the new explanation code on the first refresh while retaining their solved progress. Canonical editable sources and storage keys are unchanged. A preceding local build is retained until validation and the scoped cleanup step.

WebKit offline tests disconnect a temporary forwarding proxy after installation to avoid [Playwright's documented offline-emulation issue](https://github.com/microsoft/playwright/issues/42775). The public-origin pages continued to render and solve puzzles, display explanations and retain completed progress on refresh. No application JavaScript exceptions were observed in the final tests.

The preceding validated releases remain in Git history, including the [initial live verification](https://github.com/SapirCZ/chess-training/blob/ed6705c/VALIDATION.md). Raw current and previous reports and the upgrade diagnostic are retained privately; they are not part of the website artifact.

Physical devices and the operating system's home-screen installation UI were not directly tested. Device emulation does not certify older Safari releases. Progress is local to the browser or installed app; see [README](README.md) for installation, maintenance, the corrected original rabbit mate solution and storage limitations.
