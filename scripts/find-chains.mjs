import fs from 'node:fs';
import {chain,patterns} from './check-chains.mjs';
globalThis.window={};await import('../assets/rabbit-rules.js');
const C=window.RabbitRules,all=[],seen=new Set();
let seed=1929;
const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)};
for(const pattern of patterns){
  const rows=[];
  for(let n=0;rows.length<50;n++){
    if(n%50000===0)console.log(pattern,n,rows.length);
    if(n>3000000)throw Error('search exhausted');
    const s=C.parse('8/8/8/8/8/8/8/8');
    let bk=rand(64),wk=rand(64);
    if(Math.max(Math.abs((bk>>3)-(wk>>3)),Math.abs(bk%8-wk%8))>4||bk===wk)continue;
    s.b[bk]='k';s.b[wk]='K';
    const pool=[...'RBNQ'];
    for(let i=0;i<new Set(pattern).size;i++){
      let j=rand(64);while(s.b[j])j=rand(64);
      s.b[j]=pool.splice(rand(pool.length),1)[0];
    }
    const result=chain(C,s,pattern);
    if(!result)continue;
    const key=result.moves.join();
    if(seen.has(key))continue;
    seen.add(key);rows.push(C.fen(s).split(' ')[0]);
  }
  console.log(pattern,'done');all.push(rows);
}
fs.writeFileSync(new URL('chains.json',import.meta.url),JSON.stringify(all,null,2)+'\n');
