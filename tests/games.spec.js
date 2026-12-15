import {test,expect} from '@playwright/test';
import {puzzles,rabbits} from '../scripts/audit-puzzles.mjs';
import {offlineProxy} from './offline-proxy.js';
const idx=s=>(8-Number(s[1]))*8+'abcdefgh'.indexOf(s[0]);
const activePuzzles=puzzles.filter(p=>p.mate).sort((a,b)=>a.mate-b.mate||a.id-b.id);
async function press(locator,testInfo){if(testInfo.project.use.hasTouch)await locator.tap();else await locator.click()}
async function move(page,uci,game,info){
  if(game==='rabbit'){await expect(page.locator('#feedback')).not.toContainText('תור הארנבונים');await expect(page.locator('.board')).not.toHaveAttribute('data-moving','true')}
  const square=s=>page.locator(game==='rabbit'?`[data-s="${s}"]`:`.square[data-i="${idx(s)}"]`);
  await press(square(uci.slice(0,2)),info);await press(square(uci.slice(2,4)),info);
  if(uci[4]&&game==='lab')await press(page.locator('#promoRow button').nth(['q','r','b','n'].indexOf(uci[4])),info);
}
async function jump(page,game,n,info){await page.locator(game==='rabbit'?'#number':'#jump').fill(String(n));await press(page.locator(game==='rabbit'?'#go':'#jumpForm button'),info)}
async function layout(page){
  const board=page.locator('.board'),box=await board.boundingBox();
  const three=await board.getAttribute('data-renderer')==='webgl';
  const ratio=three?(await board.evaluate(e=>e.classList.contains('high'))?1.05:1.22):1;
  expect(box.width).toBeGreaterThan(150);expect(Math.abs(box.width-box.height*ratio)).toBeLessThan(2);
  if(three)await expect.poll(()=>board.evaluate(el=>{
    const rect=el.getBoundingClientRect();
    return [...el.querySelectorAll('.sq')].filter(tile=>{
      const t=tile.getBoundingClientRect();
      return t.width>=15&&t.height>=10&&t.left>=rect.left&&t.top>=rect.top&&t.right<=rect.right&&t.bottom<=rect.bottom;
    }).length;
  })).toBe(64);
  expect(box.x).toBeGreaterThanOrEqual(-1);expect(box.x+box.width).toBeLessThanOrEqual(page.viewportSize().width+1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  expect(await page.locator('html').getAttribute('dir')).toBe('rtl');
}
test.beforeEach(async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));page.__errors=errors;
});
test.afterEach(async({page})=>{expect(page.__errors).toEqual([])});

