import {defineConfig,devices} from '@playwright/test';
const live=process.env.PLAYWRIGHT_BASE_URL;
const viewports=[
  ['desktop',{viewport:{width:1440,height:1000}}],
  ['iphone-portrait',{...devices['iPhone 13'],viewport:{width:390,height:844}}],
  ['iphone-landscape',{...devices['iPhone 13 landscape'],viewport:{width:844,height:390}}],
  ['ipad-portrait',{...devices['iPad Mini'],viewport:{width:768,height:1024}}],
  ['ipad-landscape',{...devices['iPad Mini landscape'],viewport:{width:1024,height:768}}],
  ['android-portrait',{viewport:{width:800,height:1280},isMobile:true,hasTouch:true,deviceScaleFactor:2}],
  ['android-landscape',{viewport:{width:1280,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:2}]
];
export default defineConfig({
  globalSetup:'./scripts/test-setup.mjs',
  testDir:'tests',fullyParallel:true,workers:process.env.CI?1:2,timeout:60000,expect:{timeout:10000},
  reporter:[['list'],['json',{outputFile:process.env.PLAYWRIGHT_REPORT_PATH||'generated/test-results/results.json'}]],
  outputDir:'generated/test-results/artifacts',
  // Software WebGL on the shared runner competes with per-frame trace screenshots.
  // Keep DOM/network/source traces and failure screenshots; serialize GPU contexts.
  use:{baseURL:live||'http://127.0.0.1:4173/chess-training/',trace:process.env.CI?{mode:'retain-on-failure',screenshots:false,snapshots:true,sources:true}:'retain-on-failure',screenshot:'only-on-failure',actionTimeout:12000},
  projects:['chromium','webkit'].flatMap(browserName=>viewports.map(([name,use])=>({name:browserName+'-'+name,use:{...use,browserName}}))),
  webServer:live?undefined:{command:'node scripts/serve.mjs',url:'http://127.0.0.1:4173/chess-training/',reuseExistingServer:!process.env.CI}
});
