// Simulated players. node sim.js [careful,slow,random,nofeed,checkin]  Prints the median time to each milestone over 21 bays.
// careful: near-perfect. slow: careful, but acts every 25 seconds. random: no plan. nofeed: careful, never tosses fish. checkin: looks in every 3 hours.
const E=require('./load')();
function run(seed,mode,maxH){const S=E.fresh(seed),R=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(seed+99),M={},pick=a=>a[R()*a.length|0],rnd=mode==='random';
 const step={checkin:10800,slow:25}[mode]||5,mark=k=>{if(M[k]===undefined)M[k]=S.clock/60};
 const act=()=>{
  if(mode!=='nofeed')while(S.fish>=1){const c=S.whales.filter(w=>w.g<1);if(!c.length)break;E.toss(S);E.eat(S,c.sort((a,b)=>E.sum(b)-E.sum(a))[0])}
  S.orders.forEach((o,i)=>{const w=S.whales.filter(w=>E.fits(o,w)&&E.canGo(S,w)&&(rnd||!E.last(S,w).length)).sort((a,b)=>E.sum(a)-E.sum(b))[0];if(w)E.fill(S,i,w.id)});
  const adults=()=>S.whales.filter(w=>w.g>=1);
  // choose pairs: best chance of something new, then the rarest parents
  const n=S.coves.length;
  if(rnd){for(let i=0;i<n;i++){if(S.coves[i]&&S.coves[i].n>=3)E.part(S,i);if(!S.coves[i]){const f=adults().filter(w=>!E.paired(S,w.id));if(f.length>1){const a=pick(f),b=pick(f);E.pair(S,i,a.id,b.id)}}}}
  else{const score=(a,b)=>E.newChance(S,a,b)*10/Math.sqrt(E.pairTime(S,a,b))+.03*(E.sum(a)+E.sum(b));
   for(let i=0;i<n;i++){const c=S.coves[i],f=adults().filter(w=>!E.paired(S,w.id)||(c&&(c.a===w.id||c.b===w.id)));let best=null,bs=c?score(E.get(S,c.a),E.get(S,c.b))*1.15:-1;
    for(let x=0;x<f.length;x++)for(let y=x+1;y<f.length;y++){const v=score(f[x],f[y]);if(v>bs){bs=v;best=[f[x].id,f[y].id]}}if(best){E.part(S,i);E.pair(S,i,...best)}}}
  const goal=S.whales.length>=E.cap(S)-(mode==='checkin'?E.cap(S)-4:1);
  if(goal||S.pts<1e9){const l=adults().filter(w=>rnd?E.canGo(S,w):E.spare(S,w)).sort((a,b)=>rnd?R()-.5:E.sum(a)-E.sum(b));while(l.length&&S.whales.length>(mode==='checkin'?4:E.cap(S)-2)){const w=l.shift();if(rnd||E.spare(S,w))E.release(S,w.id)}}
  if(S.wild&&!rnd&&S.whales.length<E.cap(S)&&S.pts>E.wildCost(S,S.wild)*4)E.invite(S);
  const u=Object.keys(E.UP).filter(u=>E.lv(S,u)<E.UP[u].max),c=u=>E.UP[u].cost(E.lv(S,u));
  if(rnd){const a=u.filter(u=>c(u)<=S.pts);if(a.length&&R()<.1)E.buy(S,pick(a))}else{u.sort((a,b)=>c(a)-c(b));while(u.length&&E.buy(S,u[0])){if(E.lv(S,u[0])>=E.UP[u[0]].max)u.shift();u.sort((a,b)=>c(a)-c(b))}}};
 while(S.clock<maxH*3600){act();E.away(S,step);if(mode==='checkin')for(let k=0;k<6;k++){act();E.away(S,20)}
  const b=E.found(S);for(const n of[6,9,12,15,18])if(b>=n)mark('found'+n);if(E.sets(S)>0)mark('set1');if(Object.keys(E.UP).every(u=>E.lv(S,u)>=E.UP[u].max))mark('upgrades');if(b===18&&M.upgrades!==undefined)break}
 return{M,S}}
if(require.main===module){const ks=['found6','found9','found12','set1','found15','found18','upgrades'];
 for(const m of process.argv[2]?process.argv[2].split(','):['careful','slow','random','nofeed','checkin']){const rs=[];for(let s=1;s<=21;s++)rs.push(run(s*31,m,m==='checkin'?24*30:40));
  console.log(m.padEnd(8),ks.map(k=>{const v=rs.map(r=>r.M[k]??1e9).sort((x,y)=>x-y)[10];return k+' '+(v>1e8?'-':v<90?v.toFixed(0)+'m':(v/60).toFixed(1)+'h')}).join('  '))}}
module.exports={run};
