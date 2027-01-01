// Simulated players. node sim.js [careful,slow,random,nofeed,checkin]  Prints the median time to each milestone over 21 bays, then how full the bay is.
// careful: near-perfect. slow: careful, but acts every 25 seconds. random: no plan. nofeed: careful, never tosses fish. checkin: looks in every 3 hours.
const E=require('./load')();
function run(seed,mode,maxH){const S=E.fresh(seed),R=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(seed+99),M={},pick=a=>a[R()*a.length|0],rnd=mode==='random',C={acts:0,full:0,t:0,wait:0};
 const step={checkin:10800,slow:25}[mode]||5,mark=k=>{if(M[k]===undefined)M[k]=S.clock/60};
 const singles=()=>S.whales.filter(w=>w.g>=1&&!E.paired(S,w.id)),coming=()=>S.coves.reduce((n,c)=>n+c.k,0);
 const act=()=>{
  if(mode!=='nofeed')while(S.fish>=1){const c=S.whales.filter(w=>w.g<1);if(!c.length)break;E.toss(S);E.eat(S,c.sort((a,b)=>E.sum(b)-E.sum(a))[0])}
  const can=()=>S.coves.filter(c=>E.canLeave(S,c)&&(rnd||c.k===0)&&(rnd||!E.last(S,c).length));
  S.orders.forEach((o,i)=>{const c=can().filter(c=>E.fits(S,o,c)).sort((a,b)=>E.pay(S,b)-E.pay(S,a))[0];if(c){E.fill(S,i,c);C.acts++}});
  // a finished couple leaves when the next families need the room
  for(const c of can().sort((a,b)=>rnd?R()-.5:E.pay(S,a)-E.pay(S,b)))if(rnd?R()<.1:S.whales.length+coming()+E.CALVES>E.cap(S)-1){E.leave(S,c);C.acts++}
  // couples: best chance of something new, then the rarest parents
  for(let g=0;g<9;g++){const f=singles();let best=null,bs=-1;for(let x=0;x<f.length;x++)for(let y=x+1;y<f.length;y++)if(E.canPair(S,f[x],f[y])){const v=rnd?R():E.newChance(S,f[x],f[y])+.01*(E.sum(f[x])+E.sum(f[y]));if(v>bs){bs=v;best=[f[x].id,f[y].id]}}if(!best||(!rnd&&S.whales.length+coming()+E.CALVES>E.cap(S)+1))break;E.pair(S,...best);C.acts++}
  if(S.wild&&S.whales.length+coming()<E.cap(S)-(rnd?0:1)&&(!rnd||R()<.02)){E.invite(S);C.acts++}
  // nobody can pair and everything is full: let any couple go
  if(S.whales.length>=E.cap(S)){const c=S.coves.find(c=>E.canLeave(S,c));if(c){E.leave(S,c);C.acts++}}
  const u=Object.keys(E.UP).filter(u=>E.lv(S,u)<E.UP[u].max),c=u=>E.UP[u].cost(E.lv(S,u));
  if(rnd){const a=u.filter(u=>c(u)<=S.pts);if(a.length&&R()<.1)E.buy(S,pick(a))}else{u.sort((a,b)=>c(a)-c(b));while(u.length&&E.buy(S,u[0])){if(E.lv(S,u[0])>=E.UP[u[0]].max)u.shift();u.sort((a,b)=>c(a)-c(b))}}};
 while(S.clock<maxH*3600){act();E.away(S,step);if(mode==='checkin')for(let k=0;k<6;k++){act();E.away(S,20)}
  C.t++;if(S.whales.length>=E.cap(S)){C.full++;if(M.firstfull===undefined)M.firstfull=S.clock/60}if(S.coves.some(c=>c.k&&!c.left))C.wait++;
  const b=E.found(S);for(const n of[6,9,12,15,18])if(b>=n)mark('found'+n);if(E.sets(S)>0)mark('set1');if(Object.keys(E.UP).every(u=>E.lv(S,u)>=E.UP[u].max))mark('upgrades');if(b===18&&M.upgrades!==undefined)break}
 return{M,S,C}}
if(require.main===module){const ks=['found6','found9','found12','set1','found15','found18','upgrades'],mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
 for(const m of process.argv[2]?process.argv[2].split(','):['careful','slow','random','nofeed','checkin']){const rs=[];for(let s=1;s<=21;s++)rs.push(run(s*31,m,m==='checkin'?24*30:40));
  console.log(m.padEnd(8),ks.map(k=>{const v=mid(rs.map(r=>r.M[k]??1e9));return k+' '+(v>1e8?'-':v<90?v.toFixed(0)+'m':(v/60).toFixed(1)+'h')}).join('  '),
   ` | calves ${mid(rs.map(r=>r.S.stats.born))}  choices/min ${mid(rs.map(r=>r.C.acts/(r.S.clock/60))).toFixed(1)}  full ${(100*mid(rs.map(r=>r.C.full/r.C.t))).toFixed(0)}% of the time  calf waiting ${(100*mid(rs.map(r=>r.C.wait/r.C.t))).toFixed(0)}%`)}}
module.exports={run};
