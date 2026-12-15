// Deterministic, reproducible elementary lessons. Original IDs remain 0–13.
import {chain,patterns} from './check-chains.mjs';
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const context={window:{}};vm.runInNewContext(fs.readFileSync(new URL('../assets/rabbit-rules.js',import.meta.url),'utf8'),context);
const C=context.window.RabbitRules;
const original=JSON.parse(fs.readFileSync(new URL('../assets/rabbit-original.json',import.meta.url)));
const explanations=[
 'הצריח התקדם בקו ישר ותפס את החייל. צריח יכול לנוע לאורך שורה או טור, כל עוד הדרך פנויה.',
 'הפרש קפץ שתי משבצות בכיוון אחד ועוד משבצת הצידה, ותפס את החייל. רק פרש יכול לקפוץ מעל כלים.',
 'הרץ נע באלכסון פנוי ותפס את החייל. רץ נשאר תמיד על אותו צבע של משבצת.',
 'המלכה נעה באלכסון ותפסה את החייל. היא יכולה לנוע גם לאורך שורה או טור.',
 'החייל הלבן תפס את החייל השחור באלכסון קדימה. כדי להתקדם בלי לתפוס, חייל נע ישר.',
 'המלך התקדם משבצת אחת ותפס את החייל. המשבצת החדשה בטוחה: שום כלי שחור אינו תוקף אותה.',
 'המלכה תפסה את הצריח שאיים עליה. כך היא הסירה את האיום ונשארה על הלוח.',
 'הצריח נתן שח למלך. המלך תפס אותו ועבר למשבצת בטוחה, ולכן השח נגמר.',
 'הפרש קפץ בצורת האות L ותפס את המלכה השחורה.',
 'המלכה נותנת שח מהמשבצת g7. המלך הלבן מגן עליה, והיא סוגרת את המשבצות שאליהן המלך השחור יכול לברוח. לכן זה מט.',
 'הצריח נותן שח לאורך הטור h. המלך הלבן סוגר את g8 ואת g7, והצריח סוגר את h7. אין למלך השחור דרך להינצל: זה מט.',
 'הפרש ב־f5 מאיים גם על המלך ב־e7 וגם על המלכה ב־h6. איום על שני כלים באותו מהלך נקרא מזלג. זו עדיין אינה עמדת מט.',
 'הרץ עבר באלכסון פנוי ותפס את הצריח השחור.',
 'הצריח ב־a7 סוגר את השורה השביעית. הצריח ב־b8 נותן שח לאורך השורה השמינית. המלך אינו יכול לברוח, לתפוס את הצריח או לחסום את השח: זה מט.'
];
const puzzles=original.map((p,id)=>({...p,id,explanation:explanations[id]}));
const seen=new Set(puzzles.map(p=>p.fen));
const words={r:'הצריח',n:'הפרש',b:'הרץ',q:'המלכה',p:'החייל',k:'המלך'};
const rule={r:'הצריח נע בקו ישר לאורך שורה או טור.',n:'הפרש קופץ שתי משבצות ואז משבצת הצידה, בצורת האות L.',b:'הרץ נע באלכסון, כל עוד הדרך פנויה.',q:'המלכה נעה בקו ישר או באלכסון, כל עוד הדרך פנויה.',p:'חייל תופס כלי שנמצא משבצת אחת באלכסון קדימה.',k:'המלך נע משבצת אחת לכל כיוון, ורק למשבצת בטוחה.'};
function make(entries){const state=C.parse('8/8/8/8/8/8/8/8 w - - 0 1');for(const [i,p]of entries){if(state.b[i])return null;state.b[i]=p}return state}
let seed=20261214;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
for(const level of [1,2])for(const type of ['r','n','b','q','p','k']){
  const wanted=level===1?20:10;let count=0;
  for(const [from,to]of shuffle(Array.from({length:4096},(_,i)=>[i>>6,i%64]))){
    if(count===wanted)break;if(from===to)continue;
    if(type==='p'&&(from<16||from>=56||to<8||to>=56))continue;
    // Keep both kings away from the exercise and prevent illegal initial checks.
    const wk=type==='k'?from:56,bk=7;
    const victim=level===1?'p':['r','b','n'][count%3];
    if(victim==='p'&&(to<8||to>=56))continue;
    const state=make([[wk,'K'],[bk,'k'],...(type==='k'?[]:[[from,type.toUpperCase()]]),[to,victim]]);
    if(!state||C.check(state)||C.check(state,'b'))continue;
    if(Math.max(Math.abs((wk>>3)-(bk>>3)),Math.abs(wk%8-bk%8))<=1)continue;
    const u=C.sq(from)+C.sq(to),move=C.from(state,u);if(!move)continue;
    const end=C.play(state,move);if(C.attacked(end.b,to,'b'))continue;
    const fen=C.fen(state).split(' ')[0];if(seen.has(fen))continue;
    const victimName=level===1?'החייל השחור':{r:'הצריח השחור',b:'הרץ השחור',n:'הפרש השחור'}[victim];
    puzzles.push({id:puzzles.length,level,desc:`תפסי את ${victimName} בעזרת ${words[type]}.`,fen,moves:[u],hint:rule[type],explanation:`${words[type]} ${type==='q'?'עברה':'עבר'} מ־${C.sq(from)} ל־${C.sq(to)} ${type==='q'?'ותפסה':'ותפס'} את ${victimName}. ${rule[type]} המשבצת החדשה בטוחה.`});
    seen.add(fen);count++;
  }
  assert.equal(count,wanted,`Not enough ${type} lessons`);
}
// Twenty simple queen-and-king mates, all with at most three pieces.
let mates=0;
for(const bk of [7,0,63,56])for(let wk=0;wk<64&&mates<20;wk++)for(let q=0;q<64&&mates<20;q++){
  const state=make([[bk,'k'],[wk,'K'],[q,'Q']]);
  if(!state||C.check(state)||C.check(state,'b'))continue;
  const solutions=C.legal(state).filter(m=>{const end=C.play(state,m);return C.check(end)&&!C.legal(end).length});
  if(!solutions.length)continue;
  const fen=C.fen(state).split(' ')[0];if(seen.has(fen))continue;
  const moves=[C.uci(solutions[0])];
  puzzles.push({id:puzzles.length,level:3,desc:'תני מט במהלך אחד בעזרת המלכה.',fen,moves,accept:solutions.map(m=>C.uci(m)),hint:'קרבי את המלכה למלך השחור. המלך הלבן יכול להגן עליה.',explanation:'המלכה נותנת שח. המלך הלבן עוזר לסגור את דרכי הבריחה, ואי אפשר לתפוס את המלכה או לחסום את השח. לכן זה מט.'});seen.add(fen);mates++;
}
assert.equal(mates,20);assert.equal(puzzles.length,214);assert.equal(seen.size,214);
// A capture, a forced king step, then a check by a different piece.
const only=ms=>{assert.equal(ms.length,1);return ms[0]};
for(const fen of JSON.parse(fs.readFileSync(new URL('rabbit-checks.json',import.meta.url)))){
  const s=C.parse(fen),legal=C.legal(s);
  assert.ok(!legal.some(m=>C.check(C.play(s,m))));
  const take=only(legal.filter(m=>s.b[m.j]==='n')),t=C.play(s,take);
  const reply=only(C.legal(t)),u=C.play(t,reply);
  const give=only(C.legal(u).filter(m=>m.i!==take.j&&C.check(C.play(u,m))));
  const v=C.play(u,give),escapes=C.legal(v);
  assert.ok(escapes.length&&!t.b[reply.j]&&!seen.has(fen));
  const first=C.type(s.b[take.i]),second=C.type(u.b[give.i]);
  assert.notEqual(first,second);
  const escape=escapes.find(m=>!v.b[m.j])||escapes[0];
  const how={b:'באלכסון',r:give.j%8===reply.j%8?'לאורך הטור':'לאורך השורה',n:'בקפיצה בצורת האות L'}[second];
  assert.ok(how);
  puzzles.push({id:puzzles.length,level:6,fen,moves:[take,reply,give].map(C.uci),
    desc:'תפסי את הפרש השחור. אחר כך תני שח בעזרת כלי אחר.',
    hint:'נסי לתפוס את הפרש בעזרת '+words[first]+'. '+rule[first],
    nextHint:'נסי לתת שח בעזרת '+words[second]+'. '+rule[second],
    escape:C.sq(escape.j),
    explanation:words[first]+' הלבן תפס את הפרש השחור, והמלך השחור עבר ל־'+C.sq(reply.j)+'. עכשיו '+words[second]+' ב־'+C.sq(give.j)+' מאיים עליו '+how+'. זה שח! המלך יכול '+(v.b[escape.j]?'לתפוס את '+words[first]+' ב־':'לברוח ל־')+C.sq(escape.j)+' (בכחול), ולכן זה לא מט.'});
  seen.add(fen);
}
const groups=JSON.parse(fs.readFileSync(new URL('chains.json',import.meta.url)));
assert.equal(groups.length,4);
for(const [group,rows] of groups.entries()){
  assert.equal(rows.length,50);
  for(const fen of rows){
    assert.ok(!seen.has(fen));seen.add(fen);
    let board=C.parse(fen);
    const pattern=patterns[group],{moves,escape}=chain(C,board,pattern);
    const hints=[],route=[];
    for(const [index,u] of moves.entries()){
      const m=C.from(board,u);
      if(index%2===0){
        const name=words[C.type(board.b[m.i])],king=board.b.indexOf('k');
        const direction=board.b[m.i]==='N'?'בקפיצה בצורת האות L':m.j%8===king%8?'לאורך הטור':m.j>>3===king>>3?'לאורך השורה':'באלכסון';
        hints.push('נסי לתת שח בעזרת '+name+' '+direction+'.');
        route.push(name+' ב־'+C.sq(m.j));
      }
      board=C.play(board,m);
    }
    const desc=['תני שח פעמיים, בכל פעם עם כלי אחר.','תני שח שלוש פעמים. בפעם השלישית חזרי לכלי הראשון.','תני שח עם שלושה כלים שונים, בזה אחר זה.','תני שח עם שלושה כלים שונים, ואז שוב עם הכלי הראשון.'][group];
    puzzles.push({id:puzzles.length,level:7+group,pattern,desc,fen,moves,escape,hints,
      explanation:'נתת שח בכל מהלך! סדר הכלים היה '+route.join(', ')+'. בכל פעם נשארה למלך רק דרך אחת לברוח. עכשיו הוא יכול לעבור רק ל־'+escape+', המשבצת הכחולה.'});
  }
}
const course=puzzles.slice().sort((a,b)=>a.level-b.level||a.id-b.id);
fs.writeFileSync(new URL('../assets/rabbit-puzzles.js',import.meta.url),'// Generated by scripts/generate-rabbit-puzzles.mjs. Stable IDs preserve progress.\nwindow.RabbitPuzzles='+JSON.stringify(course,null,2)+';\n');
console.log('Generated',course.length,'rabbit puzzles.');
