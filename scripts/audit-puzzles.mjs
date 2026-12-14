import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const lab=fs.readFileSync(new URL('../assets/lab.js',import.meta.url),'utf8');
const rabbit=fs.readFileSync(new URL('../assets/rabbit.js',import.meta.url),'utf8');
export const puzzles=JSON.parse(lab.match(/const PUZZLES=(\[.*?\]);/s)[1]);
const rabbitContext={window:{}};vm.runInNewContext(fs.readFileSync(new URL('../assets/rabbit-puzzles.js',import.meta.url),'utf8'),rabbitContext);
export const rabbits=Array.from(rabbitContext.window.RabbitPuzzles);
const core=lab.slice(lab.indexOf('const Chess='),lab.indexOf('const PUZZLES='));
export const Chess=vm.runInNewContext(core+';Chess',{});
assert.equal(puzzles.length,83);assert.equal(rabbits.length,214);assert.equal(new Set(rabbits.map(p=>p.fen)).size,214);
for(const p of [...puzzles,...rabbits]){
  let state=Chess.parse(p.fen);
  for(const line of p.lines||(p.accept?p.accept.map(u=>[u]):[p.moves])){
    state=Chess.parse(p.fen);
    for(const uci of line){const move=Chess.from(state,uci);assert.ok(move,`Illegal ${uci} in puzzle ${p.id||p.desc}`);state=Chess.play(state,move)}
    if(p.mate||p.desc?.startsWith('תני מט'))assert.ok(Chess.check(state)&&Chess.legal(state).length===0,`Missing mate: ${p.id||p.desc}`);
  }
}
for(const art of JSON.parse(fs.readFileSync(new URL('../assets/original-artwork.json',import.meta.url)))){
  assert.equal(createHash('sha256').update(fs.readFileSync(new URL('../'+art.path,import.meta.url))).digest('hex'),art.sha256);
}
console.log('PASS: 83 Chess Lab puzzles, 214 rabbit puzzles, all supplied moves legal, all final mates verified, 13 original images intact.');
