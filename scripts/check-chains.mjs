// Find direct checks with exactly one legal escape, and no possible capture.
export function forcingChecks(C,s){
  const options=[];
  for(const m of C.legal(s)){
    const next=C.play(s,m);
    if(!C.check(next))continue;
    const replies=C.legal(next);
    if(replies.length!==1||next.b[replies[0].j])continue;
    options.push([m,replies[0]]);
  }
  return options;
}

export function chain(C,s,pattern){
  if(C.check(s)||C.check(s,'b'))return;
  const moves=[],pieces=[],kings=new Set([s.b.indexOf('k')]);
  for(const label of pattern){
    const options=forcingChecks(C,s).filter(([m])=>{
      const piece=s.b[m.i];
      return pieces[label]?pieces[label]===piece:!pieces.includes(piece);
    });
    if(options.length!==1)return;
    const [move,escape]=options[0],piece=s.b[move.i];
    const t=C.play(s,move),alone=t.b.map((p,i)=>i===move.j?p:'');
    if(!C.attacked(alone,t.b.indexOf('k'),'w')||kings.has(escape.j))return;
    kings.add(escape.j);pieces[label]=piece;
    moves.push(C.uci(move),C.uci(escape));s=C.play(t,escape);
  }
  return {escape:moves.pop().slice(2),moves};
}
export const patterns=['01','010','012','0120'];
