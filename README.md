# מועדון השחמט · Chess Training

Two Hebrew, right-to-left chess trainers, published as a static HTTPS website:

- [Choose a game](https://sapircz.github.io/chess-training/)
- [Ruti's Rabbit Chess · ממלכת הארנבונים](https://sapircz.github.io/chess-training/ruti-rabbit-chess.html) — 432 child-friendly puzzles, the original custom rabbit artwork, and a complete easy game against the computer.
- [Chess Lab](https://sapircz.github.io/chess-training/chess-lab.html) — 55 mate puzzles in three progressive stages; the original 83-puzzle dataset is retained unchanged in the source.

Tap a piece and then its destination. Chess Lab also supports mouse dragging on desktop. No account, backend, analytics, remote fonts, CDN or runtime package downloads are required. Progress stays on the device; it is never uploaded.

## A progressive mate course

The active adult course now follows **mate in one → mate in two → mate in three**: 15, 25 and 15 puzzles, respectively. Its visible numbering is 1–55. Puzzle 16 is the first mate-in-two lesson; puzzle 41 is the first mate-in-three lesson. Instructions explain that the number counts the learner's own moves, with automatic opponent replies between them. Random practice stays in the selected/current stage.

The capture and other non-mate exercises are no longer shown in the active trainer. All 83 original puzzle objects remain unchanged in the source. Existing progress continues to use the original IDs: the new visible puzzle 16 maps to original ID 34, and puzzle 41 to original ID 69. Saved progress on the 55 mate puzzles is preserved. Old records for retired exercises remain available in the exported progress data; they are excluded from the active course's statistics. Resuming an old non-mate exercise advances to the following mate stage.

## למה זה מט? — Hebrew explanations

In Chess Lab, solve a puzzle or press **פתרון**, then select **למה זה מט?** to view the final board and its explanation below the board. The explanation also appears automatically after solving. It names the checking piece and its line of attack, lists every on-board escape square and the piece controlling or occupying it, and explains why captures or blocks fail. Moving backward/forward in the solution updates the explanation for the board currently displayed, distinguishing ordinary check, mate and stalemate. **איך מזהים מט?** gives a short spoiler-free guide before solving.

The explanation is computed from the actual board and legal replies, including alternative accepted mate lines, instead of using the same generic sentence for every puzzle. Captures are simulated before square safety is assessed, so revealed rook/bishop attacks and protected checking pieces are explained correctly. Pinned pieces still protect squares against the opposing king, and en passant defenses are handled. The definitions follow [FIDE Laws of Chess, articles 3.1.3, 5.1.1 and 5.2.1](https://handbook.fide.com/chapter/E012023). The original 83 puzzle objects, IDs and saved progress format are unchanged; only the 55 mate puzzles appear in the active course. Explanations work offline with the installed site.

`npm run test:teaching` checks nineteen rule, geometry, opponent and corpus cases; the publication workflow runs these tests in addition to the browser suite.

## Visual mate demonstration and Hebrew copy

Mate review now draws an SVG overlay on the real board: red arrows identify check, crosses mark attacked escape squares, gold borders mark squares occupied by the defending side, and a turquoise arrow shows which piece controls the selected escape square. Tap a marked square on the board or a coordinate in the explanation to change the demonstration. It follows board flipping and solution review, can be hidden, and does not move pieces or change saved progress. The final-position button brings the board into view.

The adult interface uses natural Hebrew prompts such as **מהלך של הלבן / מהלך של השחור**, plural instructions, and clearer feedback and explanatory text. Original puzzle objects and rabbit artwork remain unchanged.

The reported puzzle 13 is checkmate because its **white pawn on f6 controls g7**. iPhone could render the pawn character as a fixed-color black emoji, contradicting the correct underlying position and explanation. Pawns now use small, authored inline SVG shapes with explicit white/black fills, independent of fonts and emoji presentation. The editable geometry is in `pieceElement` in `assets/lab.js`. Regression checks verify this exact position, the counterexample with a black pawn, and actual light/dark rendered SVG pixels even when a color emoji font is preferred. See [Unicode's presentation-sequence explanation](https://www.unicode.org/emoji/charts/emoji-variants.html).

## Rabbit lessons and a gentle complete game

The rabbit app has **432 puzzles**. [Resume the advanced check series](https://sapircz.github.io/chess-training/ruti-rabbit-chess.html?practice=chains). Lessons 233–282 use two different pieces. Lessons 283–332 return to the first piece for a third check. Lessons 333–382 use three different pieces. Lessons 383–432 add a fourth check with the first piece. Each check allows just one legal king move, without capturing. Progress resumes at the next turn after a refresh. Restart clears the current attempt.

The deterministic search in `node scripts/find-chains.mjs` can recreate the fixed list in `scripts/chains.json`. Run `npm run generate:rabbit` to validate the unique move at each step and rebuild the lessons. Preserve the order to retain progress IDs.

 [Open the first unfinished check lesson](https://sapircz.github.io/chess-training/ruti-rabbit-chess.html?practice=check) or choose **שח בשני כלים** for lessons 215–232. Capture the knight, wait for the forced king move and check with a different piece. The final board shows one legal escape in blue. Each step has its own hints. The starting positions in `scripts/rabbit-checks.json` are validated by the generator.

The first 214 puzzles include the 14 existing lessons and 200 additional distinct boards. The added set contains 120 basic movement/capture lessons (20 for each piece), 60 safe captures (10 for each piece), and 20 simple queen-and-king mate-in-one lessons. The first 214 lessons are grouped by stage: 126 movement, 63 captures/protection, 22 mate-in-one, two double-attack lessons and one mate-in-two. Every solution is legally checked; all accepted alternatives in the new mate lessons are verified. These are intentionally simple teaching positions, rather than fragments of a random full game.

The rabbit game is set in a woodland clearing. Its raised maple board has carved coordinates, daisy corners and sage and cream squares. Each piece depicts a rabbit in a different role. A rook peeks over a castle wall, a knight rides a horse and a bishop wears a tall split mitre. The queen has a wide pointed tiara, the king a velvet crown with a cross, and the smaller pawns sit with their ears upright. Selecting a piece shows a larger portrait beside the instructions and names it in Hebrew. An active puzzle hint takes priority over the name. The WebGL board and the illustrated fallback share these twelve characters. Soft contact shadows follow jumping pieces. The original 13 PNGs remain intact and the original piece images serve as backups if the new illustrations fail to load.

The two transparent source sheets in `design/` were created with ChatGPT image generation. The dedicated rider sheet supplies both knights. These illustrations are the references for the sculpted figures, the selection portraits and the non-WebGL board. Each Three.js model has a complete body, face and costume with vertex colors and surface normals. No bitmap is mapped onto the sculpture. The board shares a lighter mesh per piece type and team, with real-time directional shadows. The close-up viewer rebuilds the chosen model with finer curves. The default camera elevation is about 44 degrees. **מבט מלמעלה** switches to a higher view. **הכלים מקרוב** opens the rotating model viewer. Drag to rotate, use the arrows to visit the six roles and the two-tone button to switch sides. To repack the artwork, use the locked Node dependencies and cwebp 1.6.0, then run `node design/pack-court.cjs` before building. The script exports the twelve WebP portraits in `assets/court/` and the legacy silhouette data in `src/court-outlines.json`. Both are checked in so ordinary builds need no encoder.

Success now leaves the solved board visible with a highlighted destination and a Hebrew explanation in the adjacent panel. There is no fullscreen celebration or automatic advance. The explanation and final board survive refresh and switching to the complete game; **החידה הבאה** advances only when tapped. Restart reopens the same lesson for another attempt.

The editable 3D recipes are `src/rabbit-models.js`, `src/woodland-board.js`, `src/toy-gallery.js` and `src/rabbit-scene.js`. The bundled landscape and guide in `assets/glade/` are original generated illustrations. Rubik Hebrew and Latin variable fonts are served locally from @fontsource-variable/rubik 5.3.1 with the SIL Open Font License in `assets/glade/rubik-license.txt`. Three.js **0.187.0** and esbuild **0.28.2** are pinned in the lockfile. The build bundles the renderer into a content-hashed, same-origin script; no runtime CDN or model downloads are needed. `assets/third-party.txt` preserves the Three.js MIT attribution. The build stamp hashes the authored sources and dependency lockfile; it distinguishes editable inputs from the generated bundle.

Every human and computer move hops to its destination. Captures remain visible until landing, promotion changes the rabbit on landing, and castling moves both the king and rook. Input waits for the hop to finish; undo, navigation and a new game cancel pending hops and computer replies. The 64 accessible square controls are projected onto the perspective board; ray picking also lets a touch on a raised rabbit select that rabbit. Resize/rotation recalculates these positions. The renderer caps pixel density, reuses geometry and renders on demand. The device's reduced-motion preference skips the hops.

The 3D path uses WebGL 2, consistent with the [Three.js renderer requirements](https://threejs.org/docs/pages/WebGLRenderer). If acceleration is unavailable or the graphics context is lost, the illustrated board remains playable, with hopping sprites and no medallions. Current iPhone WebKit and Chromium were checked with real WebGL rendering; this fallback is tested separately. The exhaustive corpus uses the supported illustrated renderer and reduced motion to check all puzzle controls efficiently. A separate 3D audit checks every source/destination against the real meshes once per engine, while dedicated cases verify visible airborne movement (including an intentionally delayed first frame), captures, castling, cancellation, reduced motion and the fallback. The animation starts on the first rendered frame and guards startup frame-time steps until the rabbit is visibly airborne, so a scroll or shader-start delay cannot skip the hop. CI uses a separate standard public GitHub runner for each browser/viewport pair and serializes cases within that runner. It retains DOM/network/source traces plus failure screenshots, avoiding continuous GPU readback during animation; local runs default to two workers. All 14 configurations must pass before deployment.

Select **משחק מול המחשב** to play a full game as White against a deliberately gentle local computer. It evaluates only one move at a time, varies its choices, and has no rated Elo strength. Legal destinations, an optional move suggestion, undo, a new-game button and automatic game saving help beginners learn without a clock. It supports check/mate, stalemate, castling, en passant and all four promotion choices. Threefold repetition and 50-move draws can be claimed; fivefold repetition and 75-move draws are automatic, as are recognised dead positions (bare kings, one bishop/knight, or bishops confined to one square colour). It does not implement a general solver for every possible dead/blocked position. The rules follow the [FIDE Laws of Chess](https://handbook.fide.com/chapter/E012023). There is no chat opponent, remote server or multiplayer connection; the game works offline.

Existing rabbit completion records keep stable IDs 0–13 even though the visible lesson order grows. `rabbitChess` migrates to version 2 with stable IDs and saved completed-review moves. Full games use the separate `rabbitFullGame` key and remember the selected mode in `rabbitMode`. Invalid stored moves reset only the affected full game. A refresh after a human move resumes the pending computer turn. Mode changes, undo and new game cancel pending computer timers so a late reply cannot alter another board. An already-open older page keeps running until the user refreshes; service worker updates do not force a reload.

## iPhone / iPad home screen

1. Open the website in **Safari** using one of the HTTPS links above.
2. Tap **Share → Add to Home Screen → Add** (שיתוף → הוספה למסך הבית).
3. Add the landing page for both games, or open a game's direct link first to add its own icon.

Leave the first online visit open until loading completes. The service worker installs both games, their JavaScript, styles, graphics and icons together; after that, direct links, refreshes and game navigation work offline. Home screen launch is standalone, with portrait and landscape supported. Updates require an internet connection. Reopen or reload after an update has installed.

## Deployment

This public repository is owned by `SapirCZ`. GitHub Pages uses **GitHub Actions** as its publishing source. `.github/workflows/pages.yml` runs the puzzle audit, builds an allowlisted static artifact, tests it with Chromium and WebKit, and deploys only when those checks pass. Pushes to `main` and manual workflow runs publish automatically; Markdown-only or icon-recipe-only changes are excluded because those files are not in the website artifact.

If recreating the deployment:

1. Create a public repository named `chess-training` in the intended account and push `main`.
2. In **Settings → Pages → Build and deployment**, choose **GitHub Actions**. With the GitHub CLI, the equivalent first setup is `gh api --method POST repos/OWNER/chess-training/pages -f build_type=workflow`.
3. Run the **Test and deploy GitHub Pages** workflow and wait for both jobs to succeed.
4. Verify the published URL, including a direct visit and offline reload of each game. The `github-pages` environment exposes the deployment URL.

All runtime paths are relative, including the manifests' scope and start URLs, so the `/chess-training/` repository prefix works correctly. Pages provides HTTPS. Only the files copied to `generated/site` by the build script are in the deployed website; tests, project notes, dependencies and development metadata are excluded from that artifact.

## Develop and test

Use Node.js 22 or newer and Python is not required:

```sh
npm ci
npx playwright install chromium webkit
npm run audit:puzzles
npm run test:teaching
npm run build
npm test
```

The tests start a temporary server at `http://127.0.0.1:4173/chess-training/`. To browse it manually, run `node scripts/serve.mjs` after building. Test the actual deployment with:

```sh
npm run test:live
```

For a fork or custom deployment, set `PLAYWRIGHT_BASE_URL` to its full URL, ending in `/`, and run `npm test`.

The suite checks both browser engines at desktop, iPhone portrait/landscape, iPad portrait/landscape and Android tablet portrait/landscape dimensions. It exercises real board taps/clicks, navigation, hints, solution review, automatic replies, celebrations, refresh persistence, invalid stored data, rotation, manifest/icon loading and offline navigation. For WebKit offline tests, a temporary local forwarding proxy disconnects the network after installation, avoiding [Playwright issue #42775](https://github.com/microsoft/playwright/issues/42775); Chromium uses normal offline emulation. The entire active 55-mate + 432-rabbit puzzle corpus is solved through board controls once per engine on the desktop configuration. Reports are written to `generated/test-results/results.json`; CI retains reports and any failure traces for seven days. See [VALIDATION.md](VALIDATION.md) for deployment verification results.

## Files and maintenance

- `index.html`, `ruti-rabbit-chess.html`, `chess-lab.html`: Hebrew landing page and application markup.
- `assets/rabbit.js`: child-friendly board, persistent lesson review and full-game UI. `assets/rabbit-rules.js` reuses the validated Chess Lab rules engine; `assets/rabbit-opponent.js` provides a gentle local opponent. `assets/lab.js` retains the original adult dataset.
- `assets/rabbit-original.json` retains the 14 existing rabbit lessons, including the previously corrected rook mate. `scripts/generate-rabbit-puzzles.mjs` reproducibly adds 200 distinct positions and emits `assets/rabbit-puzzles.js`. Run `npm run generate:rabbit` after changing the lesson recipe, then audit and rebuild.
- `assets/rabbit/`: the 13 original PNGs, extracted byte-for-byte. `assets/original-artwork.json` records their SHA-256 hashes.
- `assets/mobile.css`: responsive layouts, safe-area padding, touch sizing, and reduced-motion support.
- Three `.webmanifest` files and their icons allow a shared or per-game installation. The editable vector/compositing recipe is `design/generate-icons.cjs`; it reuses the original pawn rabbit. To regenerate the PNGs/manifests, install the optional pinned image tool with `npm install --no-save --package-lock=false sharp@0.35.6`, then run `node design/generate-icons.cjs` and rebuild.
- `assets/pwa.js` registers `sw.js`. `npm run build` regenerates `sw.js` using a hash of every public input and creates the deployment artifact. Scripts and styles are published at content-hashed URLs, so browsers that loaded the previous version fetch the new code without clearing saved progress. The build keeps the preceding local artifact in `generated/site-previous` until validation and scoped cleanup. Old caches belonging to this app are removed when the new worker activates; unrelated caches are untouched.

When changing puzzles, preserve existing IDs and storage keys (`rabbitChess`, `chesslab-v1`) so saved progress remains meaningful. Run the audit and tests, regenerate `sw.js`, commit authored sources, the lockfile and `sw.js`, then push. Do not commit `node_modules`, temporary builds, reports, credentials or private project notes. Review the workflow's deployment result and repeat the live browser tests after publishing. Keep the preceding validated commit to support rollback; revert a change and let the workflow redeploy if needed.

`npm run clean` previews removal of disposable build output and successful-test scratch. Use `node scripts/cleanup.mjs --apply` only after a successful build/test cycle and after preserving reports you need. The script checks its exact allowlist, retained inputs, a matching build stamp, successful test results and active jobs. It never removes source assets, dependencies, Git history or failed-test evidence.

## Compatibility fixes and limits

The original files rendered over HTTP in both Chromium and WebKit. iOS Files/Quick Look and chat attachment previews can show HTML without executing the game; the published Safari HTTPS URL avoids that preview path. This was a likely explanation for the reported blank board, not a confirmed diagnosis on the original phone. Additional fixes prevent malformed saved JSON or unexpected stored types from interrupting initialization, avoid a global `history` name, remove the `replaceAll` / `replaceChildren` startup dependencies, and provide a font-size fallback when CSS container units are unavailable.

Both original puzzle sets and all artwork are retained. One supplied rabbit rook mate-in-one was corrected: `a1a8` allows `h8h7`, so its answer is now `a1h1`, which is checkmate, with a matching Hebrew hint. The original position, lesson and puzzle number remain. The audit verifies every supplied move is legal and every final mate is checkmate. Chess Lab's 83 source puzzle objects are unchanged. The 28 non-mate exercises are retained in source but excluded from the active learning course.

Browser automation tests WebKit and mobile emulation, not physical iPhones/iPads or the iOS home-screen installation UI. Current Safari and Chrome/Android browsers are the intended baseline; older browser releases have not been certified. Progress is local to the browser or installed app, without device synchronization; Safari and an installed home-screen app may have separate storage. Private browsing, clearing site data, browser storage eviction or uninstalling can discard progress/offline data. Chess Lab can export a JSON progress backup; the current interface has no import function. Open once online again if offline files have been evicted.