test('rabbit: touch moves, hints, celebration, navigation and saved completion',async({page},info)=>{
  await page.goto('ruti-rabbit-chess.html');await expect(page.locator('.sq')).toHaveCount(64);await layout(page);
  await expect.poll(()=>page.locator('.sq img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0))).toBe(true);
  await press(page.locator('#hint'),info);await press(page.locator('#hint'),info);await expect(page.locator('.sq.hint')).toHaveCount(1);
  await press(page.locator('#hint'),info);await expect(page.locator('.sq.hint')).toHaveCount(2);
  await move(page,'d2d5','rabbit',info);await expect(page.locator('#party')).toBeVisible();await expect(page.locator('#score')).toContainText('1');
  expect(await page.locator('.bunnies img').first().evaluate(e=>getComputedStyle(e).animationName)).toBe('hop');
  await expect(page.locator('#explanation')).toContainText('הצריח התקדם בקו ישר');
  await expect(page.locator('#party')).toHaveCSS('position','static');await expect(page.locator('[data-s="d5"] img')).toHaveAttribute('alt','wr');
  await page.reload();await expect(page.locator('#score')).toContainText('1');await expect(page.locator('#party')).toBeVisible();await expect(page.locator('[data-s="d5"] img')).toHaveAttribute('alt','wr');await expect(page.locator('#number')).toHaveValue('1');
  expect(JSON.parse(await page.evaluate(()=>localStorage.getItem('rabbitChess'))).done).toContain(0);
  await press(page.locator('#next'),info);await expect(page.locator('#number')).toHaveValue('2');await press(page.locator('#prev'),info);await expect(page.locator('#number')).toHaveValue('1');
  await page.locator('#level').selectOption('5');await expect(page.locator('#number')).toHaveValue('214');
  await jump(page,'rabbit',214,info);await move(page,'a2a7','rabbit',info);await expect(page.locator('[data-s="g8"] img')).toBeVisible();await move(page,'b1b8','rabbit',info);await expect(page.locator('#party')).toBeVisible();
});

test('lab: solve, refresh progress, hints, flip, filters and solution review',async({page},info)=>{
  await page.goto('chess-lab.html');await expect(page.locator('.square')).toHaveCount(64);await expect(page.locator('.piece')).toHaveCount(8);await layout(page);
  await move(page,'f5h5','lab',info);await expect(page.locator('#message')).toContainText('פתרון נכון');await expect(page.locator('#solvedCount')).toHaveText('1');
  await page.reload();await expect(page.locator('#solvedCount')).toHaveText('1');
  const data=JSON.parse(await page.evaluate(()=>localStorage.getItem('chesslab-v1')));expect(data.records['1'].solved).toBe(true);
  if(!info.project.use.hasTouch){await page.locator('.square[data-i="29"]').dragTo(page.locator('.square[data-i="31"]'));await expect(page.locator('#message')).toContainText('פתרון נכון');await press(page.locator('#restart'),info)}
  await page.locator('#showMoves').check();await press(page.locator('.square[data-i="29"]'),info);await expect(page.locator('.dest').first()).toBeVisible();
  const before=await page.locator('.square').first().getAttribute('data-i');await press(page.locator('#flip'),info);expect(await page.locator('.square').first().getAttribute('data-i')).not.toBe(before);
  await jump(page,'lab',2,info);await press(page.locator('#hint'),info);await expect(page.locator('.square.hint')).toHaveCount(1);await expect(page.locator('#message')).toContainText('רמז');
  await press(page.locator('#reveal'),info);await expect(page.locator('#review')).toBeVisible();await press(page.locator('#revNext'),info);await expect(page.locator('#boardStatus')).toContainText('ניתוח');
  await page.locator('#levelFilter').selectOption('3');await expect(page.locator('#levelLabel')).toContainText('שלב 3');
  await expect(page.locator('#task')).toContainText('בשלושה');
  await press(page.locator('.nextBtn:visible'),info);await expect(page.locator('.square')).toHaveCount(64);
});

test('rotate in place without losing board selection or progress',async({page},info)=>{
  for(const game of ['rabbit','lab']){
    await page.goto(game==='rabbit'?'ruti-rabbit-chess.html':'chess-lab.html');
    const square=page.locator(game==='rabbit'?'[data-s="d2"]':'.square[data-i="29"]');await press(square,info);
    const old=page.viewportSize();await page.setViewportSize({width:old.height,height:old.width});await layout(page);
    await expect(page.locator(game==='rabbit'?'.sq.selected':'.square.selected')).toHaveCount(1);
    await page.setViewportSize(old);
  }
});

test('invalid saved JSON and unexpected stored types cannot blank either board',async({page})=>{
  await page.goto('./');
  for(const [rabbit,lab] of [[null,{records:{1:null},current:0.5}],[{done:7,idx:0.5},{records:[],current:-5}],[{done:[null,0,999],idx:'bad'},{records:{1:'bad'},streak:'bad'}]]){
    await page.evaluate(({rabbit,lab})=>{localStorage.setItem('rabbitChess',JSON.stringify(rabbit));localStorage.setItem('chesslab-v1',JSON.stringify(lab))},{rabbit,lab});
    await page.goto('ruti-rabbit-chess.html');await expect(page.locator('.sq')).toHaveCount(64);await expect(page.locator('.sq img')).toHaveCount(4);
    await page.goto('chess-lab.html');await expect(page.locator('.piece')).toHaveCount(8);
  }
});

test('PWA manifests, icons, offline direct navigation and saved moves',async({browser,contextOptions},info)=>{
  test.setTimeout(120000);
  const proxy=info.project.use.browserName==='webkit'?await offlineProxy():null;
  const context=await browser.newContext({...contextOptions,...(proxy?{proxy:{server:proxy.server}}:{})});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
  await page.goto('./');await expect(page.locator('a.game')).toHaveCount(2);
  const can3D=await page.evaluate(()=>{const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2');if(gl)gl.getExtension('WEBGL_lose_context')?.loseContext();return !!gl});
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}))});
  const report=await page.evaluate(async()=>{const result=[];for(const name of ['club','rabbit','lab']){const m=await(await fetch(name+'.webmanifest')).json();const icons=[];for(const icon of m.icons)icons.push((await fetch(icon.src)).status);result.push({display:m.display,start:m.start_url,dir:m.dir,icons})}return result});
  for(const m of report){expect(m.display).toBe('standalone');expect(m.dir).toBe('rtl');expect(m.icons).toEqual([200,200])}
  if(proxy)proxy.block();else await context.setOffline(true);
  await page.goto('ruti-rabbit-chess.html?offline-test');await expect(page.locator('.sq')).toHaveCount(64);await expect(page.locator('.board')).toHaveAttribute('data-renderer',can3D?'webgl':'flat');await move(page,'d2d5','rabbit',info);await expect(page.locator('#party')).toBeVisible();await page.reload();await expect(page.locator('#score')).toContainText('1');
  await press(page.locator('#gameTab'),info);await expect(page.locator('.sq img')).toHaveCount(32);await move(page,'e2e4','rabbit',info);await expect(page.locator('#gameStatus')).toContainText('מהלך שלך');await page.reload();await expect(page.locator('[data-s="e4"] img')).toHaveAttribute('alt','wp');
  await page.goto('chess-lab.html?offline-test');await expect(page.locator('.piece')).toHaveCount(8);await move(page,'f5h5','lab',info);await expect(page.locator('#solvedCount')).toHaveText('1');await expect(page.locator('#positionExplanation')).toHaveAttribute('data-status','checkmate');await expect(page.locator('.mate-overlay')).toHaveCount(1);await page.reload();await expect(page.locator('#solvedCount')).toHaveText('1');
  await page.goto('./');await expect(page.locator('a.game')).toHaveCount(2);
  if(proxy)expect(proxy.blockedRequests).toBeGreaterThan(0);
  expect(errors).toEqual([]);
  }finally{await context.close();if(proxy)await proxy.close()}
});

