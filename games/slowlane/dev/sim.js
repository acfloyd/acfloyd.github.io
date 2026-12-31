// Simulated players. node sim.js [ponds] [kinds of player] [hours to give up at]. Hours are on the clock, from the start; played is time with the game open.
// They pick well but never perfectly plan ahead further than they have learned, so treat the hours as a rough guide to real people.
// steady: always there. allday: 10 minutes of every 20, 15 hours a day. relaxed: half an hour in the morning, 15 minutes at midday, an hour and a half at night. random: allday, pairing anyone with anyone.
const E=require('./load')(),G=+process.argv[2]||4,MAX=(+process.argv[4]||250)*3600,big=process.env.OLD?1:'2';
const day=t=>t%86400<15*3600&&t%1200<600,on={steady:()=>true,allday:day,random:day,relaxed:t=>{const h=t%86400/3600;return h<.5||(h>5&&h<5.25)||(h>11&&h<12.5)}};
const K=x=>x.s+'-'+x.k,split=q=>q.split('-').map(Number);
/* The nearest thing worth breeding, several steps ahead, using only what has been learned. */
function plan(S,have){const d=new Map,from=new Map;let un=[99];const put=(q,v,f)=>{const o=d.get(q);if(o===undefined||v<o){d.set(q,v);from.set(q,f);return true}};for(const q of have)put(q,0,null);if(!E.two(S))for(const q of['0-0','1-1'])put(q,.6,'adopt');
 for(let round=0;round<9;round++){let ch=0;const a=[...d.keys()].map(q=>[q,...split(q)]);for(let i=0;i<a.length;i++)for(let j=0;j<i;j++){const c=E.know(S,[a[i][1],a[i][2]],[a[j][1],a[j][2]]),v=d.get(a[i][0])+d.get(a[j][0])+1;if(c.s===null||c.k===null){if(v<un[0])un=[v,a[i][0],a[j][0]]}else if(v<(d.get(c.s+'-'+c.k)??99)){put(c.s+'-'+c.k,v,[a[i][0],a[j][0]]);ch=1}}if(!ch)break}
 let goal=null,gv=99;for(const[q,v]of d)if(!S.book[q]&&v<gv){gv=v;goal=from.get(q)}if(un[0]+.3<gv)goal=[un[1],un[2]];return{goal,from}}
