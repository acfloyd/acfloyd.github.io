// Rule checks. node checks.js [git ref to compare with, default HEAD]  Every line should say ok.
const load=require('./load'),E=load(),O=load(process.argv[2]||'HEAD');let failed=0;
// ponds of 8 unless a check asks for 10, so the two versions can be compared
const fresh=E.fresh;E.fresh=(q,n=8)=>fresh(q,n);if(O.names){const f=O.fresh;O.fresh=(q,n=8)=>f(q,n)}
const ok=(name,good,info='')=>{if(!good)failed++;console.log(good?'ok  ':'FAIL',name,info)};
const block=f=>f();

block(()=>{let bad=0;for(let s=1;s<3000;s++)if(JSON.stringify(E.world(s))!==JSON.stringify(O.world(s)))bad++;ok('hidden crosses unchanged, so live ponds keep theirs',!bad,bad)});

block(()=>{let bad=0;for(let n=1;n<=5000;n++){const w=E.world(n*7+1);for(const f of['shell','skin']){const h=new Set([0,1,2]);for(let go=1;go;){go=0;for(const i of[...h])for(const j of[...h]){const c=w[f][E.pk(i,j)];if(!h.has(c)){h.add(c);go=1}}}if(h.size<8||w[f]['0-1']<2)bad++}}ok('every shell and skin can be bred, and the first pairing gives something new',!bad,bad)});

// chance shown to the player against real clutches
block(()=>{let worst=0;for(let n=1;n<=40;n++){const S=E.fresh(n);S.up={clutch:3,warm:5,water:5,pond:8};const[a,b]=S.turtles;a.s=n%8;a.k=(n*3)%8;b.s=(n*5+1)%8;b.k=(n*7+2)%8;const w=E.world(S.seed);S.xs[E.pk(a.s,b.s)]=w.shell[E.pk(a.s,b.s)];S.xk[E.pk(a.k,b.k)]=w.skin[E.pk(a.k,b.k)];
  const p=E.odds(S,a,b,a.s,b.k);let h=0;for(let i=0;i<3000;i++){S.nests=[null];S.rack=[];E.breed(S,0,a.id,b.id);S.nests[0].left=0;E.tick(S,.001);if(S.rack.some(e=>e.s===a.s&&e.k===b.k))h++}worst=Math.max(worst,Math.abs(h/3000-p))}ok('chances shown match real clutches',worst<.035,worst.toFixed(3))});

block(()=>{let heron=0,batch=0;for(let n=1;n<=500;n++){const S=E.fresh(n);for(let s=0;s<8;s++)for(let k=0;k<8;k++)if((s+k+n)%3===0&&E.lanAt(S,s,k)<0)S.book[s+'-'+k]=1;S.coins=1e15;while(E.lanHint(S));E.world(S.seed).lan.forEach((L,l)=>{if(!E.clues(S,l).includes(L.k))heron++});
  S.turtles=Array.from({length:20},(_,i)=>({id:i+1,s:(i*n)%5,k:(i*7+n)%6,g:1,keep:i%9===0,name:'x'}));const T=()=>new Set(S.turtles.map(t=>'s'+t.s)).size+new Set(S.turtles.map(t=>'k'+t.k)).size,t0=T(),ids=S.turtles.map(t=>t.id),q=E.quote(S,ids),x=E.sellMany(S,ids);if(T()!==t0||q.coins!==x.coins)batch++}
  ok('the heron never rules out the right skin',!heron);ok('batch selling keeps one of every shell and skin, at the quoted price',!batch)});

block(()=>{let slow=0,lost=0;for(let n=1;n<=1500;n++){const S=E.fresh(n);S.coins=1e9;S.turtles=[];const miss=n%3;for(let v=0;v<3;v++)if(v!==miss)for(let k=0;k<3;k++)S.turtles.push({id:900+v*3+k,s:v,k,g:1,name:'x'});
  S.trader=[{u:0,cost:50},{u:1,cost:350}];const n0=S.rack.length;E.buyT(S,0);if(S.rack.at(-1).s!==miss)slow++;const ev=E.buyT(S,1);if(S.rack.length!==n0+2||ev.some(e=>'s'in e||'k'in e))lost++}
  ok('one common egg brings back a common shell you ran out of',!slow,slow);ok('bought eggs reach the shelf and give nothing away',!lost,lost)});