test('puzzle 13 renders a white pawn and visually explains why g7 is unsafe',async({page},info)=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('chess-lab.html');
  await expect(page.locator('#taskDetail')).toContainText('מהלך של הלבן');
  await jump(page,'lab',13,info);
  const white=page.locator('.square[data-i="21"] .piece');
  const black=page.locator('.square[data-i="13"] .piece');
  await expect(white).toHaveClass(/\bw\b/);await expect(white.locator('svg')).toHaveAttribute('data-side','w');await expect(white.locator('svg g')).toHaveAttribute('fill','#fffaf0');
  await expect(black).toHaveClass(/\bb\b/);
  const pixels=await white.evaluate(async e=>{
    const canvas=document.createElement('canvas');canvas.width=96;canvas.height=96;
    e.style.fontFamily='"Apple Color Emoji","Noto Color Emoji",serif';const image=new Image();image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(e.querySelector('svg')));await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject});const c=canvas.getContext('2d');c.drawImage(image,0,0,96,96);
    const a=c.getImageData(0,0,96,96).data;let white=0,dark=0;
    for(let i=0;i<a.length;i+=4)if(a[i+3]>128){if(a[i]>230&&a[i+1]>230&&a[i+2]>215)white++;if(a[i]<100&&a[i+1]<100&&a[i+2]<100)dark++}
    return {white,dark};
  });
  expect(pixels.white).toBeGreaterThan(50);expect(pixels.white).toBeGreaterThan(pixels.dark);
  await move(page,'b1b8','lab',info);
  await expect(page.locator('#turn')).toHaveText('מהלך של השחור');
  const svg=page.locator('.mate-overlay');await expect(svg).toHaveCount(1);
  await expect(svg.locator('line[data-kind="check"][data-from="b8"][data-to="g8"]')).toHaveCount(1);
  const guard=svg.locator('line[data-kind="guard"][data-from="f6"][data-to="g7"]');await expect(guard).toHaveCount(1);
  await press(page.locator('.square[data-i="14"]'),info);await expect(page.locator('#visualReason')).toContainText('החייל הלבן ב־f6');
  await press(page.locator('#mateVisual button[data-escape-square="f7"]'),info);await expect(page.locator('#visualReason')).toContainText('מאותו הצבע');
  await press(page.locator('#mateVisual button[data-escape-square="g7"]'),info);
  expect(Number(await guard.getAttribute('x1'))).toBeLessThan(Number(await guard.getAttribute('x2')));
  await press(page.locator('#flip'),info);
  expect(Number(await guard.getAttribute('x1'))).toBeGreaterThan(Number(await guard.getAttribute('x2')));
  await press(page.locator('#flip'),info);
  if(process.env.SAVE_PAWN_PREVIEW&&info.project.name==='webkit-iphone-portrait')await page.locator('.board-area').screenshot({path:'generated/pawn-fix/preview.png'});
  await press(page.locator('#visualToggle'),info);await expect(page.locator('.mate-overlay')).toHaveCount(0);
  await press(page.locator('#visualToggle'),info);await expect(page.locator('.mate-overlay')).toHaveCount(1);
  await layout(page);await press(page.locator('#restart'),info);await expect(page.locator('.mate-overlay')).toHaveCount(0);
  await page.reload();await expect(page.locator('#solvedCount')).toHaveText('1');await expect(white.locator('svg')).toHaveAttribute('data-side','w');await expect(white.locator('svg g')).toHaveAttribute('fill','#fffaf0');
});

