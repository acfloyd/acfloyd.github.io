// Plays Owie Office in a simulated browser: node kids/owies/dev/screens.js [folder for pictures]
const {chromium}=require('playwright'),path=require('path'),out=process.argv[2]||'/tmp/owies';require('fs').mkdirSync(out,{recursive:true});
const url='file://'+path.resolve(__dirname,'../index.html');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const SAVE={st:{star:2,fish:1},mine:null,sound:false,n:4};
(async()=>{const b=await chromium.launch();
// every size and every part has its own page, and they all play side by side
const jobs=[[390,760],[320,560],[844,390],[1024,768]].flatMap(s=>['visit','check-ups','party','toddler'].map(part=>[...s,part]));
await Promise.all(jobs.map(async([w,h,part])=>{
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true}),p=await c.newPage(),errs=[],n=`${w}x${h} `;p.setDefaultTimeout(4000);p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/fonts.g*/**',r=>r.abort());await p.addInitScript(s=>{localStorage['owies.v1']??=s},JSON.stringify({...SAVE,n:part==='visit'?4:5}));await p.goto(url);
  const ills=()=>p.evaluate(()=>__t.ills.map(i=>[i.type,!!i.found,!!i.done])),tap=async(x,y)=>p.mouse.click(...await at(x,y)),at=(x,y)=>p.evaluate(([x,y])=>{const q=new DOMPoint(x,y).matrixTransform(document.getElementById('s').getScreenCTM());return[q.x,q.y]},[x,y]);
  const full=()=>p.evaluate(()=>!!document.fullscreenElement),label=()=>p.getAttribute('#full','aria-label');
  const shown=()=>p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===b}));
  if(part==='visit'){
  ok(await p.evaluate(()=>document.documentElement.scrollWidth)===w,n+'no sideways scrolling');ok(await shown(),n+'every button is on screen and not covered');
  await p.screenshot({path:`${out}/${w}-1.png`});
  await p.click('#full');await p.waitForTimeout(300);ok(await full()&&await label()==='Leave full screen',n+'button goes full screen');ok(await shown(),n+'every button still fits in full screen');
  await p.click('#go');await p.waitForTimeout(1900);
  await p.evaluate(()=>{const s=document.getElementById('say');s.textContent='Ouch! A splinter in my cheek!';s.classList.remove('off')});await p.waitForTimeout(300);
  ok(await p.evaluate(()=>{const a=document.getElementById('say').getBoundingClientRect(),f=document.getElementById('full').getBoundingClientRect();return a.left>=0&&a.right<=f.left}),n+'longest line stays clear of the buttons');await p.screenshot({path:`${out}/${w}-2.png`});
  // fix every owie by tapping: the third tap always works
  for(let i=0;i<30;i++){const q=await p.evaluate(()=>{const o=__t.owies.find(o=>!o.done);if(!o)return null;const m=document.getElementById('s').getScreenCTM(),q=new DOMPoint(o.x,o.y).matrixTransform(m);return[q.x,q.y]});if(!q)break;await p.mouse.click(...q);await p.waitForTimeout(500)}
  ok(await p.evaluate(()=>__t.owies.every(o=>o.done)),n+'owies can be fixed in full screen');
  await p.click('#go');await p.waitForSelector('#pick[open]');await p.waitForTimeout(900);await p.screenshot({path:`${out}/${w}-3.png`});await p.click('#three button');await p.waitForTimeout(2900);
  ok(await full(),n+'still full screen for the next patient');
  await p.click('#book');ok(await p.isVisible('#pages'),n+'sticker book opens over full screen');await p.click('#shut');
  await p.click('#full');await p.waitForTimeout(300);ok(!await full()&&await label()==='Full screen',n+'button leaves full screen');
  const s=await p.evaluate(()=>JSON.parse(localStorage['owies.v1']));ok(s.st.star===2&&s.st.fish===1&&s.n===5&&Object.keys(s.st).length===3,n+'old stickers kept, one added');
  }
  if(part==='check-ups'){
  // an old save's first check-up is one cracked bone
  await p.click('#go');await p.waitForTimeout(1900);
  ok(JSON.stringify(await ills())==='[["bone",false,false]]',n+'first check-up is one cracked bone');ok(await shown(),n+'check-up tools fit');
  await p.click('[data-tool=xray]');await p.mouse.move(...await at(200,200));await p.mouse.down();await p.mouse.move(...await at(200,300),{steps:4});await p.screenshot({path:`${out}/${w}-4.png`});
  const b0=await p.evaluate(()=>[__t.ills[0].x,__t.ills[0].y]);await p.mouse.move(...await at(b0[0],b0[1]+22),{steps:8});await p.mouse.up();ok((await ills())[0][1],n+'sliding the X-ray finds the crack');await p.waitForTimeout(400);await p.screenshot({path:`${out}/${w}-5.png`});
  await p.click('[data-tool=wrap]');await tap(200,310);ok((await ills())[0][2]&&await p.evaluate(()=>document.getElementById('go').classList.contains('ready')),n+'wrap fixes it and the big button lights up');
  for(const[t,by,y,fix]of[['fever','thermo',150,'ice'],['cold','thermo',150,'scarf'],['throat','light',150,'pop'],['frog','light',150,null],['hungry','steth',330,'apple']]){
    await p.evaluate(t=>__t.force([t]),t);
    const wrong=by==='light'?'thermo':'light';await p.click(`[data-tool=${wrong}]`);await tap(200,150);ok(!(await ills())[0][1],n+t+': the wrong tool finds nothing');
    await p.click(`[data-tool=${by}]`);await tap(200,y);ok((await ills())[0][1],n+t+': '+by+' finds it');ok(await shown(),n+'helping tools fit');await p.waitForTimeout(950);await p.screenshot({path:`${out}/${w}-${t}.png`});
    if(fix){await p.click(`[data-tool=${fix==='ice'?'pop':'ice'}]`);await tap(200,310);ok(!(await ills())[0][2],n+t+': the wrong help does not fix it');await p.waitForTimeout(900);await p.click(`[data-tool=${fix}]`);await tap(200,310)}else await tap(200,207);
    ok((await ills())[0][2],n+t+': fixed');await p.waitForTimeout(500);await p.screenshot({path:`${out}/${w}-${t}2.png`})}
  await p.evaluate(()=>__t.force(['hungry']));await p.click('[data-tool=steth]');await tap(200,330);await p.click('[data-tool=ice]');for(let i=0;i<3;i++)await tap(200,310);ok((await ills())[0][2],n+'the third tap always works');
  }
  if(part==='party'){
  // a patient nobody has solved
  await p.click('#go');await p.waitForTimeout(1300);await p.evaluate(()=>__t.force(['bone','throat','fever']));await p.click('[data-band=dots]');const c0=await p.evaluate(()=>__t.count);
  await p.mouse.move(...await at(200,120));await p.mouse.down();await p.mouse.move(...await at(200,360),{steps:5});await p.waitForTimeout(150);await p.screenshot({path:`${out}/${w}-trail.png`});const c1=await p.evaluate(()=>__t.count)-c0;ok(c1>=6&&c1<=9,n+'a slide leaves a trail: '+c1);await p.mouse.up();
  await p.waitForTimeout(300);await p.evaluate(()=>{const P=document.getElementById('pt');P.classList.remove('giggle','jump','brr','squash');P.classList.add('spin')});await p.waitForTimeout(200);
  const q=await at(200,330);await p.mouse.click(...q);const off=await p.evaluate(q=>{const a=[...document.querySelectorAll('.stuck')].pop();return[a.isConnected,a.closest('.part')?.id,a.transform.baseVal.numberOfItems]},q);ok(off[0],n+'bandaid sticks while spinning, on '+off[1]);
  for(let i=0;i<12&&!await p.evaluate(()=>document.getElementById('pt').classList.contains('dance'));i++){await p.waitForTimeout(60);await tap(200,300)}
  ok(await p.evaluate(()=>__t.count)===10,n+'ten bandaids start the dance');await p.waitForTimeout(500);await p.screenshot({path:`${out}/${w}-party.png`});await p.waitForTimeout(2500);
  ok(await p.evaluate(()=>__t.state==='play'&&!document.getElementById('pt').classList.contains('dance')&&__t.ills.every(i=>!i.done)),n+'after the dance play goes on and the clues are still there');
  await p.click('#go');await p.waitForSelector('#pick[open]');await p.waitForTimeout(900);await p.click('#three button');await p.waitForTimeout(2900);
  ok(await p.evaluate(()=>__t.state==='idle'&&JSON.parse(localStorage['owies.v1']).n===6),n+'after a party the big button finishes the visit');
  }
  if(part==='toddler'){
  // taps and slides anywhere for a few patients
  for(let k=0;k<3;k++){await p.click('#go').catch(()=>{});await p.waitForTimeout(950);
    for(let i=0;i<45;i++){if(i%6===0){const bs=await p.$$('#tray button:not(#make)');await bs[Math.random()*bs.length|0]?.click({force:true,timeout:500}).catch(()=>{})}const r=()=>at(20+Math.random()*360,40+Math.random()*460);await p.mouse.move(...await r());await p.mouse.down();if(i%4===0)await p.mouse.move(...await r(),{steps:3});await p.mouse.up();
      if(await p.evaluate(()=>{const d=document.getElementById('pick');if(d.open){d.close();return true}}))await p.waitForTimeout(2700)}}
  ok(!(await p.evaluate(()=>document.body.innerHTML)).match(/undefined|NaN/),n+'no broken text after random play');
  }
  ok(!errs.length,n+part+': no errors '+errs);await c.close();
}));
// iPhones: no full screen for pages, so no button
const p=await b.newPage();await p.route('**/fonts.g*/**',r=>r.abort());await p.addInitScript(()=>{for(const k of['fullscreenEnabled','webkitFullscreenEnabled'])Object.defineProperty(Document.prototype,k,{get:()=>false,configurable:true})});await p.goto(url);ok(!await p.isVisible('#full'),'no button where full screen is not offered');
await b.close();console.log(bad?bad+' failed':'all good');process.exit(bad?1:0)})();
