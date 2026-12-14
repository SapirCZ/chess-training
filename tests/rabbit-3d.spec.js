import {test,expect} from '@playwright/test';
const sq=(page,s)=>page.locator(`[data-s="${s}"]`);
async function press(el,info){if(info.project.use.hasTouch)await el.tap();else await el.click()}
test.beforeEach(async({page})=>{const errors=[];page.on('pageerror',e=>errors.push(e.message));page.__errors=errors});
test.afterEach(async({page})=>expect(page.__errors).toEqual([]));

test('rabbit 3D: visible volume, no medallions, projected touch and airborne moves',async({page},info)=>{
  await page.addInitScript(()=>{
    window.hops=[];
    document.addEventListener('rabbit:hopstart',event=>{
      const entry={...event.detail,maxHeight:0};window.hops.push(entry);
      const watch=()=>{entry.maxHeight=Math.max(entry.maxHeight,Number(document.querySelector('.board').dataset.hopHeight)||0);if(document.querySelector('.board').dataset.moving==='true')requestAnimationFrame(watch)};
      requestAnimationFrame(watch);
    },true);
  });
  await page.goto('ruti-rabbit-chess.html');await expect(page.locator('.sq')).toHaveCount(64);
  const board=page.locator('.board'),renderer=await board.getAttribute('data-renderer');info.annotations.push({type:'renderer',description:renderer});
  const available=await page.evaluate(()=>{const c=document.createElement('canvas'),gl=c.getContext('webgl2');if(gl)gl.getExtension('WEBGL_lose_context')?.loseContext();return !!gl});
  if(available){
    expect(renderer).toBe('webgl');await expect(board.locator('canvas')).toBeVisible();await expect(board).toHaveAttribute('data-piece-count','4');
    const pixels=await board.locator('canvas').evaluate(canvas=>{const image=document.createElement('canvas');image.width=96;image.height=96;const context=image.getContext('2d');context.drawImage(canvas,0,0,96,96);const data=context.getImageData(0,0,96,96).data,colours=new Set();for(let i=0;i<data.length;i+=16)if(data[i+3]>128)colours.add([data[i]>>4,data[i+1]>>4,data[i+2]>>4].join(','));return colours.size});
    expect(pixels).toBeGreaterThan(30);
  }else expect(renderer).toBe('flat');
  expect(await sq(page,'d2').evaluate(e=>getComputedStyle(e,'::before').content)).toBe('none');
  await press(sq(page,'d2'),info);await expect(sq(page,'d2')).toHaveClass(/selected/);await press(sq(page,'d5'),info);
  await expect(page.locator('#party')).toBeVisible();await expect(sq(page,'d5').locator('img')).toHaveAttribute('alt','wr');
  if(available){const hops=await page.evaluate(()=>window.hops);expect(hops[0].from).toBe(51);expect(hops[0].to).toBe(27);expect(hops[0].maxHeight).toBeGreaterThan(.2);await expect(board).toHaveAttribute('data-hops-completed','1')}
  await page.reload();await expect(page.locator('#party')).toBeVisible();await expect(sq(page,'d5').locator('img')).toHaveAttribute('alt','wr');
  await press(page.locator('#gameTab'),info);if(available)await expect(board).toHaveAttribute('data-piece-count','32');
  await press(sq(page,'e2'),info);await press(sq(page,'e4'),info);await expect(page.locator('#gameStatus')).toContainText('מהלך שלך');
  await expect(board).toHaveAttribute('data-moving','false');
  if(available){expect((await page.evaluate(()=>window.hops)).length).toBe(2);await expect(board).toHaveAttribute('data-hops-completed','2')}
  if(process.env.SAVE_RABBIT_3D_PREVIEW&&info.project.name==='webkit-iphone-portrait')await board.screenshot({path:'generated/rabbit-3d/previews/final-mobile.png'});
});

test('rabbit 3D: interrupted hops and reduced motion preserve the playable position',async({page},info)=>{
  await page.goto('ruti-rabbit-chess.html');await press(page.locator('#gameTab'),info);
  await press(sq(page,'e2'),info);await press(sq(page,'e4'),info);await press(page.locator('#undo'),info);
  await page.waitForTimeout(1250);expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('rabbitFullGame')).moves)).toEqual([]);
  await expect(sq(page,'e2').locator('img')).toHaveAttribute('alt','wp');await expect(page.locator('.board')).toHaveAttribute('data-moving','false');
  await press(page.locator('#puzzlesTab'),info);await press(sq(page,'d2'),info);await press(sq(page,'d5'),info);await page.reload();
  await expect(page.locator('#party')).toBeVisible();await expect(sq(page,'d5').locator('img')).toHaveAttribute('alt','wr');await press(page.locator('#reset'),info);
  await page.emulateMedia({reducedMotion:'reduce'});await press(page.locator('#puzzlesTab'),info);
  await press(sq(page,'d2'),info);await press(sq(page,'d5'),info);await expect(page.locator('#party')).toBeVisible();await expect(page.locator('.board')).toHaveAttribute('data-moving','false');
  const old=page.viewportSize();await page.setViewportSize({width:old.height,height:old.width});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await press(page.locator('#reset'),info);await press(sq(page,'d2'),info);await press(sq(page,'d5'),info);await expect(page.locator('#party')).toBeVisible();
  await page.emulateMedia({reducedMotion:'no-preference'});await press(page.locator('#gameTab'),info);await press(page.locator('#newGame'),info);
  if(await page.locator('.board').getAttribute('data-renderer')==='webgl'){
    await press(sq(page,'e2'),info);await press(sq(page,'e4'),info);
    await page.locator('canvas.rabbit-canvas').evaluate(canvas=>{const ext=canvas.getContext('webgl2').getExtension('WEBGL_lose_context');if(ext)ext.loseContext();else canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true}))});
    await expect(page.locator('.board')).toHaveAttribute('data-renderer','flat');await expect(page.locator('#gameStatus')).toContainText('מהלך שלך');
    expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('rabbitFullGame')).moves.length)).toBe(2);
  }
});

test('rabbit: disabled graphics acceleration keeps the illustrated board playable without discs',async({page},info)=>{
  await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return /webgl/i.test(type)?null:original.call(this,type,...args)}});
  await page.goto('ruti-rabbit-chess.html');await expect(page.locator('.board')).toHaveAttribute('data-renderer','flat');
  expect(await sq(page,'d2').evaluate(e=>getComputedStyle(e,'::before').content)).toBe('none');
  await press(sq(page,'d2'),info);await press(sq(page,'d5'),info);await expect(page.locator('#party')).toBeVisible();await expect(sq(page,'d5').locator('img')).toHaveAttribute('alt','wr');
});