test('all 55 mate puzzles and all 432 rabbit puzzles solve through board controls',async({page},info)=>{
  test.skip(!info.project.name.endsWith('-desktop'),'Full puzzle corpus is exercised once per browser engine.');test.setTimeout(600000);await page.emulateMedia({reducedMotion:'reduce'});
  // Exhaustive rule/navigation coverage uses the supported illustrated renderer.
  // Dedicated 3D cases separately audit every projected target and actual hopping.
  await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return /webgl/i.test(type)?null:original.call(this,type,...args)}});
  await page.goto('chess-lab.html');
  for(let i=0;i<activePuzzles.length;i++){const p=activePuzzles[i];await jump(page,'lab',i+1,info);const line=p.lines[0];for(let n=0;n<line.length;n+=2){await expect(page.locator('#boardStatus')).not.toHaveText('מהלך היריב…');await move(page,line[n],'lab',info)}await expect(page.locator('#message')).toContainText('פתרון נכון');await expect(page.locator('#positionExplanation')).toHaveAttribute('data-status','checkmate')}
  await expect(page.locator('#solvedCount')).toHaveText('55');await page.reload();await expect(page.locator('#solvedCount')).toHaveText('55');
  await page.goto('ruti-rabbit-chess.html');
  for(let i=0;i<232;i++){await jump(page,'rabbit',i+1,info);const p=rabbits[i];for(let n=0;n<p.moves.length;n+=2){if(n)await expect(page.locator('#feedback')).not.toContainText('תור הארנבונים');await move(page,p.moves[n],'rabbit',info)}await expect(page.locator('#party')).toBeVisible()}
  // Exercise all extended sequences through the actual DOM buttons without
  // thousands of separate browser protocol calls. Touch cases run below.
  await page.evaluate(async()=>{
    const el=id=>document.getElementById(id);
    for(const [i,p] of window.RabbitPuzzles.entries()){
      if(!p.pattern)continue;
      el('number').value=i+1;el('go').click();
      for(let n=0;n<p.moves.length;n+=2){
        const u=p.moves[n];
        for(const sq of [u.slice(0,2),u.slice(2)])document.querySelector('[data-s='+sq+']').click();
        for(let tries=0;tries<100&&el('feedback').textContent.includes('תור הארנבונים');tries++)await new Promise(r=>setTimeout(r,5));
        await new Promise(r=>setTimeout(r,0));
      }
      if(el('party').hidden||document.querySelector('.sq.escape')?.dataset.s!==p.escape)throw Error('Failed lesson '+(i+1));
    }
  });
  await expect(page.locator('#score')).toContainText('432');await page.reload();await expect(page.locator('#score')).toContainText('432');
});

