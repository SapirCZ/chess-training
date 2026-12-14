# Deployment validation

Validation date: 2026-12-14.

Local Chromium and WebKit validation covers seven viewport configurations per engine: desktop, iPhone portrait/landscape, iPad portrait/landscape, and Android tablet portrait/landscape. All interaction, layout, persistence, recovery and offline scenarios passed. The complete 83-puzzle Chess Lab set and 14-puzzle rabbit set were solved through board controls in both engines. The two desktop interaction cases were rerun successfully after correcting their test setup to restart a solved puzzle before checking legal destinations.

The separate source audit passed: all supplied moves are legal, final mate sequences end in checkmate, all 13 original artwork files match their original SHA-256 digests, and all 83 Chess Lab puzzle objects match the input exactly. One rabbit rook mate solution was corrected as documented in README.

The publication workflow and live URL checks are being verified. This record will be updated with the final deployment and live test results after the site is available.

WebKit offline verification uses a real disconnected forwarding proxy, avoiding Playwright's documented offline-emulation defect. Physical devices and the home-screen installation UI are not automated; see README for the supported browser baseline and local-storage limitations.
