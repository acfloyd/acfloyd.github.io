/* Plays the game in a phone-sized Chrome. node screens.js [folder for screenshots]
   Needs Playwright (if node can't find it: NODE_PATH=$(npm root -g) node screens.js). It serves the page itself in an empty browser, so real saves are never touched. */
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const OUT=process.argv[2]||'/tmp/saltwhistle';fs.mkdirSync(OUT,{recursive:true});let failed=0;
const ok=(n,g,i='')=>{if(!g)failed++;console.log(g?'ok  ':'FAIL',n,i)};
// a bay about halfway through the game
const LATE=()=>{const E=__sw.E,S=E.fresh(62);S.up={clean:3,salmon:3,station:3,room:4,cove:1};S.whales=[];const N='Juniper Pepper Orrin Kelpie Marlow Inky Pearl Wren Olive Finch Echo Rook'.split(' ');for(let i=0;i<12;i++)S.whales.push({id:i+1,f:i%5,s:(i*3)%6,e:(i*2+1)%5,g:i%4===3?.3:1,name:N[i],keep:i===4});S.id=20;for(const w of S.whales)for(const p of E.PARTS)S.book[p+w[p]]=1;S.pts=1234;S.stats={born:30,released:15,orders:3,earned:900,paired:9};S.coves=[null,null];E.pair(S,0,1,2);S.coves[0].left=1e3;S.orders=[{f:1,s:null,e:null},{f:2,s:0,e:null},{f:5,s:5,e:4}];S.wild={f:1,s:3,e:3};S.wT=100;__sw.S=S};
(async()=>{const srv=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync(path.join(__dirname,'../index.html')))}).listen(0,'127.0.0.1');await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch(),cx=await b.newContext({viewport:{width:390,height:740},deviceScaleFactor:1,isMobile:true,hasTouch:true}),pg=await cx.newPage(),errors=[];pg.on('pageerror',e=>errors.push(String(e)));pg.on('console',m=>m.type()==='error'&&errors.push(m.text()));
pg.setDefaultTimeout(5000);await pg.clock.install();const w=(t=600)=>pg.waitForTimeout(t),ev=(f,a)=>pg.evaluate(f,a),shot=n=>pg.screenshot({path:`${OUT}/${n}.png`}),click=s=>pg.click(s);
await pg.goto(`http://127.0.0.1:${srv.address().port}/`);await w(900);await shot('1-new');
// the first few minutes
await click('[data-k=pairs]');await click('.cove.none');await w(200);await shot('2-pick');await click('[data-a=dopair]');await w(300);await click('[data-a=shut]');
await ev(()=>{__sw.S.coves[0].left=.1});await w(1000);ok('the first calf opens a discovery',await pg.locator('#sheet .got').count()===1&&await ev(()=>__sw.S.stats.born)===1);await shot('3-born');
await w(700);await click('#sheet [data-a=close]');await w(400);
const g0=await ev(()=>__sw.S.whales[2].g);await click('#fishbtn');await w(200);ok('tossing a fish uses one',await ev(()=>__sw.S.fish)<=9);await w(4000);await shot('4-calf');
// halfway
await ev(LATE);await w(2500);await shot('5-bay');
for(const k of['pairs','whales']){await click(`[data-k=${k}]`);await w(350);await shot('6-'+k)}
await click('[data-a=flt][data-on]');await click('[data-a=batch]');await click('[data-a=markall]');await w(200);await shot('7-batch');const n=await ev(()=>__sw.S.whales.length);await click('[data-a=dobatch]');await w(400);ok('several can be released at once',await ev(()=>__sw.S.whales.length)<n);
await ev(LATE);await w(300);await click('[data-a=shut]');await ev(()=>{__sw.news.length=0});
await ev(()=>{const S=__sw.S;for(const x of S.whales)if(x.id!==3&&x.e===0)x.e=1;S.whales[2].f=4;for(const x of S.whales)if(x.id!==3&&x.f===4)x.f=1;__sw.draw(true)});
await click('[data-k=whales]');await w(200);await click('[data-a=flt]:not([data-on])');await click('.tt[data-id="3"]');await w(200);await shot('8-whale');await click('#sheet [data-a=release]');await click('[data-a=yesgo]');ok('a tap right after a warning opens is ignored',await ev(()=>!!__sw.E.get(__sw.S,3)));await w(800);ok('releasing the last of a marking asks first',await pg.locator('[data-a=yesgo]').count()===1&&await ev(()=>!!__sw.E.get(__sw.S,3)));await shot('9-last');await click('#sheet [data-a=close]');await w(300);
await click('.tt[data-id="6"]');await click('#sheet [data-a=pairwith]');await w(200);await click('#sheet .tt[data-id="7"]');await w(200);await shot('10-pick2');await click('[data-a=dopair]');await w(300);ok('a second pair settles in',await ev(()=>!!__sw.S.coves[1]&&(__sw.S.coves[1].left=1e3)));
for(const t of['catalog','requests','improve']){await click(`[data-tab=${t}]`);await w(300);await pg.screenshot({path:`${OUT}/11-${t}.png`,fullPage:true})}
await ev(()=>{__sw.S.pts=1e7});await w(300);await click('[data-a=up][data-u=clean]');await w(800);await shot('12-bought');await click('#sheet [data-a=show]');await w(900);await shot('13-show');ok('"See it" goes to the bay',await ev(()=>document.body.className)==='p');
await click('[data-tab=requests]');const o=await ev(()=>__sw.S.stats.orders);await click('[data-a=give][data-i="0"]');await w(200);await shot('14-give');await click('#sheet [data-a=dogive] >> nth=0');await w(800);if(await pg.locator('[data-a=yesgo]').count())await click('[data-a=yesgo]');await w(300);ok('a request can be filled',await ev(()=>__sw.S.stats.orders)===o+1);
await click('[data-a=invite]');await w(300);ok('a passing whale can be invited',await ev(()=>!__sw.S.wild));
// a whale with markup for a name stays plain text everywhere
await ev(()=>{__sw.S.whales[0].name='<b>é&"';__sw.draw(true)});await click('[data-tab=bay]');await click('[data-k=whales]');await w(200);ok('names are shown as plain text',await pg.locator('.tt b').count()===0);await click('[data-a=shut]');
// saves and time away
await click('[data-tab=improve]');await click('[data-a=backup]');const code=await pg.inputValue('#bk'),book=await ev(()=>__sw.E.found(__sw.S));await click('#sheet [data-a=close]');await click('[data-a=reset]');await click('[data-a=doreset]');await w(300);ok('start over gives a new bay',await ev(()=>__sw.E.found(__sw.S))===5);
await click('[data-tab=improve]');await click('[data-a=restore]');await pg.fill('#rs','nonsense');await click('[data-a=dorestore]');ok('a bad backup is refused',await pg.locator('#rs').count()===1);await pg.fill('#rs',code);await click('[data-a=dorestore]');await w(300);ok('a backup restores, names and all',await ev(()=>__sw.E.found(__sw.S))===book&&await ev(()=>__sw.S.whales[0].name)==='<b>é&"');
await ev(()=>__sw.save());await pg.reload();await w();ok('progress survives a reload',await ev(()=>__sw.E.found(__sw.S))===book);
await ev(LATE);const born=await ev(()=>__sw.S.stats.born);await click('[data-tab=bay]');await pg.clock.fastForward('03:00:00');await w(1000);ok('calves arrive while away, up to the limit',await ev(()=>__sw.S.stats.born)>born&&await ev(()=>__sw.S.whales.length===__sw.E.cap(__sw.S)));await shot('15-away');while(await ev(()=>!!__sw.sheet)){await w(800);await pg.keyboard.press('Escape');await w(500)}
await ev(()=>{const S=__sw.S;for(const u in __sw.E.UP)S.up[u]=__sw.E.UP[u].max;while(S.coves.length<3)S.coves.push(null);__sw.draw(true)});await w(2500);
for(const[W,H]of[[320,560],[390,640],[412,915],[844,390],[1100,850]]){await pg.setViewportSize({width:W,height:H});let fit=true;for(const t of['catalog','requests','improve','bay']){await click(`[data-tab=${t}]`);await w(150);fit=fit&&await ev(()=>document.documentElement.scrollWidth)<=W}await w(300);fit=fit&&await ev(()=>{const c=document.querySelector('#bay');return[...__sw.pos.values()].every(p=>p.y>0&&p.y<c.clientHeight&&p.x>-20&&p.x<c.clientWidth+20)})
 const cut=await ev(()=>[...document.querySelectorAll('#dock span span,header h1')].filter(e=>e.scrollWidth>e.clientWidth+1||e.offsetHeight>32).map(e=>e.textContent));await w(500);ok(`fits ${W}x${H}`,fit&&!cut.length&&!await ev(()=>document.documentElement.scrollHeight>innerHeight),cut.join());await shot('16-'+W)}
ok('no page errors',!errors.length,errors.join('\n'));await b.close();srv.close();console.log('Screenshots in',OUT);process.exit(failed?1:0)})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
