/* Position-specific teaching. Rules: https://handbook.fide.com/chapter/E012023 */
(() => {
  'use strict';
  const nouns = {p:'הרגלי',n:'הפרש',b:'הרץ',r:'הצריח',q:'המלכה',k:'המלך'};
  const directions = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  const inside = (r,c) => r >= 0 && r < 8 && c >= 0 && c < 8;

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
      if(p&&Chess.color(p)===side)reason='תפוסה בידי '+describeHere(square)+'; המלך אינו יכול לעבור לכלי מאותו צבע.';
      else if(p&&Chess.type(p)==='k')reason='זו משבצת המלך היריב; המלך אינו יכול ללכוד מלך.';
      else {
        const next=Chess.play(state,{i:king,j:square});
        threats=attackers(Chess,next.b,square,enemy);
        allowed=legal.some(m=>m.i===king&&m.j===square);
        reason=allowed?'המלך יכול להגיע לכאן במהלך חוקי'+(inCheck?' ולהיחלץ מהשח.':'.'):
          'אחרי '+(p?'לכידת הכלי':'מעבר המלך')+' המשבצת מותקפת בידי '+threatText(next.b,threats)+'.';
      }
      escapes.push({square,allowed,reason,attackers:threats});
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
          'לכידה באמצעות '+moveText(m)+' אינה חוקית: המלך נשאר בשח מ־'+afterThreats(m)+'.');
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
        if(!candidates.length)blocking.push('אף כלי של הצד שבשח אינו יכול להתייצב במשבצות האלה כדי לחסום את השח.');
        for(const m of candidates) {
          const allowed=legal.some(l=>Chess.uci(l)===Chess.uci(m));
          blocking.push(allowed?'אפשר לחסום באמצעות '+moveText(m)+', וכך להסיר את השח.':
            'חסימה באמצעות '+moveText(m)+' אינה מספיקה: המלך נשאר בשח מ־'+afterThreats(m)+'.');
        }
      }
    }
    return {status,inCheck,king,kingName:pieceName(Chess,state.b,king),legalCount:legal.length,checking,escapes,captures,blocking,legalExamples:uniqueMoves(legal).slice(0,3).map(moveText)};
  }

  function render(container,Chess,state) {
    if(!container)return;
    const report=analyze(Chess,state);container.textContent='';if(!report)return;
    container.dataset.status=report.status;
    const doc=container.ownerDocument;
    function element(tag,text,parent=container) {
      const e=doc.createElement(tag);
      if(text)for(const part of text.split(/([a-h][1-8])/g)) {
        if(/^[a-h][1-8]$/.test(part)){const bdi=doc.createElement('bdi');bdi.dir='ltr';bdi.textContent=part;e.appendChild(bdi)}
        else e.appendChild(doc.createTextNode(part));
      }
      parent.appendChild(e);return e;
    }
    const title={checkmate:'למה זה מט?',check:'יש שח — למה זה עדיין לא מט?',stalemate:'זה פט — תיקו',playing:'כאן עדיין אין מט'};
    const heading=element('h3',title[report.status]);heading.id='positionExplanationTitle';
    container.setAttribute('aria-labelledby',heading.id);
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
      element('td',Chess.sq(escape.square),row);element('td',escape.reason,row);
    }
    element('h4','האם אפשר ללכוד את הכלי שנותן שח?');
    const captures=element('ul');for(const text of report.captures)element('li',text,captures);
    element('h4','האם אפשר לחסום את השח?');
    const blocks=element('ul');for(const text of report.blocking)element('li',text,blocks);
    element('p',report.status==='checkmate'?'לכן זה מט: המלך בשח ואין אף מהלך חוקי שמציל אותו — לא בריחה, לא לכידה ולא חסימה.':
      'זה עדיין לא מט: יש '+report.legalCount+' תגובות חוקיות. למשל: '+report.legalExamples.join('; ')+'.').className='mate-verdict';
  }
  globalThis.ChessTeaching=Object.freeze({analyze,render});
})();
