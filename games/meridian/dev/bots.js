// Simulated players. random taps anything it can; careful scores what each move would do right now.
const rng=q=>{let r=q%2147483646+1;return()=>(r=(r*16807)%2147483647)/2147483647};
const pick=(a,r)=>a[Math.floor(r()*a.length)];
function careful(G,S){const r=S.run,c=r.c,inc=G.incoming(c)*(c.int.x||1);let best=null,b=0;
 for(const k of G.bar(S.meta)){if(G.why(S,k))continue;const o=G.calc(S,k),need=Math.max(0,inc-c.shield);let v=o.total;
  if(o.total>=c.hp)v+=1000;v+=o.burn*1.6+Math.min(o.shield,need)*1.3+Math.min(o.heal,r.max-r.hp)*1.1+(o.soak&&!c.soak?4:0)+(o.chill&&inc?inc*.4:0)+(G.MOVES[k].gain?3:0);
  if(c.int.wind&&c.taken+o.total*(G.MOVES[k].heavy?2:1)>=c.int.wind)v+=25;if(c.flux+o.flux>=10)v-=30;if(o.thorn)v-=o.thorn;v/=Math.max(.6,G.cost(r,k));if(v>b){b=v;best=k}}return best}
/* One hunt, start to finish. Returns {won, step}. check(S) runs after every action. */
function hunt(G,S,kind,seed,site='bow',check=()=>{}){const r=rng(seed);G.start(S,S.meta.sites[site].t,seed,'standard',site);let n=0,out=null;
 while(S.run&&n++<4000){const R=S.run;
  if(R.phase==='trail')G.go(S,kind==='careful'&&R.trails.some(t=>t.pod)&&R.hp<R.max*.65?R.trails.findIndex(t=>t.pod):Math.floor(r()*R.trails.length));
  else if(R.phase==='fight'){const can=G.bar(S.meta).filter(k=>!G.why(S,k)),k=kind==='random'?(r()<.12?null:pick(can,r)):careful(G,S);if(k)G.use(S,k);else G.end(S)}
  else if(R.phase==='mutate'){if(R.trophies.length)G.trophy(S,R.trophies[0]);G.mutate(S,pick(R.offer,r))}
  else if(R.phase==='down'){out={won:false,step:R.step};G.fall(S,['flee','drop'][Math.floor(r()*2)])}
  else if(R.phase==='won'){if(R.trophies.length)G.trophy(S,R.trophies[0]);if(R.learnable.length)G.takeMove(S,R.learnable[0]);out={won:true,step:R.step};G.home(S)}
  check(S)}
 return out||{stuck:true}}
/* Between hunts: buy the cheapest repair, take the first branch. */
function camp(G,S){const m=S.meta;for(;;){const k=Object.keys(m.mod).sort((a,b)=>m.mod[a]-m.mod[b])[0];if(!G.repair(S,k))break}for(const k of G.forks(m))G.fork(S,k,(G.WEAPONS[k]||G.SPELLS[k]).fork[0]);const c=Object.keys(m.crew);if(c.length)m.mate=c[0]}
module.exports={hunt,camp};