// eggs: none vanish, limits hold, nothing is recorded or hinted before hatching
const tot=S=>S.turtles.length+S.rack.length+S.inc.filter(Boolean).length+S.nests.reduce((a,n)=>a+(n&&n.ready?n.ready.length:0),0);
block(()=>{let lost=0,over=0,early=0,left=0,hint=0;for(let q=1;q<=400;q++){const S=E.fresh(q);S.up={clutch:q%4,inc:q%7};while(S.inc.length<E.spots(S))S.inc.push(null);let r=q;const R=()=>(r=(r*16807)%2147483647)/2147483647;
  for(let t=0;t<120;t++){S.turtles.forEach(t=>t.g=1);const a=S.turtles[R()*S.turtles.length|0],b=S.turtles[R()*S.turtles.length|0];if(!S.nests[0]&&a!==b)E.breed(S,0,a.id,b.id);const was=S.nests[0]&&!S.nests[0].ready,n0=tot(S);if(was)S.nests[0].left=0;E.tick(S,.001);if(tot(S)!==n0+(was?E.clutch(S):0))lost++;if(t===0&&new Set(S.rack.map(e=>e.w)).size>1)hint++;
    const k=JSON.stringify([S.xs,S.xk]);if(R()<.7)E.fillUp(S);if(JSON.stringify([S.xs,S.xk])!==k)early++;S.inc.forEach(e=>e&&R()<.6&&(e.left=0));const n1=tot(S),nt=S.turtles.length;for(let i=0;i<S.inc.length;i++)E.hatch(S,i);if(tot(S)!==n1)lost++;if(S.rack.length>E.rackCap(S)||(S.turtles.length>E.cap(S)&&S.turtles.length>nt))over++;if(R()<.4&&S.turtles.length>3)E.sell(S,S.turtles[R()*S.turtles.length|0].id)}
  S.up.warm=S.up.water=5;S.up.pond=99;S.nests=[null];for(let g=0;g<200&&(S.rack.length||S.inc.some(Boolean));g++){E.fillUp(S);S.inc.forEach(e=>e&&(e.left=0));S.inc.forEach((e,i)=>E.hatch(S,i))}if(S.rack.length||S.inc.some(Boolean))left++}
  ok('no egg is ever lost',!lost,lost);ok('pond and shelf limits hold',!over,over);ok('crosses are recorded only on hatching',!early,early);ok('every egg can hatch in the end',!left,left);ok('warming time is the same across a clutch',!hint,hint)});

// saves made by the other version, played on for an hour
block(()=>{let bad=0;for(let q=1;q<=300;q++){const S=O.fresh(q);S.up.clutch=q%4;O.breed(S,0,1,2);O.away(S,q*7%900);const F=E.fix(JSON.parse(JSON.stringify(S)));if(JSON.stringify(F.book)!==JSON.stringify(S.book)||F.coins!==S.coins||F.turtles.length!==S.turtles.length)bad++;try{E.away(F,3600);E.fix(JSON.parse(JSON.stringify(F)))}catch(e){bad++}}ok('saves from the other version load and play on',!bad,bad)});

// the pond keeper on its own for 8 hours
block(()=>{const go=E=>{let hatched=0,stalled=0,lost=0,kept=0;for(let q=1;q<=30;q++){const S=E.fresh(q*3);S.up={helper:1,clutch:q%4,pond:q%6};S.auto={...S.auto,collect:true,sell:true,repeat:true};for(let i=0;i<q%4;i++)S.turtles.push({id:S.id++,s:0,k:0,g:1,name:'k',keep:true});E.breed(S,0,1,2);const seen=[new Set,new Set];let half=0;for(let i=0;i<5760;i++){E.tick(S,5);for(const t of S.turtles){seen[0].add(t.s);seen[1].add(t.k)}if(i===2880)half=S.stats.hatched}
    hatched+=S.stats.hatched;if(S.stats.hatched-half<20)stalled++;for(const v of seen[0])if(!S.turtles.some(t=>t.s===v))lost++;for(const v of seen[1])if(!S.turtles.some(t=>t.k===v))lost++;if(S.turtles.filter(t=>t.keep).length!==q%4)kept++}return{hatched,stalled,lost,kept}};
  const n=go(E),o=go(O);ok('keeper never stalls',!n.stalled,n.stalled+' of 30');ok('keeper never sells the last of a shell or skin, or a Keep turtle',!n.lost&&!n.kept);ok('keeper output is no worse than the other version',n.hatched>o.hatched*.8,`${n.hatched} hatched, was ${o.hatched}`)});
// parents, marks and the heron
block(()=>{let par=0,mk=0,her=0;for(let q=1;q<=300;q++){const S=E.fresh(q);S.up={clutch:3,warm:5,water:5,pond:8};const[a,b]=S.turtles;a.s=q%8;a.k=(q*3)%8;b.s=(q*5+1)%8;b.k=(q*7+2)%8;const w=E.world(S.seed),cs=w.shell[E.pk(a.s,b.s)],ck=w.skin[E.pk(a.k,b.k)];
  E.breed(S,0,a.id,b.id);S.nests[0].left=0;E.tick(S,.001);S.coins=1e6;E.buyT(S,0);const at=S.trader.length&&S.rack.at(-1).id;for(let g=0;g<20&&S.rack.length+S.inc.filter(Boolean).length;g++){E.fillUp(S);S.inc.forEach((e,i)=>{if(e){e.left=0;E.hatch(S,i)}})}
  const kids=S.turtles.filter(t=>t.id>2);if(kids.length!==6||kids.filter(t=>t.p===0).length!==1)par++;for(const t of kids)if(t.p&&(t.p.join()!==[a.s,a.k,b.s,b.k].join()||![a.s,b.s,cs].includes(t.s)||![a.k,b.k,ck].includes(t.k)))par++;if(S.turtles.some(t=>t.id<3&&t.p!==undefined))par++;
  // everyone marked Sell: one of each shell and skin still stays, and Keep always wins
  S.turtles.forEach(t=>{t.g=1;E.mark(S,t.id,'sell')});E.mark(S,1,'keep');const T=()=>new Set(S.turtles.map(t=>'s'+t.s)).size+new Set(S.turtles.map(t=>'k'+t.k)).size,t0=T();E.sellMany(S,E.marked(S));if(T()!==t0||!E.get(S,1)||E.get(S,1).out)mk++;
  // asked about one trait, she answers it whenever she can
  const F=E.fresh(q);F.coins=1e6;for(let v=0;v<5;v++)F.book[v+'-'+v]=1;const all=E.hintable(F);for(const x of all){F.coins=1e6;const h=E.hint(F,[[x.f,x.c]]);if(h.f!==x.f||h.c!==x.c)her++}}
  ok('hatchlings remember their parents, and older turtles stay unknown',!par,par);ok('selling the marked ones never takes a last shell or skin, or a Keep turtle',!mk,mk);ok('the heron answers about the trait asked',!her,her)});
