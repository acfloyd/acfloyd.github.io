// Simulated players. node sim.js [careful,real,random,nofeed,idle]  Prints the median time to each milestone.
// careful: near-perfect. real: careful but slower. random: no plan. nofeed: careful, never drops food. idle: looks in every 30 minutes and uses the pond keeper.
const E=require('./load')();
function run(seed,mode,maxH=30,size=12,ponds=0){const S=E.fresh(seed,size);S.ponds=ponds;let seen=0,at=0,dry=0,longest=0;const T=size*size,R=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(seed+99),M={};const mark=(k)=>{if(M[k]===undefined)M[k]=S.clock/60};
 const step=mode==='idle'?1800:mode==='real'?20:5;const pick=a=>a[R()*a.length|0];
 if(mode==='idle')S.auto={collect:true,sell:true,repeat:true};
 while(S.clock<maxH*3600){
  if(step>10&&mode==='idle')E.away(S,step);else for(let i=0;i<step;i+=5)E.tick(S,5);
  for(let rep=0;rep<(mode==='idle'?3:1);rep++){
  if(mode==='idle'&&rep)E.away(S,60);
  // river trips and project jobs, in ponds of 12. The random player sends anyone anywhere
  if(E.river&&E.river(S)){S.trips.forEach((t,i)=>{if(t&&t.left<=0)E.bring(S,i)});
   for(let n=0;n<2&&S.trips.includes(null);n++){const f=S.turtles.filter(t=>t.g>=1&&!E.nesting(S,t.id)),o=S.board.map((o,i)=>{if(!o||f.length<5)return null;if(mode==='random')return{i,ids:[pick(f).id],q:R()};const a=f.find(t=>t.s===o.s&&t.k===o.k)||f.find(t=>t.s===o.s),b=f.find(t=>t!==a&&t.k===o.k)||f.find(t=>t!==a),ids=[a,b].filter(Boolean).map(t=>t.id);return{i,ids,q:E.fitFor(S,o,ids)}}).filter(x=>x&&x.q>0).sort((a,b)=>b.q-a.q)[0];if(!o||!E.send(S,o.i,o.ids))break}}
  for(const u in S.proj||{}){const j=S.proj[u].jobs.find(j=>j.t==='give');for(const t of E.giftable(S,j))if(j.c<j.n&&(mode==='random'||!E.last(S,t).s&&!E.last(S,t).k))E.gift(S,u,t.id)}
  const jobs=Object.values(S.proj||{}).flatMap(p=>p.jobs).filter(j=>j.c<j.n),wantG=t=>mode!=='random'&&jobs.some(j=>j.t==='give'&&j.s===t.s&&j.k===t.k);
  for(let i=0;i<S.inc.length;i++)E.hatch(S,i);
  for(const e of E.eggReady(S).sort((a,b)=>!!b.x-!!a.x||(mode==='random'?0:b.w-a.w)||b.id-a.id))if(!E.warm(S,e.id))break;
  if(E.rackFree(S)<6)for(const e of S.rack.filter(e=>!e.x).slice(0,8))E.sellEgg(S,e.id);
  while(mode!=='nofeed'&&S.jar>=1){const t=S.turtles.filter(t=>t.g<1).sort((a,b)=>E.base(b.s,b.k)-E.base(a.s,a.k))[0];if(!t)break;E.feed(S,t.id)}
  // warm stones go to the egg that would take longest. The one who only looks in uses them too, once a visit
  if(E.stone&&mode!=='random'){for(;S.stones>=1;){let b=-1;S.inc.forEach((e,i)=>{if(e&&e.left>e.T*.25&&(b<0||e.T>S.inc[b].T))b=i});if(b<0||!E.stone(S,b))break}}
  // keepers: the two best holders of each trait
  const ad=S.turtles.filter(t=>t.g>=1),keep=new Set();
  if(mode==='random'){shuffle=ad.slice().sort(()=>R()-.5).slice(0,Math.max(4,E.cap(S)>>1)).forEach(t=>keep.add(t.id))}
  else if(size>10){ // space is tight with 12 of each, so hold on to turtles that cover two needs at once
   const need=new Set;for(const t of ad)need.add('s'+t.s).add('k'+t.k);E.here(S).lan.forEach(L=>{const t=ad.find(t=>t.s===L.s&&t.k===L.k);if(t){keep.add(t.id);need.delete('s'+t.s);need.delete('k'+t.k)}});
   while(need.size){let b=null,bs=-1;for(const t of ad){const q=need.has('s'+t.s)+need.has('k'+t.k)+(t.s+t.k)/100;if(q>=1&&q>bs){bs=q;b=t}}if(!b)break;keep.add(b.id);need.delete('s'+b.s);need.delete('k'+b.k)}}
  else for(const f of['s','k'])for(let v=0;v<size;v++){const l=ad.filter(t=>t[f]===v).sort((a,b)=>E.base(b.s,b.k)-E.base(a.s,a.k));l.slice(0,1).forEach(t=>keep.add(t.id))}
  // a lantern only works while its turtle lives here
  if(mode!=='random')E.here(S).lan.forEach(L=>{const t=ad.find(t=>t.s===L.s&&t.k===L.k);if(t)keep.add(t.id)});
  if(keep.size<2)ad.slice(0,2).forEach(t=>keep.add(t.id));
  // cap keepers
  let ks=ad.filter(t=>keep.has(t.id)).sort((a,b)=>E.base(b.s,b.k)-E.base(a.s,a.k));while(ks.length>E.cap(S)-E.clutch(S)&&ks.length>2)keep.delete(ks.pop().id);
  S.orders.forEach((o,i)=>{const t=ad.filter(t=>E.get(S,t.id)&&E.fits(o,t)&&!keep.has(t.id)&&!E.nesting(S,t.id)).sort((a,b)=>E.orderPay(S,o,b)-E.orderPay(S,o,a))[0];if(t)E.fill(S,i,t.id)});
  for(const t of ad)if(E.get(S,t.id)&&!keep.has(t.id)&&!wantG(t)&&(E.demand(S,t.s,t.k)>.6||S.turtles.length>=E.cap(S)-1))E.sell(S,t.id);
  // someone with a request job to finish passes on visitors nobody here suits
  if(jobs.some(j=>j.t==='orders')&&(mode==='idle'||R()<.01))S.orders.forEach((o,i)=>{if(o&&!S.turtles.some(t=>E.suits(o,t)))E.pass(S,i)});
  // trader
  S.trader.forEach((o,i)=>{if(o&&S.coins>=o.cost*(o.u?3:1)&&(o.u||[0,1,2].some(v=>!S.turtles.some(t=>t.s===v)||!S.turtles.some(t=>t.k===v)))&&S.turtles.length<E.cap(S)-2)E.buyT(S,i)});
  // upgrades
  const blocked=S.rack.map(e=>[e.s,e.k]);
  let w=Object.keys(E.UP).filter(u=>E.lv(S,u)<E.top(S,u)&&(!E.ready||E.ready(S,u))&&(u!=='helper'||mode==='idle')&&(!['lily','show'].includes(u)||mode==='random'||S.coins>10*E.UP[u].cost(E.lv(S,u),S))); // the two that don't speed anything up wait until they're cheap
  if(mode==='random'){const u=w.filter(u=>E.UP[u].cost(E.lv(S,u),S)<=S.coins);if(u.length&&R()<.1)E.buy(S,pick(u))}
  else{const c=u=>E.UP[u].cost(E.lv(S,u),S)*((u==='warm'&&blocked.some(b=>E.need(S,b[0])>E.env(S,'warm')))||(u==='water'&&blocked.some(b=>E.need(S,b[1])>E.env(S,'water')))?.3:(u==='warm'||u==='water')?3:u==='food'?2.5:1);w.sort((a,b)=>c(a)-c(b));if(w[0])E.buy(S,w[0])}
  // breed
  if(mode==='idle')for(let i=0;i<S.nests.length;i++)E.rest(S,i);
  for(let i=0;i<S.nests.length;i++){if(S.nests[i]||E.rackFree(S)<E.clutch(S)||(mode!=='random'&&E.eggReady(S).length>3*S.inc.length))continue;const a=S.turtles.filter(t=>t.g>=1&&!E.nesting(S,t.id));if(a.length<2)break;let best=null,bs=-1;
   if(mode==='random'){best=[pick(a),pick(a)];if(best[0]===best[1])continue}
   else for(let x=0;x<a.length;x++)for(let y=x+1;y<a.length;y++){const A=a[x],B=a[y],p=E.preview(S,A,B);let v=0;
     if(p.s===null)v+=5;if(p.k===null)v+=5;
     if(p.s!==null&&p.k!==null){if(!S.book[p.s+'-'+p.k])v+=E.canLive(S,p.s,p.k)?6:1;}
     for(const s of new Set([A.s,B.s]))for(const k of new Set([A.k,B.k]))if(!S.book[s+'-'+k]&&E.canLive(S,s,k))v+=1+.4*(E.clutch(S)-1)*.6;
     for(const j of jobs)if(j.t==='give')v+=4*E.odds(S,A,B,j.s,j.k);else if(j.t==='raise')v+=2*E.odds(S,A,B,j.f==='s'?j.v:null,j.f==='k'?j.v:null);
     v+=.02*(A.s+A.k+B.s+B.k)+R()*.3;v/=Math.sqrt(p.T);if(v>bs){bs=v;best=[A,B]}}
   E.breed(S,i,best[0].id,best[1].id)}
  }
  // time spent in stretches of over 10 minutes with nothing found, finished or brought home
  const sum=Object.keys(S.book).length+Object.keys(S.xs).length+Object.keys(S.xk).length+(S.stats.trips||0)+S.stats.orders+Object.values(S.up).reduce((a,v)=>a+v,0)+Object.values(S.proj||{}).reduce((a,p)=>a+p.jobs.reduce((a,j)=>a+j.c,0),0);if(sum!==seen){const g=S.clock-at;if(g>600)dry+=g;longest=Math.max(longest,g);seen=sum;at=S.clock}
  const b=Object.keys(S.book).length,l=Object.keys(S.lan).length;for(const n of[8,16,32,48,64,75,100,108,144])if(b>=n)mark('book'+n);for(const n of[1,3,5,7])if(l>=n)mark('lan'+n);
  if(E.env(S,'warm')>=E.maxEnv(S)&&E.env(S,'water')>=E.maxEnv(S))mark('env');if(b===T&&l===7)break}
 return{M,S,dry,longest}}
if(require.main===module){const ks=['book8','lan1','book16','lan3','book32','lan5','env','lan7','book48','book75','book100','book144'];
for(const m of process.argv[2]?process.argv[2].split(','):['careful','real','random','nofeed','idle']){const rs=[];for(let s=1;s<=9;s++)rs.push(run(s*31,m,m==='idle'?24*14:60));
 console.log(m.padEnd(8),ks.map(k=>{const a=rs.map(r=>r.M[k]??1e9).sort((x,y)=>x-y);const v=a[4];return k+' '+(v>1e8?'-':v<90?v.toFixed(0)+'m':(v/60).toFixed(1)+'h')}).join('  '))}}
module.exports={run};
