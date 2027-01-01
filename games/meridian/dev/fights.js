/* Checks the fight animation: every beast attack and every move of yours plays without an error, lands its number,
   cleans up after itself and never changes the fight. Usage: node fights.js [folder for pictures] */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
let h=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');const end=h.lastIndexOf('</script>');
// let the test reach the page's own functions
const i=h.lastIndexOf('function play(ev',end);h=h.slice(0,i)+'window.__f={get S(){return S},set S(v){S=v},act,paint,G,PLAY,FOE,POSE};'+h.slice(i);
const out=process.argv[2];let bad=0;const ok=(c,t)=>{console.log((c?'ok   ':'FAIL ')+t);if(!c)bad++};
(async()=>{const srv=http.createServer((q,r)=>{if(q.url!=='/'){r.statusCode=404;return r.end()}r.setHeader('content-type','text/html');r.end(h)}).listen(0);const b=await chromium.launch(),U=`http://127.0.0.1:${srv.address().port}/`;
const open=async o=>{const p=await b.newPage({viewport:{width:390,height:740},...o});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(U);await p.evaluate(()=>{document.querySelector('dialog[open]')?.close();
 window.setup=(k,i,x={})=>{const f=__f,S=f.G.fresh();f.G.start(S,1,5,'standard','bow');f.G.go(S,0);const c=S.run.c;Object.assign(c,{k,hp:60,max:90,i,int:{...f.G.BEASTS[k].moves[i]},turn:3,traits:[],energy:9,charge:9,burn:0,...x});S.run.max=S.run.hp=900;f.S=S;f.paint();return S};
 window.fxs=()=>document.querySelectorAll('.scene>g[pointer-events=none]').length});return p};
const p=await open();
const names=await p.evaluate(()=>{const{G,FOE,PLAY,POSE}=__f,a=[],b=[];for(const k in G.BEASTS)for(const m of G.BEASTS[k].moves){if(m.wind?!POSE[k]:!FOE[k]?.[m.n])a.push(k+' '+m.n)}for(const m in G.MOVES)if(!PLAY[m])b.push(m);return[a,b]});
ok(!names[0].length,'every beast attack has an animation '+names[0]);ok(!names[1].length,'every move of yours has an animation '+names[1]);
// beasts: all attacks, one after another
const r=await p.evaluate(async()=>{const{G}=__f,bad=[],w=t=>new Promise(r=>setTimeout(r,t));for(const k in G.BEASTS)for(let i=0;i<G.BEASTS[k].moves.length;i++){const S=setup(k,i),foe={...S.run.c.int},hp=S.run.hp,ev=G.end(S),late=S.run.hp;const d=__f.act(ev,{foe});if(S.run.hp!==late)bad.push(k+i+' changed health');const hits=ev.filter(e=>e.t==='ow').length;if(document.querySelectorAll('#stage .fl.void,#stage .fl.frost').length<hits)bad.push(k+' '+foe.n+' numbers');if(d>1500)bad.push(k+' '+foe.n+' takes '+d);await w(25)}return bad});
ok(!r.length,'all attacks play and change nothing '+r);
await p.waitForTimeout(1800);ok(await p.evaluate(()=>fxs())===0,'effects are gone afterwards');
const m=await p.evaluate(async()=>{const bad=[],w=t=>new Promise(r=>setTimeout(r,t));setup('grazer',0);for(const mv in __f.PLAY){__f.act([{t:'hit',n:9,type:'phys'},{t:'hit',n:3,type:'phys'}],{mv});await w(25)}return[bad,document.querySelectorAll('#foeart').length]});
ok(m[1]===1,'all moves of yours play on one beast');await p.waitForTimeout(2000);ok(await p.evaluate(()=>fxs())===0,'their effects are gone afterwards');
// poses and what clings to the beast
const pose=(k,i,x)=>p.evaluate(([k,i,x])=>{setup(k,i,x);return[document.getElementById('foeart').style.transform,!!document.getElementById('aura')]},[k,i,x]);
const shot=async n=>{if(out){await p.waitForTimeout(500);await p.locator('#stage').screenshot({path:path.join(out,n+'.png')})}};
const wind=await p.evaluate(()=>__f.G.BEASTS.bull.moves.findIndex(m=>m.wind));
let q=await pose('bull',wind,{});ok(q[0]&&!q[1],'a wind-up changes the pose');await shot('windup');
q=await pose('bull',wind+1,{});ok(q[0],'the pose holds until the big hit');
q=await pose('bull',0,{int:{n:'Reeling',reel:1}});ok(q[0]&&q[1],'a stopped beast reels');await shot('reel');
q=await pose('matron',0,{int:{n:'Asleep',zz:1}});ok(q[0]&&q[1],'a sleeping beast droops');await shot('sleep');
q=await pose('grazer',0,{burn:9});ok(!q[0]&&q[1],'burning shows');await shot('burn');q=await pose('spore',0,{chill:1,soak:1});ok(q[1],'chilled and soaked show');await shot('wet');
q=await pose('grazer',0,{});ok(!q[0]&&!q[1],'a calm beast stands plainly');
if(out){for(const k of['grazer','skitter','bull']){await p.evaluate(k=>{const S=setup(k,0,{hp:0});__f.act([{t:'hit',n:9,type:'phys'},{t:'dead'}],{mv:'slash'})},k);for(const t of[250,250]){await p.waitForTimeout(t);await p.locator('#stage').screenshot({path:path.join(out,`dead-${k}-${t}.png`)})}}}
ok(!p.errs.length,'no errors '+p.errs.slice(0,3));await p.close();
const c=await open({reducedMotion:'reduce'});const n=await c.evaluate(()=>{const S=setup('bull',1),foe={...S.run.c.int};__f.act(__f.G.end(S),{foe});__f.act([{t:'hit',n:9,type:'phys'}],{mv:'starfall'});return[fxs(),document.getAnimations().filter(a=>a.effect.target.closest?.('.scene')&&a.effect.getTiming().iterations===Infinity&&a.playState==='running').length,document.querySelectorAll('#stage .fl').length]});
ok(n[0]===0&&n[1]===0&&n[2]>0,'with reduced motion, numbers only '+n);ok(!c.errs.length,'no errors with reduced motion '+c.errs);
await b.close();srv.close();process.exit(bad?1:0)})();
