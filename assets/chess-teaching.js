/* Position-specific teaching. Rules: https://handbook.fide.com/chapter/E012023 */
(() => {
  'use strict';
  const nouns = {p:'החייל',n:'הפרש',b:'הרץ',r:'הצריח',q:'המלכה',k:'המלך'};
  const directions = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  const inside = (r,c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  const views=new WeakMap(),boardListeners=new WeakMap();

  function writeText(e,text) {
    e.textContent='';const doc=e.ownerDocument;
    for(const part of text.split(/([a-h][1-8])/g)) {
      if(/^[a-h][1-8]$/.test(part)){const bdi=doc.createElement('bdi');bdi.dir='ltr';bdi.textContent=part;e.appendChild(bdi)}
      else e.appendChild(doc.createTextNode(part));
    }
  }
  function clearBoard(board) {
    if(!board)return;
    board.querySelectorAll('.mate-overlay').forEach(e=>e.remove());
    for(const e of board.querySelectorAll('.square')) {
      e.classList.remove('visual-checker','visual-king','visual-danger','visual-own','visual-safe','visual-focus');
      e.removeAttribute('data-visual-state');
      if(e.getAttribute('aria-describedby')==='visualReason')e.removeAttribute('aria-describedby');
    }
    const listener=boardListeners.get(board);if(listener){board.removeEventListener('click',listener);boardListeners.delete(board)}
  }

  function demonstration(container,element,Chess,state,report,{board,flipped=false}) {
    clearBoard(board);if(!board||!report.inCheck)return null;
    const key=Chess.fen(state);let view=views.get(container);
    if(!view||view.key!==key) {
      const subtle=report.escapes.find(e=>!e.allowed&&e.attackers.some(a=>!report.checking.some(c=>c.square===a)));
      view={key,show:true,square:(subtle||report.escapes[0])?.square};views.set(container,view);
    }
    const panel=element('section','');panel.className='mate-visual';panel.id='mateVisual';
    element('h4','הדגמה על הלוח',panel);
    const toggle=element('button','',panel);toggle.type='button';toggle.id='visualToggle';
    const legend=element('p','חץ אדום: שח · חץ טורקיז: שליטה במשבצת שנבחרה · ×: משבצת מאוימת · מסגרת זהובה: כלי מאותו הצבע',panel);legend.className='visual-legend';
    element('p','געו במשבצת מסומנת על הלוח או בחרו אותה כאן כדי לראות מה מונע מהמלך לעבור אליה.',panel);
    const choices=element('div','',panel);choices.className='visual-choices';choices.setAttribute('role','group');choices.setAttribute('aria-label','בחירת משבצת להדגמה');
    const reason=element('p','',panel);reason.id='visualReason';reason.setAttribute('aria-live','polite');
    function choose(square){view.square=square;view.show=true;draw()}
    function button(parent,square) {
      const b=element('button',Chess.sq(square),parent);b.type='button';b.dataset.escapeSquare=Chess.sq(square);
      b.setAttribute('aria-label','הסבר על המשבצת '+Chess.sq(square));b.onclick=()=>choose(square);return b;
    }
    for(const escape of report.escapes)button(choices,escape.square);
    function draw() {
      clearBoard(board);
      toggle.textContent=view.show?'הסתרת הסימונים':'הצגת הסימונים';toggle.setAttribute('aria-pressed',String(view.show));
      const selected=report.escapes.find(e=>e.square===view.square);
      writeText(reason,selected?'המשבצת '+Chess.sq(selected.square)+': '+selected.reason:'בחרו משבצת סמוכה למלך.');
      for(const b of container.querySelectorAll('[data-escape-square]'))b.setAttribute('aria-pressed',String(view.show&&b.dataset.escapeSquare===Chess.sq(view.square)));
      if(!view.show)return;
      const doc=board.ownerDocument,ns='http://www.w3.org/2000/svg';
      function svgElement(tag,attrs,parent){const e=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));parent.appendChild(e);return e}
      const svg=doc.createElementNS(ns,'svg');svg.classList.add('mate-overlay');svg.setAttribute('viewBox','0 0 800 800');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');board.appendChild(svg);
      const defs=svgElement('defs',{},svg);
      for(const [name,color] of [['check','#ff7d83'],['guard','#45dbd0']]) {
        const marker=svgElement('marker',{id:'mate-arrow-'+name,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:3.2,markerHeight:3.2,orient:'auto'},defs);
        svgElement('path',{d:'M 0 0 L 10 5 L 0 10 z',fill:color},marker);
      }
      const center=i=>{const j=flipped?63-i:i;return {x:(j%8+.5)*100,y:(Math.floor(j/8)+.5)*100}};
      const cell=i=>board.querySelector('.square[data-i="'+i+'"]');
      function arrow(from,to,kind) {
        const a=center(from),b=center(to),dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<1)return;
        svgElement('line',{x1:a.x+dx/d*23,y1:a.y+dy/d*23,x2:b.x-dx/d*28,y2:b.y-dy/d*28,stroke:kind==='check'?'#ff7d83':'#45dbd0','stroke-width':10,'stroke-linecap':'round','marker-end':'url(#mate-arrow-'+kind+')','data-from':Chess.sq(from),'data-to':Chess.sq(to),'data-kind':kind},svg);
      }
      cell(report.king)?.classList.add('visual-king');
      for(const c of report.checking){cell(c.square)?.classList.add('visual-checker');arrow(c.square,report.king,'check')}
      for(const escape of report.escapes) {
        const el=cell(escape.square),p=center(escape.square),kind=escape.allowed?'safe':escape.blocked?'own':'danger';
        el?.classList.add('visual-'+kind);if(el)el.dataset.visualState=kind;
        if(kind==='danger')svgElement('path',{d:`M ${p.x+23} ${p.y-39} l 16 16 m 0 -16 l -16 16`,stroke:'#ff7d83','stroke-width':5,'stroke-linecap':'round',fill:'none'},svg);
        if(kind==='safe')svgElement('circle',{cx:p.x+31,cy:p.y-31,r:8,stroke:'#8fd4ae','stroke-width':5,fill:'none'},svg);
      }
      if(selected) {
        const el=cell(selected.square);el?.classList.add('visual-focus');el?.setAttribute('aria-describedby','visualReason');
        for(const attacker of selected.attackers)arrow(attacker,selected.square,'guard');
      }
      const listener=e=>{const el=e.target.closest?.('.square');if(el){const square=Number(el.dataset.i);if(report.escapes.some(r=>r.square===square))choose(square)}};
      board.addEventListener('click',listener);boardListeners.set(board,listener);
    }
    toggle.onclick=()=>{view.show=!view.show;draw()};draw();
    return {button,refresh:draw};
  }

  function pieceName(Chess,board,i) {
    const p=board[i],kind=Chess.type(p),white=Chess.color(p)==='w';
    return nouns[kind]+' '+(kind==='q'?(white?'הלבנה':'השחורה'):(white?'הלבן':'השחור'));
  }
  function describe(Chess,board,i) { return pieceName(Chess,board,i)+' ב־'+Chess.sq(i); }

  // Retain every blocker. Removing other attacking pieces would invent x-rays.
  // Pinned pieces still attack squares for king safety (FIDE article 3.1.3).
  function attackers(Chess,board,target,side) {
    const out=[],tr=target>>3,tc=target%8;
    for(let i=0;i<64;i++) {
      const p=board[i];if(!p||Chess.color(p)!==side||i===target)continue;
      const kind=Chess.type(p),r=i>>3,c=i%8,dr=tr-r,dc=tc-c;
      if(kind==='p') { if(dr===(side==='w'?-1:1)&&Math.abs(dc)===1)out.push(i);continue; }
      if(kind==='n') { if(Math.abs(dr)*Math.abs(dc)===2)out.push(i);continue; }
      if(kind==='k') { if(Math.max(Math.abs(dr),Math.abs(dc))===1)out.push(i);continue; }
      const diagonal=Math.abs(dr)===Math.abs(dc),straight=dr===0||dc===0;
      if(!(kind==='q'&&(straight||diagonal)||kind==='b'&&diagonal||kind==='r'&&straight))continue;
      const sr=Math.sign(dr),sc=Math.sign(dc);let rr=r+sr,cc=c+sc,clear=true;
      while(rr!==tr||cc!==tc) { if(board[rr*8+cc]){clear=false;break}rr+=sr;cc+=sc; }
      if(clear)out.push(i);
    }
    return out;
  }
  function between(a,b) {
    const ar=a>>3,ac=a%8,br=b>>3,bc=b%8,dr=br-ar,dc=bc-ac;
    if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc)))return [];
    const sr=Math.sign(dr),sc=Math.sign(dc),out=[];let r=ar+sr,c=ac+sc;
    while(r!==br||c!==bc){out.push(r*8+c);r+=sr;c+=sc}return out;
  }
  function uniqueMoves(moves) {
    const seen=new Set();return moves.filter(m=>{const key=m.i+':'+m.j+':'+!!m.ep;if(seen.has(key))return false;seen.add(key);return true});
  }

  function analyze(Chess,state) {
    const side=state.t,enemy=Chess.opp(side),king=state.b.indexOf(side==='w'?'K':'k');
    if(king<0)return null;
    const legal=Chess.legal(state),inCheck=Chess.check(state),checkers=attackers(Chess,state.b,king,enemy);
    const status=inCheck?(legal.length?'check':'checkmate'):(legal.length?'playing':'stalemate');
    const describeHere=i=>describe(Chess,state.b,i);
    const threatText=(board,indices)=>indices.map(i=>describe(Chess,board,i)).join(' וגם ');
    const moves=uniqueMoves(Chess.pseudo(state));
    const captureSquare=m=>m.ep?m.j+(side==='w'?8:-8):m.j;
    const moveText=m=>describeHere(m.i)+' אל '+Chess.sq(m.j)+(m.ep?' (דרך הילוכו)':'');
    const afterThreats=m=>{
      const next=Chess.play(state,m),k=next.b.indexOf(side==='w'?'K':'k');
      return threatText(next.b,attackers(Chess,next.b,k,enemy));
    };
    const escapes=[];
    for(const [dr,dc] of directions) {
      const r=(king>>3)+dr,c=king%8+dc;if(!inside(r,c))continue;
      const square=r*8+c,p=state.b[square];let reason,threats=[],allowed=false;
      const blocked=!!p&&Chess.color(p)===side;
      if(blocked)reason='תפוסה בידי '+describeHere(square)+'; המלך אינו יכול לעבור למשבצת שתפוסה בכלי מאותו הצבע.';
      else if(p&&Chess.type(p)==='k')reason='זו משבצת המלך היריב; המלך אינו יכול ללכוד מלך.';
      else {
        const next=Chess.play(state,{i:king,j:square});
        threats=attackers(Chess,next.b,square,enemy);
        allowed=legal.some(m=>m.i===king&&m.j===square);
        reason=allowed?'המלך יכול להגיע לכאן במהלך חוקי'+(inCheck?' ולהיחלץ מהשח.':'.'):
          'אחרי '+(p?'לכידת הכלי':'מעבר המלך')+' המשבצת מותקפת בידי '+threatText(next.b,threats)+'.';
      }
      escapes.push({square,allowed,blocked,reason,attackers:threats});
    }
    const checking=checkers.map(i=>{
      const kind=Chess.type(state.b[i]),path=['q','r','b'].includes(kind)?between(i,king):[];
      const dr=Math.abs((i>>3)-(king>>3)),dc=Math.abs(i%8-king%8);
      const manner=kind==='n'?'בקפיצת פרש בצורת L':kind==='p'?'באלכסון קדימה':kind==='k'?'ממשבצת סמוכה':dr&&dc?'באלכסון':dr?'לאורך הטור':'לאורך השורה';
      return {square:i,path,text:describeHere(i)+' '+(kind==='q'?'תוקפת':'תוקף')+' את המלך '+manner+(path.length?', דרך '+path.map(Chess.sq).join(', '):'')+'.'};
    });
    const captures=[];
    if(inCheck)for(const checker of checkers) {
      const candidates=uniqueMoves(moves.filter(m=>captureSquare(m)===checker));
      if(!candidates.length)captures.push('אף כלי של הצד שבשח אינו יכול להגיע אל '+Chess.sq(checker)+' כדי ללכוד את '+pieceName(Chess,state.b,checker)+'.');
      for(const m of candidates) {
        const allowed=legal.some(l=>Chess.uci(l)===Chess.uci(m));
        captures.push(allowed?'אפשר ללכוד את '+describeHere(checker)+' באמצעות '+moveText(m)+', ולהסיר את השח.':
          Chess.type(state.b[m.i])==='k'?'המלך אינו יכול ללכוד את '+describeHere(checker)+': אחרי הלכידה המשבצת מוגנת בידי '+afterThreats(m)+'.':
          'לכידה באמצעות '+moveText(m)+' אינה חוקית: המלך נשאר מאוים בידי '+afterThreats(m)+'.');
      }
    }
    const blockingSquares=[...new Set(checking.flatMap(c=>c.path))];
    const blocking=[];
    if(inCheck) {
      if(checkers.length>1)blocking.push('זהו שח כפול: יותר מכלי אחד תוקף את המלך. תגובה חוקית צריכה להסיר את כל האיומים יחד.');
      if(!blockingSquares.length)blocking.push('אין משבצת בין הכלי התוקף למלך שאפשר לחסום: השח מגיע מכלי סמוך או מפרש.');
      else {
        blocking.push('משבצות החסימה האפשריות לאורך קו השח: '+blockingSquares.map(Chess.sq).join(', ')+'.');
        const candidates=uniqueMoves(moves.filter(m=>Chess.type(state.b[m.i])!=='k'&&blockingSquares.includes(m.j)));
        if(!candidates.length)blocking.push('אין כלי שיכול להגיע למשבצות האלה ולחסום את השח.');
        for(const m of candidates) {
          const allowed=legal.some(l=>Chess.uci(l)===Chess.uci(m));
          blocking.push(allowed?'אפשר לחסום באמצעות '+moveText(m)+', וכך להסיר את השח.':
            'חסימה באמצעות '+moveText(m)+' אינה מספיקה: המלך נשאר מאוים בידי '+afterThreats(m)+'.');
        }
      }
    }
    return {status,inCheck,king,kingName:pieceName(Chess,state.b,king),legalCount:legal.length,checking,escapes,captures,blocking,legalExamples:uniqueMoves(legal).slice(0,3).map(moveText)};
  }

  function render(container,Chess,state,options={}) {
    if(!container)return;
    const report=analyze(Chess,state);container.textContent='';if(!report)return;
    container.dataset.status=report.status;
    const doc=container.ownerDocument;
    function element(tag,text,parent=container) {
      const e=doc.createElement(tag);
      if(text)writeText(e,text);
      parent.appendChild(e);return e;
    }
    const title={checkmate:'למה זה מט?',check:'יש שח — למה זה עדיין לא מט?',stalemate:'זה פט — תיקו',playing:'כאן עדיין אין מט'};
    const heading=element('h3',title[report.status]);heading.id='positionExplanationTitle';
    container.setAttribute('aria-labelledby',heading.id);
    const visual=demonstration(container,element,Chess,state,report,options);
    if(!report.inCheck) {
      element('p',report.kingName+' ב־'+Chess.sq(report.king)+' אינו בשח.');
      element('p',report.status==='stalemate'?'לצד שתורו לשחק אין אף מהלך חוקי, אבל המלך אינו מאוים. לכן זה פט והתוצאה היא תיקו.':'מט דורש גם שח וגם היעדר מהלך חוקי שמציל את המלך. כאן יש '+report.legalCount+' מהלכים חוקיים.');
      if(report.legalExamples.length)element('p','למשל: '+report.legalExamples.join('; ')+'.');
      return;
    }
    element('p',report.kingName+' ב־'+Chess.sq(report.king)+' נמצא בשח.');
    for(const checker of report.checking)element('p',checker.text);
    element('h4',report.status==='checkmate'?'למה המלך לא יכול לברוח?':'האם המלך יכול לברוח?');
    element('p','אלה כל המשבצות הסמוכות שעל הלוח:');
    const table=element('table'),head=element('thead','',table),tr=element('tr','',head);
    for(const label of ['משבצת','מה קורה אם המלך עובר אליה?']){const th=element('th',label,tr);th.scope='col'}
    const body=element('tbody','',table);
    for(const escape of report.escapes) {
      const row=element('tr','',body);row.dataset.allowed=String(escape.allowed);
      const coordinate=element('td','',row);if(visual)visual.button(coordinate,escape.square);else writeText(coordinate,Chess.sq(escape.square));element('td',escape.reason,row);
    }
    element('h4','האם אפשר ללכוד את הכלי שנותן שח?');
    const captures=element('ul');for(const text of report.captures)element('li',text,captures);
    element('h4','האם אפשר לחסום את השח?');
    const blocks=element('ul');for(const text of report.blocking)element('li',text,blocks);
    element('p',report.status==='checkmate'?'לכן זה מט: המלך בשח ואין אף מהלך חוקי שמציל אותו — לא בריחה, לא לכידה ולא חסימה.':
      'זה עדיין לא מט: יש '+report.legalCount+' תגובות חוקיות. למשל: '+report.legalExamples.join('; ')+'.').className='mate-verdict';
    visual?.refresh();
  }
  globalThis.ChessTeaching=Object.freeze({analyze,render,clearBoard});
})();
