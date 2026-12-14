# Verified deployment

Verified on 2026-12-14 against **https://sapircz.github.io/chess-training/**.

- [Ruti's Rabbit Chess](https://sapircz.github.io/chess-training/ruti-rabbit-chess.html)
- [Chess Lab](https://sapircz.github.io/chess-training/chess-lab.html)
- [Successful build, tests and deployment](https://github.com/SapirCZ/chess-training/actions/runs/49264187027)
- Deployed runtime commit: `f52c3a5c11ce098ed04d19e8f5927067b9433601`.
- Service-worker cache version: `chess-training-4de3ef578e6b1a30`.

| Verification | Result |
| --- | --- |
| GitHub Actions on Linux | 72 passed, 12 deliberate repeated-corpus cases skipped; deployment successful |
| Actual published HTTPS site in Chromium and WebKit | All 72 executed scenarios verified; one local Chromium process-launch failure passed on targeted retry |
| Complete puzzle corpus at the live URL | All 83 Chess Lab and 14 rabbit puzzles solved through board controls in each engine |
| Published runtime files | 36 HTTP 200 responses; every file matches the tested source bytes |
| Original artwork | All 13 images match their original SHA-256 digests |
| Original adult puzzle data | All 83 puzzle objects unchanged |
| Source puzzle audit | Every supplied move is legal; final mate sequences end in checkmate |

Each engine was tested with seven configurations:

| Viewport | Dimensions |
| --- | --- |
| Desktop | 1440 × 1000 |
| iPhone portrait / landscape | 390 × 844 / 844 × 390 |
| iPad portrait / landscape | 768 × 1024 / 1024 × 768 |
| Android tablet portrait / landscape | 800 × 1280 / 1280 × 800 |

The executed checks cover board and piece rendering, real taps/clicks, desktop dragging, legal-destination display, hints, automatic replies, all puzzle solutions, navigation, filters, board flipping, solution review, rabbit celebrations, local progress after refresh, malformed stored data, rotation without losing selection, manifests/icons, and offline direct links and refreshes for both games. No application JavaScript exceptions were observed in these checks.

The 12 intentional skips avoid repeating the entire corpus at every mobile size; the complete corpus runs once per engine, while all mobile configurations run the interaction and offline scenarios.

The first live run completed 71 scenarios successfully; a local Chromium headless process received SIGSEGV before the desktop rotation test could create its browser context. That single scenario passed on a fresh-browser retry using the same deployed files. The GitHub Linux run passed all 72 cases without this interruption. The raw local diagnostic and both reports are retained privately.

WebKit offline verification disconnects a temporary forwarding proxy after the service worker has installed, so the actual public origin becomes unreachable to that test browser. This avoids [Playwright's WebKit offline-emulation issue](https://github.com/microsoft/playwright/issues/42775). Both games continued to render, solve puzzles, navigate and preserve completed progress after an offline refresh.

Physical iPhones/iPads/Android tablets and the operating system's home-screen installation UI were not directly tested. Browser emulation does not certify older Safari releases. Progress remains local to the browser or installed app, without synchronization; see [README](README.md) for installation, maintenance, offline behavior, the corrected rabbit mate solution and storage limitations.
