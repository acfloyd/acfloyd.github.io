/* Plays Bells of Brack at phone size. Usage: node screens.js [folder for pictures] [git ref, default HEAD]
   Checks that an island under way plays on the same as at that ref, that its saves load and play on, and the walking and the bell's wave. */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const now=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),old=execFileSync('git',['show',(process.argv[3]||'HEAD')+':brack/index.html'],{cwd:__dirname,maxBuffer:1e8}).toString();
const out=process.argv[2];if(out)fs.mkdirSync(out,{recursive:true});let bad=0;const ok=(c,t)=>{console.log((c?'ok   ':'FAIL ')+t);if(!c)bad++};
const engine=h=>{const M={exports:{}};new Function('module','exports',h.match(/<script>([\s\S]*?)<\/script>/)[1]+'\nmodule.exports=E')(M,M.exports);return M.exports};
const easy=(E,run,D)=>{let b=-1,t=Infinity;for(let i=0;i<77;i++)if(D.m.reg[i]>=0&&D.m.kind[i]!=='hollow'&&E.status(run,i)==='open'){const e=E.eta(run,D,i);if(e<t){t=e;b=i}}return b};
/* A simple player: takes the quickest place, or a guardian it can beat, and buys as it goes. */
function play(E,seed,secs,meta){meta=meta||E.newMeta(seed);const run=E.sow(meta,E.charts(meta)[0],0);let n=0;
 for(let t=0;t<secs;t+=2){while(run.picks)E.choose(run,meta,E.draft(run,meta)[0]);const D=E.derive(run,meta);if(!run.q.length){const h=D.m.hollow[run.bells],s=h!==undefined&&E.status(run,h)==='open'&&!E.beaten(run,D,h)?h:easy(E,run,D);if(s>=0)E.enqueue(run,s)}E.buy(run,'staff',1);E.buy(run,'trade',1);E.ring(run,meta);n+=E.advance(run,meta,2).length}
 return{run,meta,n}}