// lanterns work only while their turtle lives in the pond
block(()=>{let bad=0,sold=0;for(let q=1;q<=200;q++){const S=E.fresh(q),w=E.world(S.seed);S.turtles=[];w.lan.forEach((L,l)=>{S.lan[l]=1;S.turtles.push({id:S.id++,s:L.s,k:L.k,g:1,name:'x'})});for(let v=0;v<8;v++)S.turtles.push({id:S.id++,s:v,k:v,g:1,name:'y'},{id:S.id++,s:v,k:(v+1)%8,g:1,name:'z'});
  const on=[E.cap(S),E.clutch(S),E.mult(S)];E.sellMany(S,S.turtles.map(t=>t.id));if(!w.lan.every((L,l)=>E.glow(S,l)))sold++;S.turtles=S.turtles.filter(t=>E.lanAt(S,t.s,t.k)<0);if(E.cap(S)!==on[0]-6||E.clutch(S)!==on[1]-1||Math.abs(E.mult(S)*1.875-on[2])>1e-9||Object.keys(S.lan).length!==7||!E.next(S))bad++}
  ok('lantern gifts stop without their turtle, and stay counted for a new pond',!bad,bad);ok('batch selling never puts out a lantern',!sold,sold)});
block(()=>{const S=E.fresh(5),t=S.turtles[0];t.g=.99;const no=E.sell(S,t.id)===0&&!!E.get(S,t.id);t.g=1;ok('young turtles can’t be sold, grown ones can',no&&E.sell(S,t.id)>0)});
block(()=>{let bad=0;for(let v=0;v<8;v++)for(let l=0;l<6;l++){const S=E.fresh(1);S.up.warm=S.up.water=l;const w=E.wants(S,v,v),f=E.far(S,v,v);S.up.warm=S.up.water=l+1;const n=E.wants(S,v,v);if(f.warm!==(w.warm&&n.warm)||f.clean!==(w.clean&&n.clean))bad++}ok('"a bit" means the next upgrade is enough, "much" means it isn’t',!bad,bad)});
// the trader, selling eggs, and cheers
block(()=>{let bad=0,sw=0,un=0;for(let q=1;q<=300;q++){const S=E.fresh(q);S.coins=1e6;const t0=JSON.stringify(S.trader);for(let i=0;i<400;i++)E.tick(S,5);if(JSON.stringify(S.trader)!==t0)bad++;E.buyT(S,0);E.tick(S,200);if(S.trader[0])bad++;E.tick(S,41);if(S.trader.some(o=>!o)||JSON.stringify(S.trader.slice(1))!==JSON.stringify(JSON.parse(t0).slice(1)))bad++;
  const c=S.coins,o=E.swap(S,0);if(!o||S.coins!==c-E.SWAP)bad++;else{sw++;un+=o.u}}ok('trader eggs wait, sold spots refill, swaps cost the fee',!bad,bad);ok('about 3 in 10 swaps are uncommon',Math.abs(un/sw-.3)<.1,(un/sw).toFixed(2))});
