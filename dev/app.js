/* Checks that the installable games install, work with no internet, show updates at once and keep saves.
   node dev/app.js [git ref to make the old saves with, default origin/main] [part of a folder's name, such as kids, to run only one]
   Running one per folder at the same time takes about 40 seconds.
   Needs Playwright (NODE_PATH=$(npm root -g) if node can't find it). */
const http=require('http'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),{chromium}=require('playwright');
const ROOT=path.join(__dirname,'..'),REF=process.argv[2]||'origin/main';
const APPS=[{dir:'kids/',games:[...fs.readFileSync(ROOT+'/kids/index.html','utf8').matchAll(/class="game" href="([^"]+)"/g)].map(m=>m[1])},...['games/saltwhistle/','games/slowwater/','games/slowlane/','games/meridian/','brack/'].map(dir=>({dir,games:[]}))].filter(a=>!process.argv[3]||a.dir.includes(process.argv[3]));
const TYPES={html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'};
const sound=v=>{try{return JSON.parse(v)?.sound}catch{}};let bad=0;const ok=(c,m,i='')=>{console.log((c?'ok   ':'FAIL ')+m,c?'':i);if(!c)bad++},nap=t=>new Promise(r=>setTimeout(r,t));
// a stand-in for the site. mode: new, old (the files at REF), down, slow, broken. edit adds a line to every page, like an update would
const site={mode:'new',edit:'',hits:0};
const srv=http.createServer(async(q,r)=>{site.hits++;let f=decodeURIComponent(new URL(q.url,'http://x').pathname);if(f.endsWith('/'))f+='index.html';
  if(site.mode==='slow')await nap(20000);if(site.mode==='broken'){r.writeHead(503);return r.end('broken')}
  let b;try{b=site.mode==='old'?execFileSync('git',['show',REF+':'+f.slice(1)],{cwd:ROOT,maxBuffer:1e8,stdio:['ignore','pipe','ignore']}):fs.readFileSync(ROOT+f)}catch{r.writeHead(404);return r.end('none')}
  const ext=f.split('.').pop();if(ext==='html'&&site.edit)b=b.toString().replace('</title>','</title><meta name="edit" content="'+site.edit+'">');
  r.writeHead(200,{'content-type':TYPES[ext]||'text/plain','cache-control':'max-age=600'});r.end(b)}); // GitHub Pages also says max-age=600
const listen=p=>new Promise(r=>srv.listen(p,'127.0.0.1',r));
(async()=>{await listen(0);const port=srv.address().port,U=`http://127.0.0.1:${port}/`,b=await chromium.launch();
const down=()=>{const d=new Promise(r=>srv.close(r));srv.closeAllConnections();return d};
for(const app of APPS){console.log('\n'+app.dir);const c=await b.newContext({viewport:{width:390,height:760},isMobile:true,hasTouch:true}),p=await c.newPage(),errs=[],out=[];
  p.on('pageerror',e=>errs.push(e.message));c.on('request',q=>{if(!q.url().startsWith(U)&&!/^(data|blob):/.test(q.url()))out.push(q.url())});
  p.setDefaultTimeout(15000);await p.route('**/fonts.g*/**',r=>r.abort());const pages=[app.dir,...app.games.map(g=>app.dir+g)],edit=()=>p.evaluate(()=>document.querySelector('meta[name=edit]')?.content||''),saves=()=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
  // play the version before this one first, so there are saves and no offline copy, as on a real phone
  site.mode='old';site.edit='';let fresh=0;for(const g of pages){if(!(await p.goto(U+g)).ok()){fresh++;continue} // a game added since then has no save yet
    await nap(1300);await p.mouse.click(190,330);await nap(300);if(await p.$('#sound'))await p.evaluate(()=>document.getElementById('sound').click());await nap(600);
    // some games only save once something is chosen
    for(let i=0;i<8&&await p.evaluate(()=>!localStorage.length);i++){await p.evaluate(i=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.disabled);b[i%b.length]?.click()},i);await nap(300)}}
  const before=JSON.parse(await saves());site.mode='new';
  await p.goto(U+'README.md');await p.evaluate(()=>caches.open('someone-else').then(c=>c.put('/x',new Response('x'))));
  await p.goto(U+app.dir);await p.evaluate(()=>navigator.serviceWorker.ready);await nap(500);
  const now=Object.fromEntries(JSON.parse(await saves()));ok(before.length>0&&before.length>=Math.max(1,app.games.length-fresh)&&before.every(([k,v])=>now[k]&&sound(now[k])===sound(v)),'saves from the version before are still there: '+before.map(x=>x[0]).join(', '));
  const cdp=await c.newCDPSession(p),m=await cdp.send('Page.getAppManifest'),inst=await cdp.send('Page.getInstallabilityErrors');
  ok(!m.errors.length&&!inst.installabilityErrors.filter(e=>e.errorId!=='in-incognito').length,'Chrome finds nothing that stops it installing',JSON.stringify([m.errors,inst]));
  const man=JSON.parse(m.data);ok(['any','maskable'].every(w=>[192,512].every(s=>man.icons.some(i=>i.purpose===w&&i.sizes===`${s}x${s}`&&fs.readFileSync(path.join(ROOT,app.dir,i.src)).readUInt32BE(16)===s))),'icons are there in both sizes');
  for(const g of pages){await p.goto(U+g);const h=await p.evaluate(()=>document.querySelector('link[rel=manifest]')?.href);ok(h===U+app.dir+'manifest.webmanifest','belongs to the app: '+g,h)}
  // an update shows on the very next visit
  site.edit='two';await p.goto(U+app.dir);ok(await edit()==='two','an update shows on the next visit');await nap(300);
  // no internet, in pages opened and not opened since
  await down();errs.length=out.length=0;
  for(const g of pages){const r=await p.goto(U+g).catch(e=>null);await nap(900);ok(r&&r.ok()&&(await p.title()).length>3&&!errs.length,'opens with no internet: '+g,errs.join())}
  ok(await p.evaluate(()=>document.fonts.ready.then(()=>[...document.fonts].filter(f=>f.status==='error').length===0&&[...document.fonts].some(f=>f.status==='loaded'))),'the lettering is right with no internet');
  await p.goto(U+app.dir);ok(await edit()==='two','the kept copy is the newest one seen');
  const home=await p.goto(U+app.dir+'index.html').catch(()=>null);ok(home?.ok(),'index.html works too');
  ok(!out.length,'nothing is fetched from other sites',out.join());
  await listen(port);site.edit='three';await p.goto(U+app.dir);ok(await edit()==='three','back online, the update shows at once');await nap(300);
  site.mode='broken';await p.goto(U+app.dir);ok(await edit()==='three','a broken site still opens the kept copy');
  site.mode='slow';const t=Date.now();await p.goto(U+app.dir,{waitUntil:'commit'});const s=(Date.now()-t)/1000;ok(await edit()==='three'&&s<8,`a very slow connection opens the kept copy after ${s.toFixed(1)} s`);srv.closeAllConnections();site.mode='new';
  ok((await p.evaluate(()=>caches.keys())).includes('someone-else'),'other pages’ kept copies are left alone');
  const after=Object.fromEntries(JSON.parse(await saves()));ok(before.every(([k])=>after[k]),'saves are still there at the end');
  await c.close()}
await b.close();srv.closeAllConnections();srv.close();console.log(bad?bad+' failed':'All good');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e);process.exit(1)});
