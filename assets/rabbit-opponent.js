/* A deliberately gentle opponent: one move of evaluation, with varied choices. */
(()=>{
  const C=window.RabbitRules;
  const initial='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const key=s=>{const fields=C.fen(s).split(' ').slice(0,4);if(s.ep>=0&&!C.legal(s).some(m=>m.ep))fields[3]='-';return fields.join(' ')};
  function replay(moves){
    if(!Array.isArray(moves)||moves.length>1500)throw new Error('Invalid game');
    let state=C.parse(initial);const keys=[key(state)];
    for(const u of moves){if(typeof u!=='string')throw new Error('Invalid move');const m=C.from(state,u);if(!m)throw new Error('Illegal saved move');state=C.play(state,m);keys.push(key(state))}
    return {state,keys};
  }
  function result(state,keys){
    const legal=C.legal(state);
    if(!legal.length)return C.check(state)?{over:true,text:state.t==='b'?'ניצחת! המלך השחור בשח, ואין לו דרך להינצל. זה מט. 🥕':'הפעם המחשב ניצח במט. אפשר לחזור מהלך ולנסות דרך אחרת.'}:{over:true,text:'תיקו: אין מהלך חוקי, אבל המלך אינו בשח. זה פט.'};
    const pieces=state.b.map((p,i)=>({p,i})).filter(x=>x.p&&C.type(x.p)!=='k');
    const bare=pieces.length===0||pieces.length===1&&['b','n'].includes(C.type(pieces[0].p));
    const bishops=pieces.length>0&&pieces.every(x=>C.type(x.p)==='b')&&new Set(pieces.map(x=>((x.i>>3)+(x.i%8))%2)).size===1;
    const repeats=keys.filter(k=>k===key(state)).length;
    if(bare||bishops)return {over:true,text:'תיקו: הכלים שנשארו אינם יכולים לתת מט.'};
    if(state.half>=150||repeats>=5)return {over:true,text:'המשחק הסתיים בתיקו לפי כלל החזרה או מספר המהלכים.'};
    return {over:false,claim:state.half>=100||repeats>=3};
  }
  function choose(state,random=Math.random){
    const side=state.t,sign=side==='w'?1:-1;
    const choices=C.legal(state).map(m=>{
      const next=C.play(state,m),replies=C.legal(next);
      if(!replies.length)return {m,score:C.check(next)?100000:0};
      const p=C.type(state.b[m.i]),row=m.j>>3,col=m.j%8;
      const centre=3.5-Math.abs(3.5-col)+3.5-Math.abs(3.5-row);
      let score=C.material(next)*sign+centre*(p==='n'||p==='b'?20:5);
      if(p==='p')score+=(side==='w'?6-row:row-1)*7;
      if(m.castle)score+=45;
      // Only notice immediate captures; there is no deep tactical search.
      let danger=0;
      for(const reply of replies)if(next.b[reply.j])danger=Math.max(danger,C.val[C.type(next.b[reply.j])]);
      score-=danger*.55;
      score+=(random()-.5)*260;
      return {m,score};
    });
    choices.sort((a,b)=>b.score-a.score);return choices[0]?.m||null;
  }
  window.RabbitOpponent={initial,key,replay,result,choose};
})();
