import {test,expect} from '@playwright/test';
const square=(page,s)=>page.locator(`[data-s="${s}"]`);
async function press(el,info){if(info.project.use.hasTouch)await el.tap();else await el.click()}
async function move(page,u,info){await press(square(page,u.slice(0,2)),info);await press(square(page,u.slice(2,4)),info)}
async function seed(page,moves){await page.goto('./');await page.evaluate(moves=>{localStorage.setItem('rabbitMode','game');localStorage.setItem('rabbitFullGame',JSON.stringify({version:1,moves}))},moves);await page.goto('ruti-rabbit-chess.html');await expect(page.locator('.sq')).toHaveCount(64)}
test.beforeEach(async({page})=>{const errors=[];page.on('pageerror',e=>errors.push(e.message));page.__errors=errors});
test.afterEach(async({page})=>{expect(page.__errors).toEqual([])});

test('rabbit full game: easy replies, legal taps, hints, undo, resume and independent puzzle progress',async({page},info)=>{
  await page.goto('ruti-rabbit-chess.html');await move(page,'d2d5',info);await expect(page.locator('#party')).toBeVisible();
  await press(page.locator('#gameTab'),info);await expect(page.locator('#gamePanel')).toBeVisible();await expect(page.locator('.sq img')).toHaveCount(32);
  await expect(page.locator('#gameStatus')).toContainText('מהלך שלך');
  expect(await square(page,'a1').evaluate(e=>getComputedStyle(e,'::before').content)).toBe('none');
  await move(page,'e2e5',info);await expect(square(page,'e2').locator('img')).toHaveAttribute('alt','wp');await expect(square(page,'e5').locator('img')).toHaveCount(0);
  await press(page.locator('#gameHint'),info);await expect(page.locator('.sq.hint')).toHaveCount(1);await expect(page.locator('.sq.destination').first()).toBeVisible();
  await move(page,'e2e4',info);await expect(page.locator('#gameStatus')).toContainText('מהלך שלך');
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('rabbitFullGame')).moves.length)).toBe(2);
  const before=await page.evaluate(()=>localStorage.getItem('rabbitFullGame'));await page.reload();await expect(square(page,'e4').locator('img')).toHaveAttribute('alt','wp');expect(await page.evaluate(()=>localStorage.getItem('rabbitFullGame'))).toBe(before);
  const old=page.viewportSize();await page.setViewportSize({width:old.height,height:old.width});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.setViewportSize(old);
  await press(page.locator('#puzzlesTab'),info);await expect(page.locator('#party')).toBeVisible();await expect(page.locator('#number')).toHaveValue('1');await expect(square(page,'d5').locator('img')).toHaveAttribute('alt','wr');
  await press(page.locator('#gameTab'),info);await expect(square(page,'e4').locator('img')).toHaveAttribute('alt','wp');await press(page.locator('#undo'),info);await expect(page.locator('.sq img')).toHaveCount(32);await expect(square(page,'e2').locator('img')).toHaveAttribute('alt','wp');
  await move(page,'d2d4',info);await press(page.locator('#undo'),info);await expect(square(page,'d2').locator('img')).toHaveAttribute('alt','wp');await expect(page.locator('#gameStatus')).toContainText('מהלך שלך');
  await press(page.locator('#newGame'),info);await expect(page.locator('#moveCount')).toContainText('0 מהלכים');
});

test('rabbit full game: castling, en passant, promotion and checkmate through the real board',async({page},info)=>{
  await page.addInitScript(()=>{window.hopCounts=[];document.addEventListener('rabbit:hopstart',e=>window.hopCounts.push(e.detail.count),true)});
  await page.goto('ruti-rabbit-chess.html');
  await seed(page,['e2e4','e7e5','g1f3','b8c6','f1c4','g8f6']);await move(page,'e1g1',info);await expect(square(page,'g1').locator('img')).toHaveAttribute('alt','wk');await expect(square(page,'f1').locator('img')).toHaveAttribute('alt','wr');await expect(page.locator('.board')).toHaveAttribute('data-moving','false');if(await page.locator('.board').getAttribute('data-renderer')==='webgl')expect(await page.evaluate(()=>window.hopCounts)).toContain(2);
  await seed(page,['e2e4','a7a6','e4e5','d7d5']);await move(page,'e5d6',info);await expect(square(page,'d5').locator('img')).toHaveCount(0);await expect(square(page,'d6').locator('img')).toHaveCount(1);expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('rabbitFullGame')).moves[4])).toBe('e5d6');
  await seed(page,['a2a4','h7h5','a4a5','h5h4','a5a6','h4h3','a6b7','h3g2']);await move(page,'b7a8',info);await expect(page.locator('#promotion')).toBeVisible();await expect(page.locator('#promotionChoices button')).toHaveCount(4);await press(page.locator('#promotionChoices [data-piece="n"]'),info);await expect(square(page,'a8').locator('img')).toHaveAttribute('alt','wn');await expect(page.locator('#promotion')).toBeHidden();
  await seed(page,['f2f3','e7e5','g2g4','d8h4']);await expect(page.locator('#gameStatus')).toContainText('ניצח במט');await expect(page.locator('#gameHint')).toBeDisabled();await press(page.locator('#undo'),info);await expect(page.locator('#gameStatus')).toContainText('מהלך שלך');
});