block(()=>{const S=E.fresh(3);S.up.clutch=3;E.breed(S,0,1,2);S.nests[0].left=0;E.tick(S,.001);const c=S.coins,ids=S.rack.map(e=>e.id),k=JSON.stringify([S.xs,S.book]),q=E.sellEggs(S,ids);ok('selling eggs pays once each and records nothing',q.n===5&&S.rack.length===0&&S.coins===c+q.coins&&E.sellEggs(S,ids).n===0&&JSON.stringify([S.xs,S.book])===k)});
block(()=>{const full=E=>{const S=E.fresh(4);for(let s=0;s<8;s++)for(let k=0;k<8;k++){S.book[s+'-'+k]=1;if(s<k){S.xs[s+'-'+k]=0;S.xk[s+'-'+k]=0}}for(let i=0;i<7;i++)S.lan[i]=1;return S};const o=full(E);delete o.feats;delete o.hid;const f=E.fix(o),a=E.cheer(f),b=E.cheer(f),n=E.cheer(full(E));ok('an older finished pond gets the three big cheers, once',a.length===3&&a.every(x=>E.FEATS[x]===2)&&!b.length&&n.length===7&&!E.cheer(E.fresh(9)).length)});
block(()=>{let bad=0,was=0;for(let q=1;q<=100;q++)for(const X of[E,O]){const S=X.fresh(q);S.up.helper=1;S.auto.repeat=true;for(let i=0;i<4;i++)S.turtles.push({id:S.id++,s:i%2,k:i%2,g:1,name:'x'});X.breed(S,0,1,2);S.nests[0].left=.001;while(X.rackFree(S)>1)S.rack.push({id:S.eggId++,s:7,k:7,w:9});X.tick(S,1);X.sellMany(S,S.turtles.map(t=>t.id));if(!X.get(S,1)||!X.get(S,2))X===E?bad++:was++}ok('pairs the keeper nests again are never sold as spares',!bad,`${bad}, was ${was}`)});
block(()=>{let low=0,dear=0,lost=0,pieces=0,open=0;const clone=S=>JSON.parse(JSON.stringify(S));
  for(let q=1;q<=300;q++){const S=O.fresh(q),R=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(q+5),f=R();for(let s=0;s<8;s++)for(let k=0;k<8;k++)if(R()<f||s<q%9||k<q%5)S.book[s+'-'+k]=1;
    if(!O.GOALS)delete S.goals;S.stats.orders=R()*40|0;for(const u in O.UP)S.up[u]=R()*((O.top?O.top(S,u):O.UP[u].max)+1)|0;S.up.plants=R()*9|0;S.turtles.push({id:99,s:1,k:1,g:1,name:'x'});
    const was=clone(S),N=E.fix(clone(S));if(E.mult(N)<O.mult(was)-1e-9)low++;for(const u of['warm','water'])if(S.up[u]<5&&E.UP[u].cost(S.up[u],N)>O.UP[u].cost(S.up[u],S))dear++;
    for(const u in S.up)if((N.up[u]||0)<S.up[u])lost++;if(N.up.plants>8)pieces++;if(N.orders.length!==E.visitors(N))open++;
    N.coins=1e9;for(const u in E.UP)for(let n=0;n<9;n++){const l=E.lv(N,u),ok1=E.buy(N,u);if(ok1?E.lv(N,u)<=l:l!==E.top(N,u))lost++}if(E.buy(N,'plants')||E.buy(N,'food'))lost++}
  ok('older ponds: prices they sell at never drop, and nothing they own is lost',!low&&!lost&&!pieces&&!open,`${low} ${lost} ${pieces} ${open}`);ok('older ponds: warmth and water never cost more than before',!dear)});
block(()=>{let twice=0,miss=0,bad=0,kinds={},stuck=0,seen=0;for(let q=1;q<=12;q++){const S=E.fresh(q*7),got={};S.up={warm:5,water:5,pond:8,rack:5,inc:6,clutch:3,nests:3};for(let s=0;s<6;s++)for(let k=0;k<6;k++){if(s!==3||k)S.book[s+'-'+k]=1;if((s+k)%3===0)E.world(S.seed)&&S.turtles.push({id:S.id++,s,k,g:1,name:'x',p:[s,k,1,1]})}
    for(let i=0;i<1500;i++){for(const e of E.tick(S,5))if(e.type==='goal'){if(got[e.id])twice++;got[e.id]=1}
      S.orders.forEach((o,j)=>{if(!o)return;seen++;const kd=o.p?'child':o.n?'two':o.egg?'egg':'plain';kinds[kd]=1;const t=S.turtles.find(t=>E.fits(o,t));if(!t){E.pass(S,j);return}
        const n=o.n,c=S.coins,r=S.rack.length,w=S.stats.orders,pay=E.orderPay(S,o,t);if(E.fill(S,j,t.id)!==pay||S.coins!==c+pay)bad++;if(n===2&&(S.orders[j]!==o||o.n!==1||S.stats.orders!==w))bad++;if(n!==2&&(S.orders[j]||S.stats.orders!==w+1))bad++;if(o.egg&&S.rack.length!==r+1)bad++;
        S.turtles.push({id:S.id++,s:t.s,k:t.k,g:1,name:'x',p:t.p})})}
    for(const g of E.goals(S))if(!!S.goals[g.id]!==(E.toward(S,g)>=g.of))miss++}
  ok('every kind of request turns up, pays what it says and finishes',!bad&&Object.keys(kinds).length===4,Object.keys(kinds)+' '+bad);ok('each goal pays once, when it is reached',!twice&&!miss,twice+' '+miss)});
block(()=>{const S=E.fresh(5),ps=new Set();for(let s=0;s<8;s++)for(let k=0;k<8;k++)ps.add(E.eggPrice(S,{s,k,p:[3,4,5,2]}));ok('an egg’s price never depends on what’s inside',ps.size===1&&E.eggPrice(S,{s:7,k:7,p:0})===E.eggPrice(S,{s:0,k:0,p:0}))});
// ponds of 10
block(()=>{let route=0,lan=0,need=0;for(let n=1;n<=5000;n++){const w=E.world(n*7+1,10);for(const f of['shell','skin']){const h=new Set([0,1,2]);for(let go=1;go;){go=0;for(const i of[...h])for(const j of[...h]){const c=w[f][E.pk(i,j)];if(!h.has(c)){h.add(c);go=1}}}if(h.size<10||w[f]['0-1']<2||Object.keys(w[f]).length!==55||Object.values(w[f]).some(c=>!(c>=0&&c<10)))route++}
    if(w.lan.length!==7||new Set(w.lan.map(l=>l.s)).size!==7||new Set(w.lan.map(l=>l.k)).size!==7||w.lan.some(l=>!l.clue.includes(l.k)||l.clue.length!==3||l.s+l.k<5))lan++}
  const S=E.fresh(1,10);S.up.warm=S.up.water=E.top(S,'warm');for(let v=0;v<10;v++)if(!E.canLive(S,v,v))need++;S.up.warm--;if(E.canLive(S,9,0)||E.top(E.fresh(1,8),'warm')!==5)need++;
  ok('ponds of 10: every shell and skin can be bred, and the first pairing gives something new',!route,route);ok('ponds of 10: seven lanterns, all different, each with a true clue',!lan,lan);ok('ponds of 10: the last step of comfort suits the rarest, and not before',!need)});
