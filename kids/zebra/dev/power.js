// How hard does Zebra Zoo work? node kids/zebra/dev/power.js [page to test]
// Adds up processor time for every browser process. Useful for comparing versions, not as a phone's real numbers.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const url='file://'+path.resolve(process.argv[2]||path.join(__dirname,'../index.html'));
(async()=>{const b=await chromium.launch();
// every process started by this script, by following parent ids
const cpu=()=>{const all={};for(const d of fs.readdirSync('/proc'))if(+d)try{const a=fs.readFileSync(`/proc/${d}/stat`,'utf8').split(') ').pop().split(' ');all[d]={up:a[1],t:+a[11]+ +a[12]}}catch{}
  let t=0;for(const d in all){let u=all[d].up;while(u&&u!=process.pid&&all[u])u=all[u].up;if(u==process.pid)t+=all[d].t}return t/100};
const zebra=i=>({k:['daddy','mommy','baby'][i%3],x:.1+i*.07,v:(i*.37)%1,ops:Array.from({length:12},(_,j)=>({c:(i+j)%9,w:20,h:0,p:Array.from({length:80},(_,q)=>[70+q*2.5,150+j*8+Math.sin(q/5)*12])}))});
for(const n of[0,4,12]){
  const c=await b.newContext({viewport:{width:412,height:800},deviceScaleFactor:2.625}),p=await c.newPage();await p.route('**/fonts.g*/**',r=>r.abort());
  await p.addInitScript(s=>localStorage.setItem('zebrazoo.v1',s),JSON.stringify({v:1,kind:'daddy',sound:true,drafts:{},herd:Array.from({length:n},(_,i)=>zebra(i))}));
  await p.goto(url);await p.waitForTimeout(2000);
  await p.evaluate(()=>{window.__f=[];let l=performance.now();const f=t=>{__f.push(t-l);l=t;requestAnimationFrame(f)};requestAnimationFrame(f)});
  const run=async(name,ms,fn)=>{await p.evaluate(()=>{__f.length=0});const a=cpu(),t=Date.now();if(fn)await fn();await p.waitForTimeout(Math.max(0,ms-(Date.now()-t)));const s=(Date.now()-t)/1000,f=await p.evaluate(()=>[...__f].sort((a,b)=>a-b));console.log(`${String(n).padStart(2)} zebras, ${name}: ${((cpu()-a)/s*100).toFixed(0)}% processor, slowest frames ${f[Math.floor(f.length*.95)]?.toFixed(0)} ms`)};
  await run('watching',3000);
  await run('painting',3000,async()=>{const box=await p.locator('#c').boundingBox(),t=Date.now();let i=0;while(Date.now()-t<2800){const y=box.y+box.height*.72+(i%5)*8;await p.mouse.move(110,y);await p.mouse.down();for(let q=0;q<14;q++){await p.mouse.move(110+q*9,y+Math.sin(q)*10);await p.waitForTimeout(12)}await p.mouse.up();i++}});
  await c.close();
}
await b.close()})();
