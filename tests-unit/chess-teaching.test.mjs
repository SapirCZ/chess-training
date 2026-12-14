import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Chess,puzzles} from '../scripts/audit-puzzles.mjs';
const context=vm.createContext({});
vm.runInContext(fs.readFileSync(new URL('../assets/chess-teaching.js',import.meta.url),'utf8'),context);
const analyze=fen=>context.ChessTeaching.analyze(Chess,Chess.parse(fen));

test('rook mate identifies each escape square and its actual defender',()=>{
  const report=analyze('8/5p2/3n4/B6R/1P2N3/8/8/5K1k b - - 1 1');
  assert.equal(report.status,'checkmate');assert.equal(report.legalCount,0);
  assert.match(report.checking[0].text,/הצריח הלבן ב־h5/);
  const rows=new Map(report.escapes.map(r=>[Chess.sq(r.square),r]));
  assert.deepEqual([...rows.keys()].sort(),['g1','g2','h2']);
  assert.match(rows.get('g1').reason,/המלך הלבן ב־f1/);
  assert.match(rows.get('h2').reason,/הצריח הלבן ב־h5/);
  assert.ok(report.blocking.some(s=>s.includes('h4, h3, h2')));
});
test('protected queen cannot be captured by the king',()=>{
  const report=analyze('7k/6Q1/5K2/8/8/8/8/8 b - - 0 1');
  assert.equal(report.status,'checkmate');
  assert.ok(report.captures.some(s=>s.includes('המלכה הלבנה ב־g7')&&s.includes('המלך הלבן ב־f6')));
  assert.ok(report.blocking.some(s=>s.includes('אין משבצת בין')));
});
test('king-capture explanation removes the captured piece before detecting x-rays',()=>{
  const report=analyze('7k/7R/5K2/8/8/8/8/7R b - - 0 1');
  const escape=report.escapes.find(r=>Chess.sq(r.square)==='h7');
  assert.equal(report.status,'check');assert.equal(escape.allowed,false);
  assert.match(escape.reason,/הצריח הלבן ב־h1/);
  assert.doesNotMatch(escape.reason,/הצריח הלבן ב־h7/);
});
test('a legal block makes a checking position non-mate',()=>{
  const report=analyze('4k3/8/8/8/8/8/5R2/4K2r w - - 0 1');
  assert.equal(report.status,'check');
  assert.ok(report.blocking.some(s=>s.startsWith('אפשר לחסום')&&s.includes('f2 אל f1')));
});
test('a legal capture of the checker is explained as an available defense',()=>{
  const report=analyze('4k3/8/8/8/8/8/7R/4K2r w - - 0 1');
  assert.equal(report.status,'check');
  assert.ok(report.captures.some(s=>s.startsWith('אפשר ללכוד')&&s.includes('h2 אל h1')));
});
test('stalemate is never labelled checkmate',()=>{
  const report=analyze('7k/5K2/6Q1/8/8/8/8/8 b - - 0 1');
  assert.equal(report.status,'stalemate');assert.equal(report.inCheck,false);assert.equal(report.legalCount,0);
});
test('a pinned rook still protects a square against king capture',()=>{
  const report=analyze('4r3/8/8/8/8/5k2/4RQ2/4K3 b - - 0 1');
  const escape=report.escapes.find(r=>Chess.sq(r.square)==='f2');
  assert.equal(escape.allowed,false);assert.match(escape.reason,/הצריח הלבן ב־e2/);
});
test('en passant can capture a checking pawn on a different destination square',()=>{
  const report=analyze('7k/8/8/3Pp3/3K4/8/8/8 w - e6 0 2');
  assert.equal(report.status,'check');
  assert.ok(report.captures.some(s=>s.startsWith('אפשר ללכוד')&&s.includes('e5')&&s.includes('d5 אל e6 (דרך הילוכו)')));
});
test('double check keeps both attackers and permits a king escape when available',()=>{
  const report=analyze('7k/8/8/8/1b6/8/8/r3K3 w - - 0 1');
  assert.equal(report.status,'check');assert.equal(report.checking.length,2);
  assert.ok(report.blocking.some(s=>s.includes('שח כפול')));
});
test('every authored mate ending gets a complete, consistent explanation',()=>{
  for(const p of puzzles.filter(p=>p.mate)) {
    let state=Chess.parse(p.fen);for(const u of p.lines[0])state=Chess.play(state,Chess.from(state,u));
    const r=context.ChessTeaching.analyze(Chess,state);
    assert.equal(r.status,'checkmate','puzzle '+p.id);assert.ok(r.checking.length);
    assert.ok(r.escapes.every(e=>!e.allowed&&e.reason&&!e.reason.includes('undefined')));
    assert.ok(r.captures.length&&r.blocking.length);
    assert.ok([...r.captures,...r.blocking].every(s=>!s.startsWith('אפשר ')));
  }
});
test('puzzle 13: the white f6 pawn protects g7; a black pawn would not',()=>{
  const p=puzzles.find(p=>p.id===13);let state=Chess.parse(p.fen);
  for(const u of p.lines[0])state=Chess.play(state,Chess.from(state,u));
  assert.equal(state.b[Chess.idx('f6')],'P');assert.equal(Chess.from(state,'g8g7'),undefined);
  const r=context.ChessTeaching.analyze(Chess,state),escape=r.escapes.find(e=>Chess.sq(e.square)==='g7');
  assert.equal(r.status,'checkmate');assert.ok(escape.attackers.includes(Chess.idx('f6')));
  const misleading={...state,b:state.b.slice()};misleading.b[Chess.idx('f6')]='p';
  assert.ok(Chess.from(misleading,'g8g7'),'The user is right if the pawn is visually mistaken for black.');
});