block(()=>{let bad=0;for(let q=1;q<=100;q++){const S=O.fresh(q);delete S.size;for(let s=0;s<8;s++)for(let k=0;k<8;k++)S.book[s+'-'+k]=1;for(let l=0;l<7;l++)S.lan[l]=1;const F=E.fix(JSON.parse(JSON.stringify(S)));if(F.size!==8||JSON.stringify(E.here(F))!==JSON.stringify(O.world(q))||E.progress(F).book[1]!==64)bad++;const N=E.next(F);if(N.size!==12||N.ponds!==1||E.progress(N).book[1]!==144||E.fix(JSON.parse(JSON.stringify(N))).size!==12)bad++}
  ok('a pond of 8 stays a pond of 8, and the next one has 12',!bad&&fresh(3).size===12,bad);ok('names line up with rarity',E.names({size:10}).s.join()==='Moss,Pebble,Ringed,Sunray,Toadstool,Honeycomb,Petal,Frost,Starry,Opal'&&E.names({}).k.join()==='Fern,Sand,Clay,Rain,Coral,Plum,Ember,Moon')});
block(()=>{let bad=0;for(let q=1;q<=200;q++){const S=E.fresh(q),n=E.STONES;S.inc=[{id:900,s:0,k:0,T:100,left:100},{id:901,s:0,k:0,T:100,left:10}];if(!E.stone(S,0)||S.inc[0].left!==75||!E.stone(S,1)||S.inc[1].left<=0)bad++;if(!E.tick(S,1).some(e=>e.type==='warmed')||E.stone(S,1)||S.stones!==n-2)bad++;while(E.stone(S,0));if(S.stones<0||S.stones>n-3)bad++;E.away(S,5000);if(S.stones!==n)bad++;
    const o=O.fresh(q);delete o.stones;delete o.sT;if(E.fix(o).stones!==n)bad++}ok('warm stones help an egg, run out, and come back up to five',!bad,bad)});
block(()=>{let bad=0,why=0;for(let q=1;q<=400;q++){const S=E.fresh(q,10);let r=q;const R=()=>(r=(r*16807)%2147483647)/2147483647;S.turtles=Array.from({length:14},(_,i)=>({id:i+1,s:R()*6|0,k:R()*6|0,g:R()<.8?1:.5,name:'x',...(R()<.5?{out:1}:{})}));S.id=20;for(let l=0;l<7;l++)S.lan[l]=1;const L=E.here(S).lan[0];S.turtles.push({id:16,s:L.s,k:L.k,g:1,name:'y',out:1});S.up.helper=1;S.auto.repeat=true;E.breed(S,0,1,2);
    const was=JSON.stringify(S),ids=E.marked(S),st=E.stays(S);if(JSON.stringify(S)!==was)bad++;if(st.some(x=>!x.young&&!x.nest&&!x.s&&!x.k&&x.l<0))why++;E.sellMany(S,ids);if(S.turtles.filter(t=>t.out).map(t=>t.id).join()!==st.map(x=>x.id).join())bad++}
  ok('the marked turtles said to stay are the ones that stay, each with a reason',!bad&&!why,bad+' '+why)});
// what the keeper may sell off a full shelf, what time away reports, and the plain rules (added after the review of 1.7)
block(()=>{let bad=0,sold=0;for(let q=1;q<=300;q++){const S=E.fresh(q,10);S.up.helper=1;S.auto.sell=true;const kinds=[{p:0},{p:0,u:1},{u:1},{x:{as:0,ak:0,bs:1,bk:1,s:9,k:9}},{p:[0,0,1,1]},{}];
  const put=n=>{S.rack=Array.from({length:n},(_,i)=>({id:S.eggId++,s:9,k:(i+q)%10,w:9,...kinds[(i*7+q)%6]}))};
  put(E.rackCap(S));for(let i=0;i<40;i++){const was=S.rack.slice();E.tick(S,.01);for(const e of was)if(!S.rack.includes(e)){sold++;if(e.p===0||e.u||e.x)bad++}}
  put(E.rackCap(S)-E.clutch(S)-1);let n=S.rack.length;E.tick(S,.01);if(S.rack.length!==n)bad++;
  put(E.rackCap(S));S.rack[3]={id:S.eggId++,s:0,k:0,w:9,p:[0,0,0,0]};n=S.rack.length;E.tick(S,.01);if(S.rack.length!==n)bad++}
  ok('the keeper never sells bought, gifted, new-cross or warmable eggs, or any with room to spare',!bad&&sold>300,bad+' of '+sold)});
