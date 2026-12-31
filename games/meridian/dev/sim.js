/* Balance, with a player who plans each whole turn. node sim.js gear|muts|crew|campaign [hunts each] [site] [threat]
   It sees what the buttons show and nothing more, but never slips, so real people do worse. */
const G=require('./load')(),{Worker,isMainThread,workerData,parentPort}=require('worker_threads'),os=require('os');
const rng=q=>{let r=q%2147483646+1;return()=>(r=(r*16807)%2147483647)/2147483647},cp=o=>JSON.parse(JSON.stringify(o));
const SLIP=+process.env.SLIP||0;                               // chance per turn of tapping something at random
function value(S){const r=S.run;if(r.phase==='down')return-1e4;if(r.phase!=='fight')return 5e3+r.hp*10;const c=r.c;
 return r.hp*1.5-c.hp*1.1+Math.min(c.charge,5)*2+c.burn*.8+(c.soak?3:0)+(c.flux>=5?3:0)-(c.flux>7?6:0)-c.buff*20-(c.armor>2?c.armor:0)}
function turn(S,r){const bar=G.bar(S.meta);if(r()<SLIP){const can=bar.filter(k=>!G.why(S,k));if(can.length)G.use(S,can[Math.floor(r()*can.length)])}
 let beam=[[S,[]]],best=null,bv=-1e9;const end=(s,p)=>{const x=s.run.phase==='fight'?cp(s):s;if(x!==s)G.end(x);const v=value(x);if(v>bv){bv=v;best=p}};
 if(S.run.phase!=='fight')return;end(S,[]);
 for(let d=0;d<7&&beam.length;d++){const nx=new Map();for(const[s,p]of beam)for(const k of bar){if(G.why(s,k))continue;const x=cp(s);G.use(x,k);const q=[...p,k];end(x,q);if(x.run.phase==='fight'){const c=x.run.c,key=[c.hp,x.run.hp,c.energy,c.charge,c.flux,c.shield,c.burn].join();if(!nx.has(key))nx.set(key,[x,q,value(x)+c.energy*4+c.shield*.5])}}
  beam=[...nx.values()].sort((a,b)=>b[2]-a[2]).slice(0,5)}
 for(const k of best)G.use(S,k);if(S.run.phase==='fight')G.end(S)}
/* opt: force = mutation always taken first, ban, falls */
function hunt(S,q,site='bow',threat,opt={}){const r=rng(q);G.start(S,threat||S.meta.sites[site].t,q,'standard',site);if(opt.force)S.run.muts.includes(opt.force)||(S.run.muts.push(opt.force),opt.force==='heart'&&(S.run.max+=15,S.run.hp+=15));let turns=0,out;
 while(S.run){const R=S.run;if(R.phase==='trail'){const pod=R.trails.findIndex(t=>t.pod);G.go(S,pod>=0&&R.hp<R.max*.7?pod:Math.floor(r()*R.trails.length))}
  else if(R.phase==='fight'){turns++;turn(S,r)}
  else if(R.phase==='mutate'){if(R.trophies.length)G.trophy(S,R.trophies[0]);G.mutate(S,R.offer[Math.floor(r()*R.offer.length)])}
  else if(R.phase==='down'){if(G.aid(S,'imre',1)&&!R.nursed){G.fall(S,'imre');continue}out={won:0,step:R.step,turns,by:R.c.k};G.fall(S,'flee')}
  else{if(R.trophies.length)G.trophy(S,R.trophies[0]);if(R.learnable.length)G.takeMove(S,R.learnable[0]);out={won:1,step:R.step,turns,hp:R.hp/R.max};G.home(S)}}
 return out}
