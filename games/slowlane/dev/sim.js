// Simulated players. node sim.js [ponds] [path to the page or engine]. Times are hours of play, near-perfect, so real people take longer.
// steady: always there. evening: plays 20 minutes, away 40, over and over. random: pairs anyone with anyone.
const E=require('./load')();const G=+process.argv[2]||6;
function run(kind,seed){const S=E.fresh(seed*7919);let r=seed;const R=()=>(r=r*16807%2147483647)/2147483647;const at={};let clicks=0;const step=kind==='random'?20:15;
 for(let t=0;t<200*3600;t+=step){
  for(let i=0;i<step/5;i++)E.tick(S,5);
  const n=Object.keys(S.book).length;for(const m of[10,25,50,75,90,100])if(n>=m&&!at[m])at[m]=t/3600;if(n>=100)break;
  if(kind==='evening'&&t%3600>1200)continue;
  if(t%60===0)E.feedAll(S);
  // shop: extras first, then whoever has least left to teach
  const val={};const P=E.inPond(S),own=[];const seen=new Set;for(const x of P){const q=x.s+'-'+x.k;if(!seen.has(q)){seen.add(q);own.push([x.s,x.k])}}
  const worth=(a,b)=>{const c=E.know(S,a,b);if(c.s===null||c.k===null)return 3;const q=c.s+'-'+c.k;if(!S.book[q])return 6;return seen.has(q)?0:.5};
  const uses=k=>own.reduce((m,o)=>m+Math.min(3,o[0]===k[0]&&o[1]===k[1]?0:worth(k,o)),0);
  if(E.inShop(S).length<E.shopCap(S)){const cnt={};for(const x of P)(cnt[x.s+'-'+x.k]=cnt[x.s+'-'+x.k]||[]).push(x);for(const q in cnt)for(const x of cnt[q].slice(1))E.move(S,x.id,1);
   if(E.inPond(S).length>=E.cap(S)-1){const l=E.inPond(S).filter(x=>E.free(S,x)).map(x=>[kind==='random'?R():uses([x.s,x.k])+(x.s+x.k)*.01,x]).sort((a,b)=>a[0]-b[0]);if(l.length>2)E.move(S,l[0][1].id,1)}}
  if(!S.open)E.setOpen(S,true);
  for(let i=0;i<S.nests.length;i++)if(!S.nests[i]){const f=E.inPond(S).filter(x=>E.free(S,x));let best=null,bv=-1;for(let a=0;a<f.length;a++)for(let b=a+1;b<f.length;b++){
     let v;if(kind==='random')v=R();else{const A=[f[a].s,f[a].k],B=[f[b].s,f[b].k];const busy=S.nests.some(n=>n&&E.pk(n.p[0],n.p[2])===E.pk(A[0],B[0])&&E.pk(n.p[1],n.p[3])===E.pk(A[1],B[1]));v=busy?0:worth(A,B);if(v===.5){const c=E.know(S,A,B);v=.5+Math.min(2,uses([c.s,c.k])*.1)}v+=R()*.2+(A[0]+A[1]+B[0]+B[1])*.004}if(v>bv){bv=v;best=[f[a].id,f[b].id]}}
    if(best){E.breed(S,i,...best);clicks++}else if(E.inPond(S).length<2)E.adopt(S,0)}
  if(!E.inPond(S).some(x=>x.s===0||x.k===0)&&E.inPond(S).length<E.cap(S)-2&&R()<.02)E.adopt(S,R()*2|0);
  // buy the cheapest thing, a little keener on nests, comfort and room
  const us=Object.keys(E.UP).filter(u=>E.lv(S,u)<E.UP[u].max).map(u=>[E.UP[u].cost(E.lv(S,u))*({nests:.4,warm:.6,water:.6,pond:.6,clutch:.8}[u]||1),u]).sort((a,b)=>a[0]-b[0]);if(us.length)E.buy(S,us[0][1])}
 return{at,clicks,S}}
const med=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1]};
for(const kind of(process.argv[3]||'steady,evening,random').split(',')){const L=Array.from({length:kind==='random'?Math.min(G,3):G},(_,i)=>run(kind,i+3));const f=m=>{const v=med(L.map(x=>x.at[m]===undefined?999:x.at[m]));return v>900?'never':v.toFixed(1)};
 console.log(kind.padEnd(8),'hours to 10/25/50/75/90/100 kinds:',[10,25,50,75,90,100].map(f).join(' '),'| pairings',med(L.map(x=>x.clicks)),'| coins earned',med(L.map(x=>x.S.stats.earned)),'| upgrades left',med(L.map(x=>Object.keys(E.UP).reduce((a,u)=>a+E.UP[u].max-E.lv(x.S,u),0))))}