block(()=>{let bad=0;for(let q=1;q<=6;q++){const S=E.fresh(q*7,10);S.up={helper:1,clutch:3,pond:6,warm:5,water:5,nests:3,inc:6,rack:5};S.nests=[null,null,null,null];S.inc=Array(8).fill(null);Object.assign(S.auto,{collect:true,sell:true,repeat:true});S.turtles=[];for(let i=0;i<8;i++)S.turtles.push({id:S.id++,s:i%5,k:(i*3)%6,g:1,name:'x'});for(let i=0;i<4;i++)E.breed(S,i,S.turtles[i*2].id,S.turtles[i*2+1].id);
  const h=S.stats.hatched,b=Object.keys(S.book).length,l=Object.keys(S.lan).length,c=S.clock,r=E.away(S,8*3600),n=k=>r.ev.filter(e=>e.type===k).length;if(r.n.hatch!==S.stats.hatched-h||r.n.hatch<1000||n('new')!==Object.keys(S.book).length-b||n('lantern')!==Object.keys(S.lan).length-l||Math.abs(S.clock-c-8*3600)>1||r.ev.length>1500)bad++}
  ok('time away counts everything, for the whole time, and mentions every new kind and lantern',!bad,bad)});
block(()=>{let bad=[];const is=(n,x)=>x||bad.push(n);for(let q=1;q<=50;q++){let S=E.fresh(q);S.coins=1000;const cost=S.trader[0].cost;E.buyT(S,0);is('a bought egg costs its price',S.coins===1000-cost);
  const t=S.turtles[0];S.orders[0]={s:t.s,k:null,m:2};is('a turtle given to a visitor leaves',E.fill(S,0,t.id)>0&&!E.get(S,t.id));
  S=E.fresh(q);S.turtles.push({id:50,s:0,k:0,g:1,name:'x'},{id:51,s:0,k:0,g:1,name:'x'});const p=E.price(S,E.get(S,51));E.sell(S,50);const low=E.price(S,E.get(S,51));S.press['0-0']=5;E.tick(S,400);is('prices recover',E.demand(S,0,0)===1&&low<=p);
  S=E.fresh(q);S.turtles=[];S.coins=0;E.tick(S,1);is('a stray comes when stuck',S.turtles.length===1);
  S=E.fresh(q);S.turtles.push({id:50,s:3,k:3,g:.1,name:'x'});E.feed(S,50);is('food helps the young grow',E.get(S,50).g>.1);
  S=E.fresh(q);S.coins=1e7;for(let l=0;l<7;l++)S.lan[l]=1;is('a new pond starts with its own coins',E.next(S).coins===60);
  S=E.fresh(q);E.breed(S,0,1,2);S.nests[0].left=0;E.tick(S,.01);is('eggs remember their parents',S.rack.every(e=>e.p&&e.p.length===4));
  S=E.fresh(q);delete S.rack;delete S.inc;delete S.goals;S.sleep={'6-2':3,'5-5':40};S.wait=[{s:6,k:2,as:0,ak:0,bs:1,bk:1}];const F=E.fix(JSON.parse(JSON.stringify(S)));is('eggs waiting in the oldest saves all reach the shelf',F.rack.length===43&&E.rackCap(F)>=43&&F.rack.filter(e=>e.x).length===1)}
  ok('the plain rules hold',!bad.length,[...new Set(bad)].join('; '))});
// lantern clues (1.9): the first names the shell, later ones rule out a wrong skin, and nothing is told for free
block(()=>{let bad=0;for(let q=1;q<=300;q++){const S=E.fresh(q,10),L=E.here(S).lan;S.coins=1e15;for(let i=0;i<10;i++)S.xs['0-'+i]=S.xk['0-'+i]=i;let n=0,h;while((h=E.lanHint(S,-1))){n++;if(h.s!==L[h.l].s||h.k!==undefined||S.ruled[h.l].length)bad++}if(n!==7)bad++;while((h=E.lanHint(S)))if(h.k===L[h.l].k)bad++;if(L.some((x,l)=>E.clues(S,l).join()!==''+x.k))bad++;S.coins=0;if(E.lanHint(S))bad++}
  ok('lantern clues name the shell first, then rule out wrong skins',!bad,bad)});
block(()=>{const S=E.fresh(3,10);for(let l=0;l<7;l++)S.lan[l]=1;S.coins=99999;const n=E.next(S);ok('the next pond starts with the usual coins and higher prices',n.coins===E.fresh(3,12).coins&&n.coins===60&&n.size===12&&Math.abs(E.mult(n)/E.mult(E.fresh(3,12))-1.5)<1e-9,n.coins)});
// rare colors (2.0)
block(()=>{let n=0,N=0,up=0,same=0;const S=E.fresh(1,10);for(let q=1;q<=150;q++){S.seed=q*48271%2147483647;for(let i=1;i<2000;i++){S.up.lily=0;const c=E.tint(S,i);N++;if(c!==undefined){n++;if(!E.TINTS[c])same++}S.up.lily=5;const d=E.tint(S,i);if(d!==undefined)up++;if(c!==undefined&&d!==c)same++}}
  ok('about 1 egg in 200 hatches in a rare color, and the lily only adds more',Math.abs(N/n-200)<15&&Math.abs(up/n-1.75)<.12&&!same,`1 in ${(N/n).toFixed(0)}, x${(up/n).toFixed(2)}`)});