/* A player with rank rk in everything they carry, as they'd be by that threat. */
function kitted(w,s,rk,o={}){const S=G.fresh(),m=S.meta;for(const g of['w','s','st'])for(const k in m[g])m[g][k].r=rk;m.mod={forge:o.mod??2,med:o.mod??2,reactor:o.mod??2};m.load={w,s,m:null};for(const k of G.forks(m))G.fork(S,k,(G.WEAPONS[k]||G.SPELLS[k]).fork[o.fork||0]);m.sites.bow.w=1;m.sites.med.w=1;if(m.sites.engine)m.sites.engine.w=1;G.upgrade(S);if(o.crew)m.mate=o.crew,m.crew[o.crew].b=o.b||0;return S}
module.exports={hunt,kitted,turn};
if(!isMainThread){const{jobs}=workerData;for(const j of jobs){if(j.camp){parentPort.postMessage({id:j.id,...campaign(j.q,j)})}else{const S=j.new?G.fresh():kitted(j.w,j.s,j.rk,j);if(j.new&&j.w)S.meta.load.w=j.w;parentPort.postMessage({id:j.id,...hunt(S,j.q,j.site,j.t,j)})}}}
function campaign(q,j){const S=G.fresh(),m=S.meta,o={turns:0};const N=j.n||40;for(let i=1;i<=N;i++){const op=Object.keys(G.SITES).filter(k=>G.open(m,k)),site=op.find(k=>!m.sites[k].w)||op[i%op.length],x=hunt(S,q*1000+i,site);o.turns+=x.turns;if(x.won&&site==='bow'&&!o.bow){o.bow=i;o.bowT=o.turns}for(const k of['med','engine'])if(x.won&&site===k&&!o[k]){o[k]=i;o[k+'T']=o.turns}
  for(;;){const k=Object.keys(m.mod).sort((a,b)=>m.mod[a]-m.mod[b])[0];if(!G.repair(S,k))break}for(const k of G.forks(m))G.fork(S,k,(G.WEAPONS[k]||G.SPELLS[k]).fork[0]);const c=Object.keys(m.crew);if(c.length)m.mate=c[i%c.length];if(j.at&&i===j.at)o.th=m.sites.bow.t}
 return{...o,tb:m.sites.bow.t,tm:m.sites.med.t,wins:m.wins,rank:m.w.lance.r,hp:G.maxHp(m),mods:m.mod.forge}}
if(isMainThread&&require.main===module){const[mode='gear',n=40,site='bow',t=3]=process.argv.slice(2),N=+n,T=+t,rk=+process.env.RANK||4+2*T-2,jobs=[],add=(id,o)=>{for(let q=1;q<=N;q++)jobs.push({id,q:q*7919,site,t:T,rk,...o})};
 const W=Object.keys(G.WEAPONS),P=Object.keys(G.SPELLS);
 if(mode==='gear')for(const w of W)for(let i=0;i<4;i++)for(let k=i+1;k<4;k++)for(const f of[0,1])add(`${w} ${P[i]}+${P[k]} fork${f+1}`,{w,s:[P[i],P[k]],fork:f});
 if(mode==='muts'){add('(none)',{w:'lance',s:['tide','ember']});for(const k in G.MUTS)add(k,{w:'lance',s:['tide','ember'],force:k})}
 if(mode==='crew')for(const c of['',...Object.keys(G.CREW)])for(const b of c?[0,10,26]:[0])add((c||'alone')+' '+b,{w:'lance',s:['tide','ember'],crew:c||null,b});
 if(mode==='first')for(const w of['lance','cutter'])add('first hunt '+w,{new:1,w,t:1});
 if(mode==='campaign')for(let q=1;q<=N;q++)jobs.push({id:'c',camp:1,q,n:+site||40});
 const res={},C=os.cpus().length;let left=C;for(let i=0;i<C;i++){const x=new Worker(__filename,{workerData:{jobs:jobs.filter((_,k)=>k%C===i)}});x.on('message',r=>(res[r.id]??=[]).push(r));x.on('exit',()=>{if(--left)return;
  if(mode==='campaign'){const med=k=>{const a=res.c.map(r=>r[k]??1e9).sort((a,b)=>a-b);return a[a.length>>1]};console.log('median of',N,Object.fromEntries(['bow','bowT','med','medT','engine','engineT','tb','tm','wins','rank','hp','mods','turns'].map(k=>[k,med(k)])));return}
  for(const[id,a]of Object.entries(res).map(([i,a])=>[i,a,a.reduce((s,r)=>s+r.won,0)/a.length]).sort((a,b)=>b[2]-a[2])){const w=a.filter(r=>r.won),d={};a.forEach(r=>r.by&&(d[r.by]=(d[r.by]||0)+1));console.log(id.padEnd(30),String(Math.round(100*w.length/a.length)).padStart(3)+'%','turns',Math.round(a.reduce((s,r)=>s+r.turns,0)/a.length),'health left',w.length?Math.round(100*w.reduce((s,r)=>s+r.hp,0)/w.length)+'%':'-',JSON.stringify(d))}})}}
