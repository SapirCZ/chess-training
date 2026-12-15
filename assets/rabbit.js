(()=>{
'use strict';
const C=window.RabbitRules,O=window.RabbitOpponent,puzzles=window.RabbitPuzzles;
const $=id=>document.getElementById(id),names=['','תנועת כלים','תפיסות והגנה','מט במהלך אחד','איומים על שני כלים','מט בשני מהלכים','שח בשני כלים','שני שחים ברצף','חוזרים לכלי הראשון','שלושה כלים','ארבעה מהלכים'];
const pieceNames={k:'מלך',q:'מלכה',r:'צריח',b:'רץ',n:'פרש',p:'חייל'};
const sprites=Object.fromEntries(['w','b'].flatMap(side=>Object.keys(pieceNames).map(p=>[side+p,`assets/court/${side+p}.webp`])));
function stored(key,fallback){try{const value=JSON.parse(localStorage.getItem(key)||'null');return value&&typeof value==='object'&&!Array.isArray(value)?value:fallback}catch{return fallback}}
const saved=stored('rabbitChess',{});
let done=new Set((Array.isArray(saved.done)?saved.done:[]).filter(id=>Number.isInteger(id)&&puzzles.some(p=>p.id===id)));
const savedIndex=puzzles.findIndex(p=>p.id===(saved.version===2?saved.current:saved.idx));
let idx=Math.max(0,savedIndex),state,selected=null,step=0,hints=0,busy=false,completed=false,token=0,lastMove=null,playedMoves=[];
let mode='puzzles',gameMoves=[],gameKeys=[],gameState,gameEnded='',promotion=[],view=null,animating=false,animation=0,flatMotions=[];
function score(){
  $('score').textContent=done.size;
  $('score').parentElement.setAttribute('aria-label',done.size===1?'חידה אחת נפתרה':done.size+' חידות נפתרו');
}
const board=document.querySelector('.board'),sceneReady=()=>board.classList.contains('scene-ready');
function save(){try{localStorage.setItem('rabbitChess',JSON.stringify({version:2,current:puzzles[idx].id,idx:puzzles[idx].id,done:[...done],completed,played:playedMoves}))}catch{}}
function saveGame(){try{localStorage.setItem('rabbitFullGame',JSON.stringify({version:1,moves:gameMoves,ended:gameEnded}))}catch{}}
function setVisible(el,visible){el.hidden=!visible}
const guide=document.querySelector('.guide'),defaultGuide=guide.getAttribute('src');
function showPortrait(state){
  const code=selected===null?null:'w'+C.type(state.b[selected]);
  const source=code?sprites[code]:defaultGuide;
  if(guide.getAttribute('src')!==source)guide.src=source;
  guide.classList.toggle('portrait',!!code);
}
guide.onerror=()=>{if(guide.getAttribute('src')!==defaultGuide)guide.src=defaultGuide};
function draw(m=null,previous=null){
  const ticket=++animation;animating=false;for(const a of flatMotions)a.cancel();flatMotions=[];
  const s=mode==='game'?gameState:state,legal=mode==='game'&&selected!==null?C.legal(s).filter(m=>m.i===selected):[];
  showPortrait(s);
  $('grid').textContent='';
  for(let i=0;i<64;i++){
    const square=C.sq(i),el=document.createElement('button'),p=s.b[i];
    el.type='button';el.className='sq'+(selected===i?' selected':'');el.dataset.s=square;
    el.setAttribute('aria-label',square+(p?` · ${pieceNames[C.type(p)]} ${C.type(p)==='q'?(C.color(p)==='w'?'לבנה':'שחורה'):(C.color(p)==='w'?'לבן':'שחור')}`:''));
    if(p){el.classList.add('occupied',C.color(p)==='w'?'white-piece':'black-piece');const image=document.createElement('img');const code=C.color(p)+C.type(p);
      image.alt=code;image.onerror=()=>{image.onerror=null;image.src='assets/rabbit/'+code+'.png'};image.src=sprites[code];image.draggable=false;el.append(image)}
    if(legal.some(m=>m.j===i))el.classList.add('destination');
    if(lastMove&&(lastMove.i===i||lastMove.j===i))el.classList.add('last-move');
    if(p&&C.type(p)==='k'&&C.color(p)===s.t&&C.check(s))el.classList.add('in-check');
    el.onclick=event=>tap(event.detail&&sceneReady()?(view.pick(event.clientX,event.clientY,selected===null)??i):i);$('grid').append(el);
  }
  if(mode==='puzzles'&&completed){const last=playedMoves[playedMoves.length-1];if(puzzles[idx].escape)$('grid').querySelector('[data-s='+puzzles[idx].escape+']').classList.add('escape');if(last)$('grid').querySelector(`[data-s="${last.slice(2,4)}"]`).classList.add('correct')}
  if(!m){if(sceneReady())view.sync(s);return Promise.resolve(true)}
  animating=true;const finished=sceneReady()?view.move(s,previous,m):flatHop(previous,m);
  return finished.then(ok=>{if(ticket===animation)animating=false;return ok});
}
function flatHop(previous,m){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return Promise.resolve(true);
  const paths=[{from:m.i,to:m.j}];if(m.castle)paths.push({from:m.j>m.i?m.i+3:m.i-4,to:m.j>m.i?m.i+1:m.i-1});
  const rect=board.getBoundingClientRect(),promises=[];board.dataset.moving='true';
  for(const path of paths){
    const from=$('grid').querySelector(`[data-s="${C.sq(path.from)}"]`).getBoundingClientRect(),dest=$('grid').querySelector(`[data-s="${C.sq(path.to)}"]`),to=dest.getBoundingClientRect(),image=dest.querySelector('img'),p=previous.b[path.from];
    const clone=document.createElement('img');clone.className='rabbit-hopper';clone.src=sprites[C.color(p)+C.type(p)];Object.assign(clone.style,{left:(from.left-rect.left)+'px',top:(from.top-rect.top)+'px',width:from.width+'px',height:from.height+'px'});board.append(clone);if(image)image.style.opacity='0';
    const dx=to.left-from.left,dy=to.top-from.top,hops=Math.min(3,Math.max(1,Math.ceil(Math.hypot(dx,dy)/Math.max(1,from.width)/2))),frames=[];
    for(let k=0;k<=hops*12;k++){const t=k/(hops*12),lift=k===hops*12?0:Math.sin((t*hops%1)*Math.PI)*from.height*.65;frames.push({transform:`translate(${dx*t}px,${dy*t-lift}px)`})}
    const motion=clone.animate(frames,{duration:360+hops*100,easing:'linear'});flatMotions.push(motion);promises.push(motion.finished.then(()=>true,()=>false).finally(()=>{clone.remove();if(image)image.style.opacity=''}));
  }
  return Promise.all(promises).then(done=>{board.dataset.moving='false';return done.every(Boolean)});
}
function clearCelebration(){document.querySelectorAll('.confetti').forEach(petal=>petal.remove())}
function chainPrompt(p){
  const turn=step/2;
  $('task').textContent=turn===0?p.desc:p.pattern[turn]==='0'?'חזרי לכלי הראשון ותני איתו שח.':'תני שח עם כלי שעוד לא הזזת.';
  $('feedback').textContent='שח '+(turn+1)+' מתוך '+p.pattern.length+' · השאירי למלך רק דרך אחת לברוח, בלי שיוכל לתפוס כלי.';
}
function explainAttempt(p,u){
  const m=C.from(state,u);
  if(!m)return 'הכלי לא יכול להגיע לשם. נסי משבצת אחרת.';
  const turn=step/2,used=p.moves.slice(0,step).filter((_,i)=>i%2===0).map(x=>C.idx(x.slice(2)));
  if(p.pattern[turn]==='0'&&turn&&m.i!==used[0])return 'הפעם צריך לחזור לכלי שנתן את השח הראשון.';
  if(p.pattern[turn]!=='0'&&used.includes(m.i))return 'כבר הזזת את הכלי הזה. נסי כלי אחר.';
  const after=C.play(state,m);
  if(!C.check(after))return 'המלך עדיין בטוח. חפשי משבצת שממנה הכלי יאיים עליו.';
  const replies=C.legal(after);
  if(!replies.length)return 'זה מט! בחידה הזאת השאירי למלך דרך אחת לברוח.';
  if(replies.some(r=>after.b[r.j]))return 'זה שח, אבל המלך יכול לתפוס כלי שלך. נסי לתת שח ממרחק בטוח.';
  return 'זה שח, אבל למלך יש כמה דרכי מילוט. השאירי לו רק אחת.';
}
function load(i,restore=false){
  clearCelebration();
  token++;idx=Math.max(0,Math.min(puzzles.length-1,Number.isFinite(i)?Math.trunc(i):0));
  const p=puzzles[idx];state=C.parse(p.fen);step=0;hints=0;selected=null;busy=false;completed=false;playedMoves=[];lastMove=null;
  setVisible($('party'),false);$('puzzlesPanel').classList.remove('reviewing');$('hint').disabled=false;
  $('task').textContent=p.desc;$('feedback').textContent='לחצי על הכלי ואז על המשבצת שאליה תרצי לקפוץ.';
  $('number').value=idx+1;$('level').value=p.level;$('progress').textContent=`חידה ${idx+1} מתוך ${puzzles.length}`;
  score();$('prev').disabled=idx===0;$('next').disabled=idx===puzzles.length-1;
  $('next').firstChild.textContent=$('next').disabled?'חידה אחרונה':'החידה הבאה';
  const review=restore?stored('rabbitChess',{}):{};
  if(p.pattern){
    const savedLine=review.played;
    if(review.current===p.id&&!review.completed&&Array.isArray(savedLine)&&savedLine.length<p.moves.length&&savedLine.every((u,n)=>u===p.moves[n])){
      // An interrupted reply is deterministic. Resume at the child's next turn.
      step=savedLine.length+(savedLine.length%2);playedMoves=p.moves.slice(0,step);
      for(const u of playedMoves){lastMove=C.from(state,u);state=C.play(state,lastMove)}
    }
    chainPrompt(p);
  }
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
  completed=true;busy=true;$('puzzlesPanel').classList.add('reviewing');done.add(puzzles[idx].id);score();$('hint').disabled=true;
  $('feedback').textContent='הצלחת! בואי נראה למה.';$('explanation').textContent=puzzles[idx].explanation;
  setVisible($('party'),true);save();
  if(celebrate&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    for(let i=0;i<12;i++){const e=document.createElement('span');e.className='confetti';e.textContent=['🌸','✨','🌼'][i%3];e.setAttribute('aria-hidden','true');e.style.left=Math.random()*93+'vw';e.style.animationDelay=Math.random()*.4+'s';document.body.append(e);setTimeout(()=>e.remove(),2600)}
  }
}
function tap(i){
  if(busy||animating||promotion.length)return;const s=mode==='game'?gameState:state;
  if(C.color(s.b[i])==='w'){
    selected=i;
    const name=pieceNames[C.type(s.b[i])];
    if(mode==='game'){
      const active=C.legal(s).some(m=>m.i===i);
      $('gameStatus').textContent='בחרת ב'+name+'. '+(active?'בחרי משבצת ירוקה.':'אין דרך להזיז את ה'+name+' כרגע.');
    }
    else if(!hints&&!puzzles[idx].pattern)$('feedback').textContent='בחרת ב'+name+'. '+(name==='מלכה'?'לאן היא תקפוץ?':'לאן הוא יקפוץ?');
    draw();return;
  }
  if(selected===null)return;const from=selected,u=C.sq(from)+C.sq(i);
  if(mode==='game'){
    const candidates=C.legal(s).filter(m=>m.i===from&&m.j===i);
    if(!candidates.length){$('gameStatus').textContent='הכלי לא יכול להגיע לשם. נסי משבצת מסומנת.';return}
    if(candidates.some(m=>m.promo)){promotion=candidates;setVisible($('promotion'),true);return}
    humanGame(candidates[0]);return;
  }
  const p=puzzles[idx];
  if(p.level===6&&step===2&&from===C.idx(playedMoves[0].slice(2,4))){
    $('feedback').textContent='הכלי הזה כבר תפס את הפרש. נסי לתת שח עם כלי אחר.';selected=null;draw();return
  }
  if(u!==p.moves[step]&&!(step===0&&p.accept?.includes(u))){$('feedback').textContent=p.pattern?explainAttempt(p,u):'עוד ניסיון! חשבי על המשימה או בקשי רמז.';selected=null;draw();return}
  const m=C.from(state,u);if(!m)return;
  const previous=state,current=token;state=C.play(state,m);lastMove=m;playedMoves.push(u);step++;selected=null;busy=true;
  const finished=draw(m,previous);
  if(step===p.moves.length){done.add(p.id);completed=true;save();finished.then(ok=>{if(ok&&current===token){showSuccess();draw()}});return}
  if(p.pattern)save();
  $('feedback').textContent='עכשיו תור הארנבונים השחורים…';
  finished.then(ok=>{if(!ok||current!==token)return;setTimeout(()=>{
    if(current!==token)return;const reply=C.from(state,p.moves[step]),before=state;state=C.play(state,reply);lastMove=reply;playedMoves.push(p.moves[step++]);
    draw(reply,before).then(ok=>{if(ok&&current===token){busy=false;hints=0;
      if(p.pattern){chainPrompt(p);save()}else if(p.level===6){
        $('task').textContent='עכשיו תני שח עם כלי אחר.';
        $('feedback').textContent='המלך השחור זז. איזה כלי יכול לאיים עליו?';
      }else $('feedback').textContent='עכשיו מצאי את מהלך המט!'}});
  },window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:300)});
}
function gameStatus(){
  const result=O.result(gameState,gameKeys);busy=!!gameEnded||result.over||gameState.t==='b'||animating;
  $('gameStatus').textContent=gameEnded||result.text||(gameState.t==='b'?'המחשב חושב…':animating?'הארנבון קופץ למשבצת…':C.check(gameState)?'המלך שלך בשח. בחרי מהלך שיוציא אותו מסכנה.':'המהלך שלך! את משחקת בלבן');
  $('undo').disabled=!gameMoves.length;$('gameHint').disabled=busy;
  setVisible($('claimDraw'),!gameEnded&&!result.over&&result.claim&&gameState.t==='w');
  const count=Math.ceil(gameMoves.length/2);$('moveCount').textContent=`${count} ${count===1?'מהלך':'מהלכים'} · רמה קלה`;
}
function playGame(m){const previous=gameState,current=token;gameState=C.play(gameState,m);gameMoves.push(C.uci(m));gameKeys.push(O.key(gameState));selected=null;lastMove=m;setVisible($('promotion'),false);promotion=[];saveGame();const finished=draw(m,previous);gameStatus();return finished.then(ok=>{if(ok&&current===token){gameStatus();return true}return false})}
function humanGame(m){const current=token;playGame(m).then(ok=>{if(ok&&current===token)scheduleOpponent()})}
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
  clearCelebration();
  token++;mode=next;selected=null;lastMove=null;promotion=[];score();setVisible($('promotion'),false);
  for(const name of ['puzzles','game']){$(name+'Tab').setAttribute('aria-pressed',String(name===mode));setVisible($(name+'Panel'),name===mode)}
  try{localStorage.setItem('rabbitMode',mode)}catch{}
  if(mode==='game'){restoreGame();draw();gameStatus();scheduleOpponent()}else load(idx,true);
}
$('level').innerHTML=names.slice(1).map((name,i)=>`<option value="${i+1}">${name} · ${puzzles.filter(p=>p.level===i+1).length} ${puzzles.filter(p=>p.level===i+1).length===1?'חידה':'חידות'}</option>`).join('');
$('level').onchange=()=>load(puzzles.findIndex(p=>p.level===+$('level').value));
$('number').max=puzzles.length;$('go').onclick=()=>load((+$('number').value||1)-1);
$('prev').onclick=()=>load(idx-1);$('next').onclick=()=>load(idx+1);$('reset').onclick=()=>load(idx);
$('hint').onclick=()=>{
  if(busy)return;const p=puzzles[idx],u=p.moves[step];hints++;$('feedback').textContent=p.pattern?p.hints[step/2]:step?(p.nextHint||'הצריח השני יכול לסגור את השורה האחרונה.'):p.hint;
  if(hints>=2)$('grid').querySelector(`[data-s="${u.slice(0,2)}"]`).classList.add('hint');if(hints>=3)$('grid').querySelector(`[data-s="${u.slice(2,4)}"]`).classList.add('hint');if(sceneReady())view.highlights();
};
$('bunnies').innerHTML='<img src="assets/glade/star.svg" alt="">'.repeat(3);
$('puzzlesTab').onclick=()=>setMode('puzzles');$('gameTab').onclick=()=>setMode('game');
$('newGame').onclick=()=>{token++;gameMoves=[];gameEnded='';const restored=O.replay([]);gameState=restored.state;gameKeys=restored.keys;selected=null;lastMove=null;promotion=[];setVisible($('promotion'),false);saveGame();draw();gameStatus()};
$('undo').onclick=()=>{token++;gameMoves.splice(gameState.t==='b'?gameMoves.length-1:Math.max(0,gameMoves.length-2));const restored=O.replay(gameMoves);gameState=restored.state;gameKeys=restored.keys;gameEnded='';selected=null;lastMove=null;promotion=[];setVisible($('promotion'),false);saveGame();draw();gameStatus()};
$('gameHint').onclick=()=>{if(busy)return;const m=O.choose(gameState,()=>.5);if(!m)return;selected=m.i;draw();$('grid').querySelector(`[data-s="${C.sq(m.j)}"]`).classList.add('hint');if(sceneReady())view.highlights();$('gameStatus').textContent=`אפשר להזיז את ה${pieceNames[C.type(gameState.b[m.i])]} מ־${C.sq(m.i)} ל־${C.sq(m.j)}. הבחירה שלך!`};
$('claimDraw').onclick=()=>{if(!O.result(gameState,gameKeys).claim)return;gameEnded='המשחק הסתיים בתיקו לבקשתך.';saveGame();gameStatus()};
$('resign').onclick=()=>{token++;selected=null;promotion=[];setVisible($('promotion'),false);gameEnded='בחרת לסיים את המשחק. אפשר להתחיל שוב או להחזיר מהלך.';saveGame();draw();gameStatus()};
for(const [type,name]of Object.entries({q:'מלכה',r:'צריח',b:'רץ',n:'פרש'})){
  const button=document.createElement('button');button.textContent=name;button.dataset.piece=type;button.onclick=()=>{const m=promotion.find(m=>m.promo===type);if(m)humanGame(m)};$('promotionChoices').append(button);
}
view=window.Rabbit3D?.create(board,$('grid'));
board.addEventListener('click',event=>{if(event.target.closest('.sq')||!sceneReady())return;const i=view.pick(event.clientX,event.clientY,selected===null);if(i!==null)tap(i)});
let initialMode;try{initialMode=localStorage.getItem('rabbitMode')}catch{}
const practice=new URLSearchParams(location.search).get('practice');
if(practice==='check'||practice==='chains'){
  const matches=p=>practice==='check'?p.level===6:!!p.pattern;
  idx=puzzles.findIndex(p=>matches(p)&&!done.has(p.id));
  if(idx<0)idx=puzzles.findIndex(matches);
  try{history.replaceState(null,'',location.pathname)}catch{}
  setMode('puzzles');
}else if(initialMode==='game')setMode('game');else load(idx,true);
})();