block(()=>{let sold=0,lone=0,book=0,wild=0,stall=0,eggs=0;for(let q=1;q<=12;q++){const S=E.fresh(q*3,10);S.up={helper:1,clutch:3,pond:q%9,nests:2,inc:4,rack:2,lily:5,show:q%3};S.nests=[null,null,null];while(S.inc.length<6)S.inc.push(null);Object.assign(S.auto,{collect:true,sell:true,repeat:true});for(let i=0;i<4;i++)S.turtles.push({id:S.id++,s:i%3,k:i%2,g:1,name:'x'});for(let i=0;i<3;i++)E.breed(S,i,1+2*i,2+2*i);
    const seen=new Set;let here=new Map,hat=0,half=0;for(let i=0;i<5760;i++){const ev=E.tick(S,5),off=new Set(ev.filter(e=>e.type==='wild').map(e=>e.id));wild+=off.size;for(const e of ev)if(e.type==='rare'){hat++;seen.add(e.c)}const now=new Map(S.turtles.filter(E.isRare).map(t=>[t.id,t.c]));for(const id of here.keys())if(!now.has(id)&&!off.has(id))sold++;here=now;if(i===2880)half=S.stats.hatched;
      if(S.rack.some(e=>'c'in e)||S.inc.some(e=>e&&'c'in e))eggs++}
    for(const c of seen)if(![...here.values()].includes(c))lone++;if(Object.values(S.rare).reduce((a,x)=>a+x.n,0)!==hat)book++;if(S.stats.hatched-half<300)stall++}
  ok('the keeper never sells a rare color or loses the only one, and never stalls on them',!sold&&!lone&&!stall&&wild>50,`${sold} ${lone} ${stall}, ${wild} swam off`);ok('the collection counts every one, and no egg holds a color',!book&&!eggs)});
block(()=>{let bad=0;for(const z of[8,10])for(let q=1;q<=50;q++){const S=E.fresh(q,z);S.turtles.push({id:50,s:0,k:0,g:1,name:'x',c:5,out:1},{id:51,s:0,k:0,g:1,name:'x',out:1},{id:52,s:0,k:0,g:1,name:'x'});S.rare={'5-0':{n:1,k:0}};if(E.sellMany(S,[50,51]).n!==1||!E.get(S,50)||!E.stays(S).some(x=>x.id===50&&x.c))bad++;
    const c0=E.cap(S);if(!E.sell(S,50)||E.cap(S)!==c0-1)bad++;for(let l=0;l<7;l++)S.lan[l]=1;const n=E.next(S);if(n.rare['5-0'].n!==1)bad++;
    const o=O.fresh(q,z);delete o.rare;const F=E.fix(JSON.parse(JSON.stringify(o)));if(JSON.stringify(F.rare)!=='{}'||E.cap(F)!==O.cap(o)||E.stoneMax(F)!==5)bad++;
    F.coins=1e12;for(const u of['stones','stall','lily','show']){let last=0;for(let i=0;i<5;i++){const c=F.coins;if(!E.buy(F,u)||c-F.coins<=last)bad++;last=c-F.coins}if(E.buy(F,u))bad++}if(E.stoneMax(F)!==10||E.showCap(F)!==21)bad++}
  ok('rare colors: batches skip them, the collection goes to the next pond, older saves start empty, and each upgrade has five rising steps',!bad,bad)});
// ponds of 12 (2.1): projects and river trips
const all12=S=>{for(let s=0;s<12;s++)for(let k=0;k<12;k++)S.book[s+'-'+k]=1};
block(()=>{let bad=0,route=0,imp=0,seen={};for(let q=1;q<=400;q++){const S=fresh(q),w=E.here(S);if(S.size!==12||Object.keys(S.proj).length)bad++;
    for(const f of['shell','skin']){const h=new Set([0,1,2]);for(let go=1;go;){go=0;for(const i of[...h])for(const j of[...h]){const c=w[f][E.pk(i,j)];if(!h.has(c)){h.add(c);go=1}}}if(h.size<12)route++}
    // play the levels up: at each one, know everything the comfort so far allows, or nearly nothing, and look at the jobs
    for(let l=2;l<E.top(S,'warm');l++){S.up.warm=S.up.water=l;S.book={'0-0':1,'1-1':1,'2-2':1};const n=q%2?12:5;for(let s=0;s<n;s++)for(let k=0;k<n;k++)if(E.canLive(S,s,k)&&(s+k+q)%3)S.book[s+'-'+k]=1;S.proj={};E.plan(S);
      for(const u of['warm','water']){const P=S.proj[u];if(!P||P.l!==l||P.jobs.length!==3){bad++;continue}const o=E.open(S);for(const j of P.jobs){seen[j.t]=1;if(j.c||j.n<1)bad++;
        if(j.t==='raise'&&!E.canLive(S,j.f==='s'?j.v:0,j.f==='k'?j.v:0))imp++;if(j.t==='give'&&!E.canLive(S,j.s,j.k))imp++;if(j.t==='cross'&&o.cross<j.n)imp++;if(j.t==='kinds'&&o.kinds<j.n)imp++;if(j.t==='trips'&&!E.river(S))imp++}}}
    S.up.warm=S.up.water=E.top(S,'warm');E.plan(S);if(Object.keys(S.proj).length)bad++;for(let v=0;v<12;v++)if(!E.canLive(S,v,v))bad++}
  ok('ponds of 12: every shell and skin can be bred',!route,route);ok('ponds of 12: no project ever asks for something out of reach',!imp,imp);ok('ponds of 12: each step has three fresh jobs, of every kind, and the last has none',!bad&&Object.keys(seen).length===6,bad+' '+Object.keys(seen))});
