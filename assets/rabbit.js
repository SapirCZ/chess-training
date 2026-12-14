(()=>{
'use strict';
const C=window.RabbitRules,O=window.RabbitOpponent,puzzles=window.RabbitPuzzles;
const $=id=>document.getElementById(id),names=['','תנועת כלים','תפיסות והגנה','מט במהלך אחד','איומים על שני כלים','מט בשני מהלכים'];
const pieceNames={k:'מלך',q:'מלכה',r:'צריח',b:'רץ',n:'פרש',p:'חייל'};
const sprites=Object.fromEntries(['w','b'].flatMap(side=>Object.keys(pieceNames).map(p=>[side+p,`assets/rabbit/${side+p}.png`])));
function stored(key,fallback){try{const value=JSON.parse(localStorage.getItem(key)||'null');return value&&typeof value==='object'&&!Array.isArray(value)?value:fallback}catch{return fallback}}
const saved=stored('rabbitChess',{});
let done=new Set((Array.isArray(saved.done)?saved.done:[]).filter(id=>Number.isInteger(id)&&puzzles.some(p=>p.id===id)));
const savedIndex=puzzles.findIndex(p=>p.id===(saved.version===2?saved.current:saved.idx));
let idx=Math.max(0,savedIndex),state,selected=null,step=0,hints=0,busy=false,completed=false,token=0,lastMove=null,playedMoves=[];
let mode='puzzles',gameMoves=[],gameKeys=[],gameState,gameEnded='',promotion=[];
function save(){try{localStorage.setItem('rabbitChess',JSON.stringify({version:2,current:puzzles[idx].id,idx:puzzles[idx].id,done:[...done],completed,played:playedMoves}))}catch{}}
function saveGame(){try{localStorage.setItem('rabbitFullGame',JSON.stringify({version:1,moves:gameMoves,ended:gameEnded}))}catch{}}
function setVisible(el,visible){el.hidden=!visible}
function draw(){
  const s=mode==='game'?gameState:state,legal=mode==='game'&&selected!==null?C.legal(s).filter(m=>m.i===selected):[];
  $('grid').textContent='';
  for(let i=0;i<64;i++){
    const square=C.sq(i),el=document.createElement('button'),p=s.b[i];
    el.type='button';el.className='sq'+(selected===i?' selected':'');el.dataset.s=square;
    el.setAttribute('aria-label',square+(p?` · ${pieceNames[C.type(p)]} ${C.color(p)==='w'?'לבן':'שחור'}`:''));
    if(p){el.classList.add('occupied',C.color(p)==='w'?'white-piece':'black-piece');const image=document.createElement('img');image.src=sprites[C.color(p)+C.type(p)];image.alt=C.color(p)+C.type(p);image.draggable=false;el.append(image)}
    if(legal.some(m=>m.j===i))el.classList.add('destination');
    if(lastMove&&(lastMove.i===i||lastMove.j===i))el.classList.add('last-move');
    if(p&&C.type(p)==='k'&&C.color(p)===s.t&&C.check(s))el.classList.add('in-check');
    el.onclick=()=>tap(i);$('grid').append(el);
  }
  if(mode==='puzzles'&&completed){const last=playedMoves[playedMoves.length-1];if(last)$('grid').querySelector(`[data-s="${last.slice(2,4)}"]`).classList.add('correct')}
}
function load(i,restore=false){
  token++;idx=Math.max(0,Math.min(puzzles.length-1,Number.isFinite(i)?Math.trunc(i):0));
  const p=puzzles[idx];state=C.parse(p.fen);step=0;hints=0;selected=null;busy=false;completed=false;playedMoves=[];lastMove=null;
  setVisible($('party'),false);$('puzzlesPanel').classList.remove('reviewing');$('hint').disabled=false;
  $('task').textContent=p.desc;$('feedback').textContent='בחרי כלי ואז משבצת יעד.';
  $('number').value=idx+1;$('level').value=p.level;$('progress').textContent=`חידה ${idx+1} מתוך ${puzzles.length} · ${names[p.level]}`;
  $('score').textContent=`🥕 ${done.size} ${done.size===1?'הצלחה':'הצלחות'}`;$('prev').disabled=idx===0;$('next').disabled=idx===puzzles.length-1;
  const review=restore?stored('rabbitChess',{}):{};
  if(restore&&review.completed===true&&(review.current??review.idx)===p.id&&done.has(p.id)){
    const moves=Array.isArray(review.played)?review.played:p.moves;
    try{
      if(moves.length!==p.moves.length||!moves.every((u,n)=>typeof u==='string'&&(u===p.moves[n]||n===0&&p.accept?.includes(u))))throw new Error('Invalid review');
      for(const u of moves){const m=C.from(state,u);if(!m)throw new Error('Invalid review');state=C.play(state,m);playedMoves.push(u);lastMove=m}
      step=moves.length;showSuccess(false);
    }catch{state=C.parse(p.fen);playedMoves=[];lastMove=null}
  }
  draw();save();
}
function showSuccess(celebrate=true){
  completed=true;busy=true;$('puzzlesPanel').classList.add('reviewing');done.add(puzzles[idx].id);$('score').textContent=`🥕 ${done.size} ${done.size===1?'הצלחה':'הצלחות'}`;$('hint').disabled=true;
  $('feedback').textContent='הצלחת! בואי נראה למה.';$('explanation').textContent=puzzles[idx].explanation;
  $('continue').disabled=idx===puzzles.length-1;$('continue').textContent=idx===puzzles.length-1?'זו החידה האחרונה 🥕':'החידה הבאה ←';
  setVisible($('party'),true);save();
  if(celebrate&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    for(let i=0;i<16;i++){const e=document.createElement('span');e.className='confetti';e.textContent=['🌸','🥕','✨','💜'][i%4];e.style.left=Math.random()*100+'vw';e.style.animationDelay=Math.random()*.4+'s';document.body.append(e);setTimeout(()=>e.remove(),2600)}
  }
}
function tap(i){
  if(busy||promotion.length)return;const s=mode==='game'?gameState:state;
  if(C.color(s.b[i])==='w'){selected=i;draw();return}
  if(selected===null)return;const from=selected,u=C.sq(from)+C.sq(i);
  if(mode==='game'){
    const candidates=C.legal(s).filter(m=>m.i===from&&m.j===i);
    if(!candidates.length){$('gameStatus').textContent='הכלי לא יכול להגיע לשם. נסי משבצת מסומנת.';return}
    if(candidates.some(m=>m.promo)){promotion=candidates;setVisible($('promotion'),true);return}
    playGame(candidates[0]);scheduleOpponent();return;
  }
  const p=puzzles[idx];
  if(u!==p.moves[step]&&!(step===0&&p.accept?.includes(u))){$('feedback').textContent='עוד ניסיון! חשבי על המשימה או בקשי רמז.';selected=null;draw();return}
  const m=C.from(state,u);if(!m)return;
  state=C.play(state,m);lastMove=m;playedMoves.push(u);step++;selected=null;draw();
  if(step===p.moves.length){showSuccess();draw();return}
  busy=true;const current=token;$('feedback').textContent='עכשיו תור הארנבונים השחורים…';
  setTimeout(()=>{if(current!==token)return;const reply=C.from(state,p.moves[step]);state=C.play(state,reply);lastMove=reply;playedMoves.push(p.moves[step++]);busy=false;draw();$('feedback').textContent='עכשיו מצאי את מהלך המט!'},650);
}
function gameStatus(){
  const result=O.result(gameState,gameKeys);busy=!!gameEnded||result.over||gameState.t==='b';
  $('gameStatus').textContent=gameEnded||result.text||(gameState.t==='b'?'המחשב חושב…':C.check(gameState)?'המלך שלך בשח. בחרי מהלך שיוציא אותו מסכנה.':'מהלך שלך · את משחקת בכלים הלבנים');
  $('undo').disabled=!gameMoves.length;$('gameHint').disabled=busy;
  setVisible($('claimDraw'),!gameEnded&&!result.over&&result.claim&&gameState.t==='w');
  $('moveCount').textContent=`${Math.ceil(gameMoves.length/2)} מהלכים · רמה קלה`;
}
function playGame(m){gameState=C.play(gameState,m);gameMoves.push(C.uci(m));gameKeys.push(O.key(gameState));selected=null;lastMove=m;setVisible($('promotion'),false);promotion=[];saveGame();gameStatus();draw()}
function scheduleOpponent(){
  if(mode!=='game'||gameState.t!=='b'||gameEnded||O.result(gameState,gameKeys).over)return;
  busy=true;const current=token;setTimeout(()=>{if(current!==token||mode!=='game')return;const m=O.choose(gameState);if(m)playGame(m)},500);
}
function restoreGame(){
  const savedGame=stored('rabbitFullGame',{});
  try{gameMoves=Array.isArray(savedGame.moves)?savedGame.moves:[];const restored=O.replay(gameMoves);gameState=restored.state;gameKeys=restored.keys;gameEnded=['בחרת לסיים את המשחק. אפשר להתחיל שוב או להחזיר מהלך.','המשחק הסתיים בתיקו לבקשתך.'].includes(savedGame.ended)?savedGame.ended:''}
  catch{gameMoves=[];const restored=O.replay([]);gameState=restored.state;gameKeys=restored.keys;gameEnded=''}
}
function setMode(next){
  token++;mode=next;selected=null;lastMove=null;promotion=[];$('score').textContent=`🥕 ${done.size} ${done.size===1?'הצלחה':'הצלחות'}`;setVisible($('promotion'),false);
  for(const name of ['puzzles','game']){$(name+'Tab').setAttribute('aria-pressed',String(name===mode));setVisible($(name+'Panel'),name===mode)}
  try{localStorage.setItem('rabbitMode',mode)}catch{}
  if(mode==='game'){restoreGame();gameStatus();draw();scheduleOpponent()}else load(idx,true);
}
$('level').innerHTML=names.slice(1).map((name,i)=>`<option value="${i+1}">${name} · ${puzzles.filter(p=>p.level===i+1).length} חידות</option>`).join('');
$('level').onchange=()=>load(puzzles.findIndex(p=>p.level===+$('level').value));
$('number').max=puzzles.length;$('go').onclick=()=>load((+$('number').value||1)-1);
$('prev').onclick=()=>load(idx-1);$('next').onclick=()=>load(idx+1);$('reset').onclick=()=>load(idx);$('continue').onclick=()=>load(idx+1);
$('hint').onclick=()=>{
  if(busy)return;const p=puzzles[idx],u=p.moves[step];hints++;$('feedback').textContent=step?'הצריח השני יכול לסגור את השורה האחרונה.':p.hint;
  if(hints>=2)$('grid').querySelector(`[data-s="${u.slice(0,2)}"]`).classList.add('hint');if(hints>=3)$('grid').querySelector(`[data-s="${u.slice(2,4)}"]`).classList.add('hint');
};
$('bunnies').innerHTML=['wp','wn','bp'].map(p=>`<img src="${sprites[p]}" alt="ארנבון חוגג">`).join('');
$('puzzlesTab').onclick=()=>setMode('puzzles');$('gameTab').onclick=()=>setMode('game');
$('newGame').onclick=()=>{token++;gameMoves=[];gameEnded='';const restored=O.replay([]);gameState=restored.state;gameKeys=restored.keys;selected=null;lastMove=null;promotion=[];setVisible($('promotion'),false);saveGame();gameStatus();draw()};
$('undo').onclick=()=>{token++;gameMoves.splice(gameState.t==='b'?gameMoves.length-1:Math.max(0,gameMoves.length-2));const restored=O.replay(gameMoves);gameState=restored.state;gameKeys=restored.keys;gameEnded='';selected=null;lastMove=null;promotion=[];setVisible($('promotion'),false);saveGame();gameStatus();draw()};
$('gameHint').onclick=()=>{if(busy)return;const m=O.choose(gameState,()=>.5);if(!m)return;selected=m.i;draw();$('grid').querySelector(`[data-s="${C.sq(m.j)}"]`).classList.add('hint');$('gameStatus').textContent=`אפשר להזיז את ה${pieceNames[C.type(gameState.b[m.i])]} מ־${C.sq(m.i)} ל־${C.sq(m.j)}. הבחירה שלך!`};
$('claimDraw').onclick=()=>{if(!O.result(gameState,gameKeys).claim)return;gameEnded='המשחק הסתיים בתיקו לבקשתך.';saveGame();gameStatus()};
$('resign').onclick=()=>{token++;selected=null;promotion=[];setVisible($('promotion'),false);gameEnded='בחרת לסיים את המשחק. אפשר להתחיל שוב או להחזיר מהלך.';saveGame();gameStatus();draw()};
for(const [type,name]of Object.entries({q:'מלכה',r:'צריח',b:'רץ',n:'פרש'})){
  const button=document.createElement('button');button.textContent=name;button.dataset.piece=type;button.onclick=()=>{const m=promotion.find(m=>m.promo===type);if(m){playGame(m);scheduleOpponent()}};$('promotionChoices').append(button);
}
let initialMode;try{initialMode=localStorage.getItem('rabbitMode')}catch{}
if(initialMode==='game')setMode('game');else load(idx,true);
})();