function run(kind,seed){const S=E.fresh(seed*7919,big),at={},tot=E.total(S),N=E.size(S);let act=0,ck='',todo=[],keep=new Set,rr=seed;const R=()=>(rr=rr*16807%2147483647)/2147483647,M=[.1,.25,.5,.75,.9,1];
 for(let t=0;t<MAX;t+=15){for(let i=0;i<3;i++)E.tick(S,5);const n=Object.keys(S.book).length;for(const m of M)if(n>=m*tot-1e-9&&!at[m])at[m]=t/3600;if(n>=tot)break;if(!on[kind](t))continue;act+=15;if(t%60===0)E.feedAll(S);
  const by={};for(const x of E.inPond(S))(by[K(x)]=by[K(x)]||[]).push(x);const have=Object.keys(by).sort(),coming=new Set(S.nests.filter(n=>n&&n.p).map(n=>n.p.join())),m=E.met(S),miss=[...Array(N).keys()].flatMap(i=>['s','k'].filter(f=>!(E.two(S)?S.turtles.some(x=>!x.w&&x[f]===i)||S.nests.some(n=>n&&n[f]===i):m[f].has(i))).map(()=>i));
  if(S.nests.includes(null)||E.inPond(S).length>=E.cap(S)-1){const c=have.join()+n+(t/300|0);if(c!==ck){ck=c;todo=[];keep=new Set;const cand=[];
    for(let i=0;i<have.length;i++)for(let j=0;j<i;j++){const A=split(have[i]),B=split(have[j]),c=E.know(S,A,B),nw=c.s===null||c.k===null;if(nw||!S.book[c.s+'-'+c.k])cand.push([(nw?1:0)+(A[0]+A[1]+B[0]+B[1])*.01+(kind==='random'?R()*9:0),have[i],have[j]])}
    cand.sort((a,b)=>b[0]-a[0]);todo=cand.map(c=>[c[1],c[2]]);for(const c of todo.slice(0,5)){keep.add(c[0]);keep.add(c[1])}
    if(kind!=='random'&&todo.length<S.nests.length){const p=plan(S,have),seen=new Set,walk=g=>{if(!g)return;for(const q of g){if(by[q]){keep.add(q);continue}if(seen.has(q))continue;seen.add(q);const f=p.from.get(q);if(f==='adopt'){keep.add(q);if(E.inPond(S).length<E.cap(S))E.adopt(S,+q[0])}else walk(f)}if(g.every(q=>by[q]))todo.push(g)};walk(p.goal)}}}
  // the last carrier of a shell or skin is worth more than its price
  const low=E.two(S)?-1:2,last=x=>x.s>low&&S.turtles.filter(y=>y.s===x.s&&!y.w).length<2||x.k>low&&S.turtles.filter(y=>y.k===x.k&&!y.w).length<2,use=q=>todo.reduce((a,c)=>a+(c[0]===q||c[1]===q?1:0),0);
  for(const q in by)for(const x of by[q].slice(1))E.move(S,x.id,1);
  if(E.inPond(S).length>=E.cap(S)-(todo.length?1:E.clutch(S)+1)&&E.inPond(S).length>4){const f=E.inPond(S).filter(x=>E.free(S,x)&&!keep.has(K(x))),l=f.filter(x=>!last(x)).sort((a,b)=>use(K(a))-use(K(b))||a.s+a.k-b.s-b.k),y=l[0]||f.sort((a,b)=>a.s+a.k-b.s-b.k)[0];if(y)E.move(S,y.id,1)}
  if(!S.open)E.setOpen(S,true);
  const nest=(a,b)=>{const i=S.nests.indexOf(null),f=E.inPond(S).filter(x=>E.free(S,x)),x=f.find(x=>K(x)===a),y=f.find(x=>K(x)===b);if(i<0||!x||!y||coming.has([x.s,x.k,y.s,y.k].join())||coming.has([y.s,y.k,x.s,x.k].join()))return;E.breed(S,i,x.id,y.id);coming.add([x.s,x.k,y.s,y.k].join())};
  // an egg when shells or skins are missing and there's money, the kind that could hold one
  if(E.EGG&&miss.length&&todo.length<12){const g=miss.some(i=>i<=E.EGG[0].hi)&&(S.coins<E.EGG[1].c||t%30)?0:1;if(S.coins>E.EGG[g].c+60&&S.nests.filter(n=>n&&!n.p).length<2)E.buyEgg(S,g)}
  for(const[a,b]of todo.slice(0,40))nest(a,b);
  // nothing new to try: breed something to sell, but leave a nest for the next idea
  if(S.nests.filter(n=>!n).length>1||!todo.length){const f=E.inPond(S).filter(x=>E.free(S,x));let b=null,v=-1;if(E.inPond(S).length<E.cap(S))for(const x of f)for(const y of f)if(x.id<y.id){const c=E.know(S,[x.s,x.k],[y.s,y.k]);if(c.s!==null&&c.k!==null&&c.s+c.k>v){v=c.s+c.k;b=[K(x),K(y)]}}if(b)nest(...b)}
  if(E.inPond(S).length<2)E.adopt(S,0);
  const us=Object.keys(E.UP).filter(u=>E.lv(S,u)<E.UP[u].max).map(u=>[E.UP[u].cost(E.lv(S,u))*({nests:.4,warm:.6,water:.6,pond:.6,clutch:.8}[u]||1),u]).sort((a,b)=>a[0]-b[0]);if(us.length&&S.coins>E.UP[us[0][1]].cost(E.lv(S,us[0][1]))+60)E.buy(S,us[0][1])}
 return{at,S,act,out:E.two(S)?E.world2(S.seed).outS.length+E.world2(S.seed).outK.length:0}}
const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
for(const kind of(process.argv[3]||'allday,relaxed').split(',')){const L=Array.from({length:G},(_,i)=>run(kind,i+3)),M=[.1,.25,.5,.75,.9,1],h=x=>x>9000?'never':x.toFixed(1);
 console.log(kind.padEnd(8),'hours to 10/25/50/75/90/100%:',M.map(m=>h(med(L.map(x=>x.at[m]??9999)))).join(' '),'| each pond',L.map(x=>h(x.at[1]??9999)+' ('+x.out+' missing, '+(x.S.stats.eggs||0)+' eggs)').join(', '),'| played',med(L.map(x=>x.act/3600)).toFixed(1),'| pairings',med(L.map(x=>x.S.stats.bred)),'| earned',med(L.map(x=>x.S.stats.earned)),'| lanterns',med(L.map(x=>Object.keys(x.S.lan||{}).length)),'| upgrades left',med(L.map(x=>Object.keys(E.UP).reduce((a,u)=>a+E.UP[u].max-E.lv(x.S,u),0))))}