test('lab explains mate, escape squares, final position and the difference from check',async({page},info)=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('chess-lab.html');await expect(page.locator('script[src*="/lab."]')).toHaveAttribute('src',/assets\/lab\.[a-f0-9]{12}\.js$/);await expect(page.locator('#positionExplanation')).toBeHidden();
  await press(page.locator('#mateGuide summary'),info);await expect(page.locator('#mateGuide')).toContainText('זה פט');
  await press(page.locator('#mateGuide summary'),info);
  await move(page,'f5h5','lab',info);
  const explanation=page.locator('#positionExplanation');
  await expect(explanation).toHaveAttribute('data-status','checkmate');
  await expect(explanation).toContainText('הצריח הלבן ב־h5');await expect(explanation).toContainText('המלך השחור ב־h1');
  await expect(explanation.locator('tbody tr')).toHaveCount(3);
  await expect(explanation.locator('tbody tr').filter({hasText:'g1'})).toContainText('המלך הלבן ב־f1');
  await expect(explanation).toContainText('לכן זה מט');await layout(page);
  if(process.env.SAVE_TEACHING_PREVIEW&&info.project.name==='webkit-iphone-portrait')await page.locator('.board-area').screenshot({path:'generated/mate-update/preview.png'});
  await press(page.locator('#restart'),info);await expect(explanation).toBeHidden();
  await press(page.locator('#reveal'),info);await expect(explanation).toHaveAttribute('data-status','playing');
  await press(page.locator('#revEnd'),info);await expect(explanation).toHaveAttribute('data-status','checkmate');
  await press(page.locator('#revPrev'),info);await expect(explanation).toHaveAttribute('data-status','playing');
  await jump(page,'lab',16,info);await expect(explanation).toBeHidden();
  await expect(page.locator('#task')).toContainText('בשני מהלכים');
  await press(page.locator('#reveal'),info);await press(page.locator('#revEnd'),info);
  await expect(explanation).toHaveAttribute('data-status','checkmate');await press(page.locator('#revPrev'),info);
  await expect(explanation).not.toHaveAttribute('data-status','checkmate');await layout(page);
});