(async()=>{
const A=engine(old),B=engine(now);let same=0;
// an island already under way must play on exactly as before (fin only counts handbell finishes)
const plain=x=>JSON.stringify(x,(k,v)=>k==='fin'||k==='vil'&&v&&v.folk?undefined:v);
const on=(E,g)=>{for(let t=0;t<1500;t+=2){const{run,meta}=g;while(run.picks)E.choose(run,meta,E.draft(run,meta)[0]);if(!run.q.length){const s=easy(E,run,E.derive(run,meta));if(s>=0)E.enqueue(run,s)}E.buy(run,'staff',1);E.buy(run,'trade',1);E.ring(run,meta);E.advance(run,meta,2)}return plain(g)};
for(let s=1;s<=12;s++){const g=play(A,s*7717,300),h=JSON.parse(JSON.stringify(g));B.migrate(h.meta);same+=on(A,g)===on(B,h)}ok(same===12,`an island under way plays on the same on ${same} of 12`);
let page=now;const srv=http.createServer((q,r)=>{if(q.url!=='/'){r.statusCode=404;return r.end()}r.setHeader('content-type','text/html');r.end(page)}).listen(0);const b=await chromium.launch(),U=`http://127.0.0.1:${srv.address().port}/`;
const open=async(save,o={})=>{const c=await b.newContext({viewport:{width:390,height:760},...o}),p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));if(save)await p.addInitScript(s=>{localStorage.getItem('brack.v1')||localStorage.setItem('brack.v1',s)},JSON.stringify(save));await p.goto(U);return p};
const sv=(secs,seed=7717,more={})=>{const g=play(A,seed,secs);while(g.run.picks)A.choose(g.run,g.meta,A.draft(g.run,g.meta)[0]);g.run.q=[];return{meta:g.meta,run:g.run,depth:0,at:Date.now(),many:1,...more}};
const pic=async(p,n)=>{if(out)await p.screenshot({path:path.join(out,n+'.png')})};
// a save from the earlier version
let first;const opens=x=>[...Array(77).keys()].filter(i=>A.map(x.run.seed).reg[i]>=0&&A.status(x.run,i)==='open'&&A.map(x.run.seed).kind[i]!=='hollow').length;
for(let t=900,s=1;!first;s++){const x=sv(t,s*7717);if(x.run.bells>0&&opens(x)>3)first=x}
let p=await open(first);await p.waitForTimeout(500);
let st=await p.evaluate(()=>({done:Object.keys(__brack.S.run.done).length,bells:__brack.S.run.bells,g:__brack.S.run.total}));ok(st.done>=Object.keys(first.run.done).length&&st.bells===first.run.bells&&st.g>=first.run.total,`an earlier save loads: ${st.bells} bells, ${st.done} places`);await pic(p,'save');
// walking: send him to the open place farthest from him
const walk=await p.evaluate(async()=>{const S=__brack.S,w=t=>new Promise(r=>setTimeout(r,t)),tam=document.getElementById('tam'),pos=()=>{const m=new DOMMatrix(getComputedStyle(tam).transform);return[m.e,m.f]};const a=pos(),c=[];for(let i=0;i<77;i++)if(E.status(S.run,i)==='open'&&E.map(S.run.seed).kind[i]!=='hollow'){const g=document.querySelector(`.hex[data-i="${i}"]`).transform.baseVal[0].matrix;c.push([Math.hypot(g.e-a[0],g.f-a[1]),i])}c.sort((x,y)=>y[0]-x[0]);const i=c[0][1];S.run.hp[i]=1;S.run.staff=1;
 const tap=()=>document.querySelector(`.hex[data-i="${i}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true}));tap();tap();const t=[];let cls='';for(let n=0;n<11;n++){await w(150);t.push(pos());if(tam.classList.contains('walk'))cls='walk'}await w(500);const g=document.querySelector(`.hex[data-i="${i}"]`)?.transform.baseVal[0].matrix;return{a,t,cls,end:pos(),goal:[g.e,g.f],now:tam.className.baseVal,far:c[0][0]}});
ok(walk.cls==='walk'&&walk.now==='work',`Tam walks ${walk.far.toFixed()} steps, then works`);ok(Math.abs(walk.end[0]-walk.goal[0]-10)<1&&Math.abs(walk.end[1]-walk.goal[1]-4)<1,'and ends beside the place');ok(walk.t.every((q,n)=>!n||Math.hypot(q[0]-walk.t[n-1][0],q[1]-walk.t[n-1][1])<170),'without jumping');await pic(p,'work');
ok(!p.errs.length,'no errors '+p.errs);await p.close();
// bells: put him in front of each guardian with a sliver left
for(const[want,name]of[[1,'second'],[4,'last']]){let g,hh;for(let s=1;s<60&&!g;s++){const x=play(A,s*991,200);const m=A.map(x.run.seed);for(let i=0;i<77;i++)if(m.reg[i]>=0&&m.reg[i]<=want&&m.kind[i]!=='hollow')x.run.done[i]=1;for(let k=0;k<want;k++)x.run.done[m.hollow[k]]=1;x.run.bells=want;x.run.tools=want;x.run.picks=0;x.run.staff=want>1?600:200;const h=m.hollow[want];x.h=h;x.run.q=[];x.run.hp={[h]:1};if(A.status(x.run,h)==='open'){g={meta:x.meta,run:x.run,depth:0,many:1};hh=h}}
 for(const rm of[0,1]){p=await open(g,rm?{reducedMotion:'reduce'}:{});await p.waitForTimeout(500);await p.evaluate(h=>{document.querySelector(`.hex[data-i="${h}"]`).scrollIntoView({block:'center'});__brack.S.run.q=[h]},hh);await p.waitForFunction(n=>__brack.S.run.bells>n,want,{timeout:9000});const seen=await p.evaluate(()=>[document.querySelectorAll('#fx .peal').length,document.getElementById('dlg').open]);
  if(rm){await p.waitForTimeout(300);ok(!seen[0]&&await p.evaluate(()=>document.getElementById('dlg').open),`${name} bell, reduced motion: straight to the relic`);await p.context().close();continue}
  ok(seen[0]>=3&&!seen[1],`${name} bell: the wave rings out before the relic pop-up`);if(out)for(let n=0;n<6;n++){await pic(p,`bell-${want}-${n}`);await p.waitForTimeout(170)}
  await p.waitForFunction(()=>document.getElementById('dlg').open,null,{timeout:4000});await p.waitForTimeout(1200);ok(await p.evaluate(()=>!document.querySelector('#fx *')),'then the relic pop-up opens and the wave is gone');
  await p.locator('[data-relic]').first().click();await p.waitForTimeout(300);ok(await p.evaluate(()=>__brack.S.run.picks===0&&!document.getElementById('dlg').open),'and a relic can be picked');
  if(want===4){await p.click('#turn');await p.click('#yes');await p.click('[data-tab=isle]');await p.locator('[data-chart]').first().click();await p.waitForTimeout(500);ok(await p.evaluate(()=>document.getElementById('dlg').open||!!document.getElementById('tam')),'turning the tide and landing works')}
  ok(!p.errs.length,'no errors '+p.errs);await p.close()}}
// time away: no walking or wave, straight to where things stand
const off=sv(600);off.at=Date.now()-3*3600e3;off.meta.up.scout=1;p=await open(off);await p.waitForTimeout(300);ok(await p.evaluate(()=>!document.querySelector('#fx *')&&!document.querySelector('#tam.walk')),'after time away, no replay of what happened');await pic(p,'away');ok(!p.errs.length,'no errors '+p.errs);
// the village: rescue someone, house them, move them, clear a plot, see the favor, and keep it all after a reload
{const g=B.newMeta(77);g.chimes=60;g.tides=3;g.depth=1;const run=B.sow(g,B.charts(g)[0]),m=B.mapOf(run),a=B.NB[B.START].find(j=>m.reg[j]===0&&m.kind[j]!=='hollow');run.lost={[a]:'boatman'};run.staff=200;run.q=[a];
 p=await open({meta:g,run,depth:0,many:1});await p.waitForFunction(()=>/Garrick is safe/.test(document.getElementById('dlg').textContent),null,{timeout:5000});ok(true,'taking a lit place rescues someone, with a hello');await p.waitForTimeout(600);await p.click('#bye');
 await p.click('[data-tab=village]');await p.click('[data-wait=boatman]');await p.click('[data-plot="8"]');const at=()=>p.evaluate(()=>__brack.S.meta.vil.at.boatman);ok(await at()===8,'a newcomer can be given a home');
 await p.click('[data-plot="12"]');await p.click('[data-v=clear]');await p.click('[data-plot="8"]');await p.click('[data-v=move]');await p.click('[data-plot="12"]');ok(await at()===12&&await p.evaluate(()=>__brack.S.meta.chimes)===54,'a plot can be cleared and moved to');await pic(p,'village');
 ok(await p.evaluate(()=>document.querySelector('.card .wish .met')!==null),'and the wish for sand is met');
 await p.evaluate(()=>{const S=__brack.S;S.run.bells=1;S.run.picks=0});await p.click('#turn');await p.click('#yes');await p.click('[data-tab=isle]');ok(await p.locator('.chart .f').count()>0,'charts carry a favor');await pic(p,'favors');await p.locator('[data-chart]').first().click();await p.waitForTimeout(400);
 const r=await p.evaluate(()=>({f:Object.values(__brack.S.run.sp).filter(x=>x==='ferry').length,n:Object.keys(__brack.S.run.lost).length,v:__brack.S.run.vil.boatman,l:document.querySelectorAll('#map .lamp').length}));ok(r.f===2&&r.n===2&&r.v===1.5&&r.l===2,'the next island has ferries, lanterns and the village’s help');
 await p.reload();await p.waitForTimeout(400);ok(await at()===12&&!p.errs.length,'the village survives a reload '+p.errs);await p.close()}
{p=await open(first);await p.waitForTimeout(400);ok(await p.evaluate(()=>!!__brack.S.meta.vil&&!__brack.S.run.lost),'an earlier save gets an empty village and keeps its island');await p.click('[data-tab=village]');await p.click('[data-tab=goals]');ok(!p.errs.length,'no errors '+p.errs);await p.close();p=await open(off)}
// old pages can read what this one saves
await p.evaluate(()=>dispatchEvent(new Event('pagehide')));const back=await p.evaluate(()=>localStorage.getItem('brack.v1'));await p.close();page=old;p=await open(JSON.parse(back));await p.waitForTimeout(300);ok(await p.evaluate(()=>!!__brack.S.run)&&!p.errs.length,'the earlier version can open this save');
await b.close();srv.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