block(()=>{const bad=[],is=(n,x)=>x||bad.push(n);for(let q=1;q<=60;q++){const S=fresh(q);S.up.warm=S.up.water=3;S.coins=1e12;E.plan(S);const P=S.proj.warm,g=P.jobs.find(j=>j.t==='give'),T=(x)=>{const t={id:S.id++,s:g.s,k:g.k,g:1,name:'x',...x};S.turtles.push(t);return t};
    is('a step waits for its project',!E.ready(S,'warm')&&!E.buy(S,'warm')&&S.up.warm===3);
    is('only free, grown, unkept, plain turtles can be given',!E.gift(S,'warm',T({g:.5}).id)&&!E.gift(S,'warm',T({keep:true}).id)&&!E.gift(S,'warm',T({c:2}).id)&&!E.gift(S,'warm',T({s:(g.s+1)%12}).id)&&g.c===0);
    while(g.c<g.n){const t=T();is('a given turtle leaves and counts',E.gift(S,'warm',t.id)&&!E.get(S,t.id))}is('no more than asked are taken',!E.gift(S,'warm',T().id)&&g.c===g.n);
    for(const j of P.jobs)j.c=j.n;const c=S.coins;is('a finished project can be built',E.buy(S,'warm')&&S.up.warm===4&&S.coins<c);E.plan(S);is('and the next one starts from nothing',S.proj.warm.l===4&&S.proj.warm.jobs.every(j=>j.c===0))}
  ok('projects hold, count and finish as they say',!bad.length,[...new Set(bad)].join('; '))});
block(()=>{const bad=[],is=(n,x)=>x||bad.push(n),loot={};for(let q=1;q<=300;q++){const S=fresh(q);all12(S);S.up={warm:7,water:7,rack:2,stones:3};S.turtles=[0,1,2,3].map(i=>({id:900+i,s:i*2,k:i,g:1,name:'x'}));S.orders=[{s:0,k:null,m:2}];E.tick(S,1);
    is('three different places are on offer',S.board.length===3&&S.board.every(Boolean)&&new Set(S.board.map(o=>o.at)).size===3);const o=S.board[0];if(q%3)S.turtles[0].s=o.s;if(q%3>1)S.turtles[1].k=o.k;const fit=E.fitFor(S,o,[900,901]);
    is('a boat takes one or two free, grown turtles',!E.send(S,0,[])&&!E.send(S,0,[900,901,902])&&!E.send(S,0,[900,900])&&!E.send(S,0,[1234]));is('a boat sets off',E.send(S,0,[900,901]));const n=S.turtles.length,cap=E.cap(S);
    is('turtles away cannot be sold, paired, given or sent again',!E.sell(S,900)&&!E.breed(S,0,900,902)&&!E.fill(S,0,900)&&!E.send(S,1,[900])&&!E.spare(S,E.get(S,900)));const pair=S.trips[0];
    is('the promise is kept as it was made',pair.q===fit);is('nothing can be opened early',E.bring(S,0)===null);if(q%10===0){is('a boat can be called back',E.recall(S,0)&&!E.tripOf(S,900)&&S.turtles.length===n&&E.sell(S,900)>0);continue}
    const ev=E.tick(S,pair.left+1)||[];is('a boat comes home once',(Array.isArray(ev)?ev:[]).filter(e=>e.type==='home').length===1);
    S.rack=Array.from({length:E.rackCap(S)},(_,i)=>({id:5000+i,s:0,k:0,w:9,p:0}));const g=E.PLACES[pair.at].gift,coins=S.coins,r0=E.bring(S,0);if(g==='egg'||g==='lake'){is('a full shelf keeps the eggs safe in the boat',r0&&r0.full>0&&S.trips[0]&&S.rack.length===E.rackCap(S));S.rack=[];const r=E.bring(S,0);is('then the eggs arrive, and say nothing of what they are',r.eggs===S.rack.length&&r.eggs>0&&!JSON.stringify(r).includes('"s"')&&S.rack.every(e=>E.canLive(S,e.s,e.k)))}else is('the haul arrives',!!r0&&(g!=='coins'||S.coins===coins+pair.pay));
    loot[g]=1;is('everyone is home and the trip is counted once',!E.tripOf(S,900)&&S.turtles.filter(t=>t.id>=900&&t.id<904).length===4&&S.stats.trips===1&&E.bring(S,0)===null);const F=E.fix(JSON.parse(JSON.stringify(S)));is('a save keeps its trips',JSON.stringify([F.trips,F.board,F.proj])===JSON.stringify([S.trips,S.board,S.proj]))}
  ok('river trips hold, pay and come home as they say',!bad.length&&Object.keys(loot).length===5,[...new Set(bad)].join('; ')+' '+Object.keys(loot))});
block(()=>{let bad=0;for(const z of O.names?[8,10]:[8])for(let q=1;q<=40;q++){const a=O.fresh(q,z);all12(a);a.up.warm=a.up.water=3;a.coins=1e9;const S=E.fix(JSON.parse(JSON.stringify(a)));E.tick(S,600);if(E.river(S)||Object.keys(S.proj).length||S.size!==z||S.board.some(Boolean)||!E.buy(S,'warm'))bad++;
      for(const u of Object.keys(E.UP)){if(!O.UP.show)continue;for(let l=0;l<E.top(S,u);l++)if(E.UP[u].cost(l,S)!==O.UP[u].cost(l,a))bad++}}
  ok('ponds of 8 and 10 keep their prices, with no projects or river',!bad,bad)});
process.exitCode=failed?1:0;