test('course advances from mate in one to two to three and preserves legacy progress',async({page},info)=>{
  await page.goto('./');
  await page.evaluate(()=>localStorage.setItem('chesslab-v1',JSON.stringify({records:{16:{solved:true,attempts:1,first:'clean'}},current:16,streak:1})));
  await page.goto('chess-lab.html');
  await expect(page.locator('#headCount')).toHaveText('55 חידות · 3 שלבים');
  await expect(page.locator('#jump')).toHaveValue('16');await expect(page.locator('#task')).toHaveText('מט בשני מהלכים');
  await expect(page.locator('#solvedCount')).toHaveText('0');await expect(page.locator('#jump')).toHaveAttribute('max','55');
  await expect(page.locator('#taskDetail')).toContainText('שני מהלכים שלכם');
  await expect(page.locator('#themeFilter')).toHaveCount(0);await expect(page.locator('body')).not.toContainText('זכייה בחומר');
  await jump(page,'lab',15,info);await move(page,'h3a3','lab',info);await expect(page.locator('#message')).toContainText('פתרון נכון');
  await press(page.locator('.nextBtn:visible'),info);await expect(page.locator('#jump')).toHaveValue('16');
  await expect(page.locator('#task')).toHaveText('מט בשני מהלכים');
  await move(page,'b6b7','lab',info);await expect(page.locator('#boardStatus')).not.toHaveText('מהלך היריב…');
  await move(page,'f2f8','lab',info);await expect(page.locator('#message')).toContainText('פתרון נכון');
  await expect(page.locator('#solvedCount')).toHaveText('2');
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('chesslab-v1')));
  expect(saved.records['16'].solved).toBe(true);expect(saved.records['15'].solved).toBe(true);expect(saved.records['34'].solved).toBe(true);
  await page.reload();await expect(page.locator('#jump')).toHaveValue('16');await expect(page.locator('#solvedCount')).toHaveText('2');
  await jump(page,'lab',40,info);await expect(page.locator('#task')).toHaveText('מט בשני מהלכים');
  await press(page.locator('.nextBtn:visible'),info);await expect(page.locator('#jump')).toHaveValue('41');
  await expect(page.locator('#task')).toHaveText('מט בשלושה מהלכים');await expect(page.locator('#levelLabel')).toHaveText('שלב 3 מתוך 3');
  await jump(page,'lab',55,info);await expect(page.locator('.nextBtn:visible')).toBeDisabled();
  await page.locator('#levelFilter').selectOption('1');await expect(page.locator('#task')).toHaveText('מט במהלך אחד');await expect(page.locator('.prevBtn:visible')).toBeDisabled();
  await press(page.locator('#random'),info);await expect(page.locator('#task')).toHaveText('מט במהלך אחד');await layout(page);
});

test('rabbit: two pieces give check and show an escape after reload',async({page},info)=>{
  await page.goto('ruti-rabbit-chess.html');
  await page.locator('#level').selectOption('6');
  await expect(page.locator('#number')).toHaveValue('215');
  await press(page.locator('#hint'),info);await expect(page.locator('#feedback')).toContainText('הרץ');
  await move(page,'b5a6','rabbit',info);
  await expect(page.locator('#task')).toContainText('עכשיו תני שח');
  await press(page.locator('#hint'),info);await expect(page.locator('#feedback')).toContainText('הצריח');
  await move(page,'f8f2','rabbit',info);
  await expect(page.locator('#party')).toBeVisible();
  await page.reload();
  await expect(page.locator('#explanation')).toContainText('זה שח!');
  await expect(page.locator('.sq.escape')).toHaveAttribute('data-s','b3');
  await expect(page.locator('.sq.in-check')).toHaveAttribute('data-s','a2');
  await page.goto('ruti-rabbit-chess.html?practice=check');await expect(page.locator('#number')).toHaveValue('216');
  await page.reload();await expect(page.locator('#number')).toHaveValue('216');
  await expect(page.locator('.sq.escape')).toHaveCount(0);
});

test('rabbit: advanced checks resume, four checks with separate hints and escape',async({page},info)=>{
  test.setTimeout(120000);
  await page.goto('ruti-rabbit-chess.html?practice=chains');
  await expect(page.locator('#number')).toHaveValue('233');
  await page.locator('#level').selectOption('10');
  const p=rabbits[382];
  for(let i=0;i<4;i++){
    await expect(page.locator('#feedback')).toContainText('שח '+(i+1)+' מתוך 4');
    await press(page.locator('#hint'),info);
    await expect(page.locator('#feedback')).toHaveText(p.hints[i]);
    await move(page,p.moves[i*2],'rabbit',info);
    if(i===1){await expect(page.locator('#feedback')).toContainText('שח 3');await page.reload()}
  }
  await expect(page.locator('#party')).toBeVisible();await page.reload();
  await expect(page.locator('.sq.escape')).toHaveAttribute('data-s',p.escape);
  await expect(page.locator('#score')).toContainText('1');
});
