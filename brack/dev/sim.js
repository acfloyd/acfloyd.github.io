/* Simulated players, island after island. Usage: node sim.js [active|scout] [how many] [fav]
   Prints when each carillon bell, everyone home and full houses came, in tides and hours. */
const E=(()=>{const M={exports:{}},h=require('fs').readFileSync(require('path').join(__dirname,'../index.html'),'utf8');new Function('module','exports',h.match(/<script>([\s\S]*?)<\/script>/)[1])(M,M.exports);return M.exports})();
const mode=process.argv[2]||'active',N=+process.argv[3]||5,V=!!E.FOLK,fav=process.argv[4]==='fav';
function island(meta,depth,maxS){const cs=E.charts(meta);const run=E.sow(meta,cs[0],depth);let last=0,t=0;const st=mode==='scout'?20:5;
 for(;t<maxS;t+=st){while(run.picks)E.choose(run,meta,E.draft(run,meta)[0]);const D=E.derive(run,meta);
  if(mode!=='scout'&&!run.q.length){const h=D.m.hollow[run.bells];let s=-1;if(h!==undefined&&E.status(run,h)==='open'&&!E.beaten(run,D,h))s=h;
   else{let bt=1/0;for(let i=0;i<77;i++)if(D.m.reg[i]>=0&&D.m.kind[i]!=='hollow'&&E.status(run,i)==='open'){let w=D.m.reg[i]===run.bells?.6:1;if(run.lost?.[i])w*=.3;if(fav&&run.fav&&E.FAVOR[run.fav.w]===D.m.kind[i])w*=.3;const e=E.eta(run,D,i)*w;if(e<bt){bt=e;s=i}}}if(s>=0)E.enqueue(run,s)}
  if(mode==='scout'&&!run.q.length){const h=D.m.hollow[run.bells];if(h!==undefined&&E.status(run,h)==='open'&&!E.beaten(run,D,h))E.enqueue(run,h)}
  for(let n=0;n<12;n++){const a=E.cost(run,'staff'),b=E.cost(run,'trade');if(!E.buy(run,a<=b?'staff':'trade',1))break}
  if(mode!=='scout')E.ring(run,meta);const pb=run.bells;E.advance(run,meta,st);if(run.bells>pb)last=t;if(run.bells===5)break;if(run.bells&&t-last>Math.max(900,last))break}
 return{run,t}}
function shop(m){for(;;){const c=E.CAR[m.car];let best=null,bc=1/0;for(const k in E.UPS){const u=E.UPS[k],n=E.lvl(m,k);if(n<u.max&&u.cost(n)<bc){bc=u.cost(n);best=k}}
  if(c&&c.cost<=m.chimes){E.cast(m);continue}if(best&&bc<=m.chimes&&(!c||bc<c.cost*.3)){E.upgrade(m,best);continue}break}
 if(V){const o=m.vil.open;if(o.length<18&&E.plotCost(o.length-6)<m.chimes*.5){const p=[...Array(19).keys()].filter(p=>p!==9&&!o.includes(p));E.clearPlot(m,p[m.tides%p.length])}E.arrange(m)}}
const rows=[];for(let s=1;s<=N;s++){const m=E.newMeta(s*111);if(mode==='scout')m.up.scout=1;let T=0,depth=0;const o={car:[],kept:0};for(let k=0;k<150;k++){depth=Math.min(m.depth,depth+1);const r=island(m,depth,7200);if(r.run.bells<5)depth=Math.max(0,depth-2);T+=r.t;if(r.run.kept)o.kept++;E.turn(r.run,m);shop(m);
  while(o.car.length<m.car)o.car.push(`${k+1}t/${(T/3600).toFixed(1)}h`);if(V){const h=E.home(m).length,f=E.WHO.reduce((a,w)=>a+(m.vil.folk[w]||0),0);if(h===12&&!o.all)o.all=k+1;if(f===36&&!o.full)o.full=k+1+'t/'+(T/3600).toFixed(1)+'h';if(k===9)o.at10=f}
  if(m.car>6&&(!V||o.full))break}o.keptOf=m.tides;rows.push(o)}
for(const o of rows)console.log(mode,V?'new':'old',JSON.stringify(o));
