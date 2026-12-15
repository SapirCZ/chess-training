import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context={window:{}};
for(const file of ['rabbit-rules.js','rabbit-opponent.js','rabbit-puzzles.js'])vm.runInNewContext(fs.readFileSync(new URL('../assets/'+file,import.meta.url),'utf8'),context);
const C=context.window.RabbitRules,O=context.window.RabbitOpponent,puzzles=context.window.RabbitPuzzles;
test('432 unique, ordered elementary lessons; original IDs and data preserved',()=>{
  assert.equal(puzzles.length,432);assert.equal(new Set(puzzles.map(p=>p.id)).size,432);assert.equal(new Set(puzzles.map(p=>p.fen)).size,432);
  const original=JSON.parse(fs.readFileSync(new URL('../assets/rabbit-original.json',import.meta.url)));
  original.forEach((p,id)=>{const actual=puzzles.find(p=>p.id===id);for(const [key,value]of Object.entries(p))assert.equal(JSON.stringify(actual[key]),JSON.stringify(value))});
  for(let i=0;i<puzzles.length;i++){
    const p=puzzles[i];assert.ok(p.explanation.length>40);if(i)assert.ok(p.level>=puzzles[i-1].level);
    const start=C.parse(p.fen);if(p.id>=14){assert.equal(C.check(start),false);assert.equal(C.check(start,'b'),false);assert.ok(![...start.b.slice(0,8),...start.b.slice(56)].some(p=>p==='p'||p==='P'))}
    for(const line of p.accept?p.accept.map(u=>[u]):[p.moves]){
      let s=start;for(const u of line){const m=C.from(s,u);assert.ok(m);s=C.play(s,m)}
      if(p.level===3||p.level===5){assert.equal(C.check(s),true);assert.equal(C.legal(s).length,0)}
    }
  }
});
test('full-game opening, replay, castling and castling-through-check rejection',()=>{
  let {state}=O.replay(['e2e4','e7e5','g1f3','b8c6','f1c4','g8f6','e1g1']);assert.equal(state.b[C.idx('f1')],'R');assert.equal(state.b[C.idx('g1')],'K');assert.ok(!state.cast.includes('K'));
  state=C.parse('4kr2/8/8/8/8/8/8/4K2R w K - 0 1');assert.equal(C.from(state,'e1g1'),undefined);
  assert.throws(()=>O.replay(['e2e5']));assert.throws(()=>O.replay('bad'));
});
test('en passant removes the bypassed pawn; promotion offers four choices',()=>{
  let {state}=O.replay(['e2e4','a7a6','e4e5','d7d5','e5d6']);assert.equal(state.b[C.idx('d5')],'');assert.equal(state.b[C.idx('d6')],'P');
  state=C.parse('7k/P7/8/8/8/8/8/7K w - - 0 1');assert.equal(C.legal(state).filter(m=>m.promo).length,4);
  assert.equal(C.play(state,C.from(state,'a7a8n')).b[0],'N');
});
test('mate, stalemate, insufficient pieces and claimable/automatic draws',()=>{
  const mate=C.parse('7k/6Q1/5K2/8/8/8/8/8 b - - 0 1');assert.match(O.result(mate,[]).text,/ניצחת/);
  const stale=C.parse('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');assert.match(O.result(stale,[]).text,/פט/);
  for(const fen of ['7k/8/8/8/8/8/8/K7','7k/8/8/8/8/8/8/KB6','7k/8/8/8/8/8/8/KN6'])assert.equal(O.result(C.parse(fen),[]).over,true);
  const s=C.parse(O.initial);assert.equal(O.result(s,Array(3).fill(O.key(s))).claim,true);assert.equal(O.result(s,Array(5).fill(O.key(s))).over,true);
  s.half=100;assert.equal(O.result(s,[]).claim,true);s.half=150;assert.equal(O.result(s,[]).over,true);
});
test('easy opponent plays legal moves, completes a game and can be replayed',()=>{
  let seed=9;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  let {state,keys}=O.replay([]);const moves=[];
  for(let ply=0;ply<180&&!O.result(state,keys).over;ply++){
    const m=O.choose(state,random);assert.ok(m);assert.ok(C.from(state,C.uci(m)));moves.push(C.uci(m));state=C.play(state,m);keys.push(O.key(state));
  }
  assert.ok(moves.length>10);assert.equal(O.result(state,keys).over,true);assert.equal(C.fen(O.replay(moves).state),C.fen(state));
});

test('two different pieces, forced reply, check with a legal escape',()=>{
  const lessons=puzzles.filter(p=>p.level===6);
  assert.equal(lessons.length,18);
  for(const p of lessons){
    const start=C.parse(p.fen);
    assert.ok(!C.legal(start).some(m=>C.check(C.play(start,m))));
    const [a,b,c]=p.moves;
    const take=C.from(start,a),next=C.play(start,take);
    assert.equal(start.b[take.j],'n');
    assert.equal(C.legal(next).length,1);
    const after=C.play(next,C.from(next,b)),check=C.from(after,c);
    assert.notEqual(after.b[check.i],start.b[take.i]);
    const end=C.play(after,check);
    assert.ok(C.check(end)&&C.legal(end).some(m=>C.sq(m.j)===p.escape));
  }
});

test('advanced checks have one valid choice per turn and one non-capturing escape',()=>{
  for(const [i,pattern] of ['01','010','012','0120'].entries()){
    const group=puzzles.filter(p=>p.level===7+i);
    assert.equal(group.length,50);
    for(const p of group){
      let s=C.parse(p.fen);const used=[];
      assert.equal(p.moves.length,pattern.length*2-1);
      for(let n=0;n<pattern.length;n++){
        const valid=C.legal(s).filter(m=>{
          if(used[pattern[n]]?used[pattern[n]]!==s.b[m.i]:used.includes(s.b[m.i]))return false;
          const t=C.play(s,m),rs=C.legal(t);
          return C.check(t)&&rs.length===1&&!t.b[rs[0].j];
        });
        assert.equal(valid.length,1);
        const m=valid[0];assert.equal(C.uci(m),p.moves[n*2]);
        used[pattern[n]]=s.b[m.i];assert.ok(p.hints[n]);
        const t=C.play(s,m),reply=C.legal(t)[0];
        if(n===pattern.length-1)assert.equal(C.sq(reply.j),p.escape);
        else assert.equal(C.uci(reply),p.moves[n*2+1]);
        s=C.play(t,reply);
      }
    }
  }
});
