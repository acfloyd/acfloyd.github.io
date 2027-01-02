// Plays Noisy Train in a simulated browser: node kids/train/dev/screens.js [folder for pictures] [one width, to run sizes side by side]
const {chromium}=require('playwright'),path=require('path'),out=process.argv[2]||'/tmp/train';require('fs').mkdirSync(out,{recursive:true});
const url='file://'+path.resolve(__dirname,'../index.html'),KEY='noisytrain.v1';let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
(async()=>{const b=await chromium.launch();
for(const[w,h]of[[390,760],[320,560],[844,390],[1024,768]].filter(a=>!process.argv[3]||a[0]==process.argv[3])){
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true}),p=await c.newPage(),errs=[],n=`${w}x${h} `;p.setDefaultTimeout(4000);p.on('pageerror',e=>errs.push(e.message));
  // count the noises that really start
  await p.addInitScript(()=>{window.played=0;const s=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){window.played++;return s.apply(this,a)}});
  await p.goto(url);await p.waitForTimeout(600);
  const st=()=>p.evaluate(k=>JSON.parse(localStorage[k]||'null'),KEY),on=async()=>(await st())?.train.filter(Boolean).length||0,nap=t=>p.waitForTimeout(t),riding=()=>p.evaluate(()=>document.documentElement.classList.contains('ride'));
  const fits=()=>p.evaluate(()=>document.documentElement.scrollWidth===innerWidth&&[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.closest('#guess:not([hidden])~*')).every(b=>{const r=b.getBoundingClientRect(),g=!document.getElementById('guess').hidden;if(g&&(b.id==='sun'||b.closest('#train')))return true;return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===b}));
  ok(await fits(),n+'every button is on screen and not covered');await p.screenshot({path:`${out}/${w}-1.png`});
  if(w===390)for(const k of await p.evaluate(()=>[...document.querySelectorAll('.pad')].map(x=>x.dataset.f))){const q=await b.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(url);await q.click(`[data-f=${k}]`);if(!await q.evaluate(k=>document.querySelector(`[data-f=${k}]`).classList.contains('loud'),k))ok(false,k+' makes no noise');await q.close()}
  await p.tap('[data-f=duck]');await p.click('#sizes button:nth-child(3)');await p.tap('[data-f=cow]');await p.click('#sizes button:nth-child(1)');await p.tap('[data-f=robot]');await nap(600);
  let s=await st();ok(JSON.stringify(s.train)==='[{"f":"duck","s":1},{"f":"cow","s":2},{"f":"robot","s":0},null,null]',n+'friends hop on in order, in the size picked');
  await p.click('.car:nth-child(3)');await nap(500);ok(await on()===2&&!(await st()).train[1],n+'tapping a friend on the train sends it home');
  await p.reload();await nap(500);ok(await on()===2,n+'the train is still there after a reload');
  await p.click('#sizes button:nth-child(2)');for(const k of['frog','skunk','ghost'])await p.tap(`[data-f=${k}]`);ok(await on()===5,n+'the gap gets filled');
  await nap(2600);ok(await riding(),n+'a full train leaves by itself');await p.screenshot({path:`${out}/${w}-2.png`});
  const before=await p.evaluate(()=>played);await p.tap('[data-f=car]');ok(await p.evaluate(()=>played)>before&&await on()===5&&!(await st()).train.some(x=>x.f==='car'),n+'taps during the ride play along');
  await nap(6800);ok(!await riding(),n+'the ride ends');await p.screenshot({path:`${out}/${w}-3.png`});
  await p.click('#go');await nap(300);ok(await riding(),n+'Go plays it again');await nap(8300);
  await p.tap('[data-f=dog]');await nap(500);ok(await on()===1,n+'the next tap starts a new train');
  await p.click('#sun');ok((await st()).night,n+'tapping the sun makes night');await p.mouse.click(w>h?w*.2:w*.45,h*.2);await p.click('#engine');await p.screenshot({path:`${out}/${w}-4.png`});
  // who's that?
  await p.click('#quiz');await nap(300);const Q=()=>p.evaluate(()=>JSON.parse(document.getElementById('guess').dataset.q)),hit=i=>p.tap(`#picks button:nth-child(${i+1})`,{force:true});
  ok(await fits(),n+'guess: everything fits');let q=await Q();await hit(1-q.ok);await nap(200);ok((await st()).n===0,n+'guess: a wrong one costs nothing');await hit(1-q.ok);ok(await p.evaluate(i=>document.querySelectorAll('#picks button')[i].classList.contains('psst'),q.ok),n+'guess: two misses and the right one bounces');
  await hit(q.ok);await nap(500);await p.screenshot({path:`${out}/${w}-5.png`});ok((await st()).n===1,n+'guess: the right one counts');await p.click('#back');ok(await on()===1&&await p.isVisible('#go'),n+'guess: back to the train, still loaded');
  if(w===390){await p.click('#quiz');for(let i=0;i<4;i++){await nap(i?3300:200);await hit((await Q()).ok)}await nap(5500);ok(await riding()&&(await st()).lvl===1,n+'guess: five found ride the train');await p.click('#sun');await p.screenshot({path:`${out}/${w}-6.png`});ok((await st()).train.filter(Boolean).length===1,n+'guess: saving during that ride keeps the kid’s own train');await nap(9500);ok(await p.isVisible('#guess')&&(await Q()).n===4&&(await st()).star===0&&await on()===1,n+'guess: another set, and the kid’s own train is back');await p.click('#stars button:nth-child(3)');await nap(200);ok((await st()).star===2&&(await p.locator('#steps i').count())===2,n+'guess: three stars is hard');await p.click('#stars button:nth-child(1)');await nap(200);ok((await st()).star===0&&(await Q()).n===2,n+'guess: one star makes it easy again')}
  ok(!errs.length,n+'no errors '+errs.slice(0,3));await c.close();
  if(w===390||w===844){const got=[];for(let l=0;l<6;l++){const c2=await b.newContext({viewport:{width:w,height:h}}),p2=await c2.newPage();p2.on('pageerror',e=>errs.push(e.message));await p2.addInitScript(([k,l])=>localStorage.setItem(k,JSON.stringify({v:1,star:l>>1,lvl:l%2,n:0})),[KEY,l]);await p2.goto(url);await p2.click('#quiz');await p2.waitForTimeout(200);await p2.screenshot({path:`${out}/${w}-level-${l}.png`});
      let steps=await p2.evaluate(()=>document.querySelectorAll('#steps i').length)||1;for(let i=0;i<steps;i++){const a=await p2.evaluate(()=>JSON.parse(document.getElementById('guess').dataset.q).ok);await p2.click(`#picks button:nth-child(${a+1})`)}
      got.push(await p2.evaluate(k=>document.querySelectorAll('#picks button').length+(JSON.parse(localStorage[k]).n===1?'':'!'),KEY));await c2.close()}ok(got.join()==='2,4,3,6,4,6',n+'guess: every level can be won '+got)}
}
// hammering, old and broken saves, and the sound button
if(!process.argv[3]||process.argv[3]==390){
{const p=await b.newPage({viewport:{width:390,height:760}}),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(url);for(let i=0;i<250;i++)await p.mouse.click(Math.random()*390,70+Math.random()*680);await p.waitForTimeout(500);await p.reload();await p.waitForTimeout(300);ok(!errs.length,'250 random taps, no errors '+errs.slice(0,3));await p.close()}
for(const[raw,name,test]of[['{"v":1,"lvl":9,"n":0,"train":[]}','a save that had climbed to the hard sets starts easy again',l=>JSON.parse(l[KEY]).star===0&&JSON.parse(l[KEY]).lvl===0],['{oops','a damaged save is copied and the game starts',l=>l[KEY+'.broken']==='{oops'],['{"v":9,"x":1}','a newer save is left alone',l=>l[KEY]==='{"v":9,"x":1}'],['{"v":1,"train":[{"f":"toString","s":1},{"f":"cow","s":7},{"f":"cow","s":1}],"n":3,"found":[1]}','bad friends are skipped',l=>JSON.parse(l[KEY]).train.filter(Boolean).map(x=>x.f).join()==='duck,cow']]){
  const c=await b.newContext(),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(([k,r])=>localStorage.setItem(k,r),[KEY,raw]);await p.goto(url);await p.click('[data-f=duck]');await p.waitForTimeout(600);ok(test(await p.evaluate(()=>({...localStorage})))&&!errs.length,name+' '+errs);await p.click('#sound');ok(await p.getAttribute('#sound','aria-pressed')==='false','sound off');await c.close()}
}
await b.close();console.log(bad?bad+' failed':'all good');process.exit(bad?1:0)})();
