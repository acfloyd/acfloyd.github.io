// Plays Zebra Zoo in a simulated browser: node kids/zebra/dev/screens.js [folder for pictures] [one width, to run sizes side by side]
const {chromium}=require('playwright'),path=require('path'),out=process.argv[2]||'/tmp/zebra';require('fs').mkdirSync(out,{recursive:true});
const url='file://'+path.resolve(__dirname,'../index.html');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
(async()=>{const b=await chromium.launch();
for(const[w,h]of[[390,760],[320,560],[844,390],[1024,768]].filter(a=>!process.argv[3]||a[0]==process.argv[3])){
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true}),p=await c.newPage(),errs=[];p.setDefaultTimeout(4000);p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/fonts.g*/**',r=>r.abort());await p.goto(url);await p.waitForTimeout(1100);
  const st=async()=>{await p.waitForTimeout(450);return p.evaluate(()=>JSON.parse(localStorage['zebrazoo.v1']||'null'))},box=await p.locator('#c').boundingBox(),n=`${w}x${h} `;
  ok(await p.evaluate(()=>document.documentElement.scrollWidth)===w,n+'no sideways scrolling');
  ok(await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===b})),n+'every button is on screen and not covered');
  await p.screenshot({path:`${out}/${w}-1.png`});
  const s=Math.min((w-16)/420,box.height*(w>box.height?.66:.56)/350),X=u=>box.x+w/2+(u-212)*s,Y=v=>box.y+box.height*.95+(v-340)*s;
  for(const[i,u]of[70,115,160,205].entries()){await p.click(`#pots button:nth-child(${i*2+1})`);await p.mouse.click(X(u),Y(190))}
  ok((await st()).drafts.daddy.length===4,n+'four taps make four stripes');
  await p.mouse.click(X(115),Y(190));ok((await st()).drafts.daddy.length===4,n+'tapping a stripe plays it and adds nothing');
  await p.click('#pots button:last-child');await p.mouse.move(X(245),Y(170));await p.mouse.down();await p.mouse.move(X(300),Y(90),{steps:8});await p.mouse.move(X(340),Y(100),{steps:5});await p.mouse.up();
  for(const v of[270,295]){await p.click('#pots button:nth-child(8)');await p.mouse.click(X(88),Y(v));await p.mouse.click(X(246),Y(v))}
  ok((await st()).drafts.daddy.length===9,n+'a swipe and leg taps paint');
  await p.click('#undo');ok((await st()).drafts.daddy.length===8,n+'undo');
  await p.click('#fam button:nth-child(3)');await p.waitForTimeout(300);await p.click('#fam button:nth-child(1)');ok((await st()).drafts.daddy.length===8,n+'switching zebras keeps the painting');await p.waitForTimeout(1000);
  await p.click('#play');await p.waitForTimeout(500);await p.screenshot({path:`${out}/${w}-2.png`});
  await p.click('#go');await p.waitForTimeout(700);await p.screenshot({path:`${out}/${w}-3.png`});
  for(let i=0;i<2;i++){await p.waitForTimeout(500);await p.click('#go');await p.waitForTimeout(1300);await p.click('#go');await p.waitForTimeout(600)}
  let q=await st();ok(q.herd.map(z=>z.k).join()==='daddy,mommy,baby',n+'Go on a blank zebra stripes it, then it joins: '+q.herd.map(z=>z.k));
  await p.waitForTimeout(3300);await p.screenshot({path:`${out}/${w}-4.png`});
  await p.reload();await p.waitForTimeout(1100);ok((await st()).herd.length===3,n+'herd is still there after a reload');
  const sx=w>box.height?.76:.8;await p.mouse.click(box.x+w*sx,box.y+Math.max(108,box.height*.17));ok((await st()).night,n+'tapping the sun makes night');await p.waitForTimeout(500);await p.screenshot({path:`${out}/${w}-5.png`});
  await p.click('#fam button:nth-child(2)');await p.waitForTimeout(1000);
  if(w===390){
    for(let i=0;i<150;i++)await p.mouse.click(Math.random()*w,box.y+90+Math.random()*(box.height-100));
    await p.evaluate(()=>{const c=document.getElementById('c'),r=c.getBoundingClientRect(),f=(t,i,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:i,clientX:x,clientY:y,bubbles:true}));const n=document.getElementById('undo');for(let i=0;i<300;i++)n.click();
      for(const i of[7,8])f('pointerdown',i,r.x+110+i*10,r.y+r.height*.72);for(let k=1;k<9;k++)for(const i of[7,8])f('pointermove',i,r.x+110+i*10+(i-7.5)*k*4,r.y+r.height*.72+k*5);for(const i of[7,8])f('pointerup',i,0,0)});
    ok((await st()).drafts.mommy.length===2,n+'two fingers paint two stripes at once');
    for(let i=0;i<14;i++){await p.click('#go');await p.waitForTimeout(1150);await p.click('#go');await p.waitForTimeout(900)}
    ok((await st()).herd.length===12,n+'herd stops at 12');await p.screenshot({path:`${out}/${w}-6.png`});
    ok(await p.evaluate(()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>++n<40?requestAnimationFrame(f):r((performance.now()-t)/40);f()})).then(m=>(console.log('     frame ms, full herd',m.toFixed(1)),m<60)),n+'keeps moving with a full herd');
    await p.click('#home');await p.click('#no');ok((await st()).herd.length===12,n+'No keeps the herd');await p.click('#home');await p.click('#yes');ok((await st()).herd.length===0,n+'Yes clears it');
    // saves; pagehide would write over a planted save, so plant it before the page starts
    for(const[raw,name,test]of[['{oops','damaged save is copied and the game starts',l=>l['zebrazoo.v1.broken']==='{oops'],['{"v":9,"x":1}','newer save is left alone',l=>l['zebrazoo.v1']==='{"v":9,"x":1}'],['{"v":1,"herd":[{"k":"baby","ops":[{"c":99},null]}]}','bad stripes are skipped',l=>JSON.parse(l['zebrazoo.v1']).herd.length===1]]){
      const c2=await b.newContext({viewport:{width:w,height:h}}),p2=await c2.newPage();p2.on('pageerror',e=>errs.push(name+': '+e.message));await p2.route('**/fonts.g*/**',r=>r.abort());
      await p2.addInitScript(r=>{localStorage.setItem('zebrazoo.v1',r)},raw);await p2.goto(url);await p2.waitForTimeout(1100);await p2.click('#go');await p2.waitForTimeout(1200);ok(test(await p2.evaluate(()=>({...localStorage}))),name);await c2.close()}
  }
  if(w===390){ // painting only redraws the area that changed; it must look the same as drawing it all again (body only: a missed tap plants a flower between the legs)
    const c3=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1.75,reducedMotion:'reduce'}),p3=await c3.newPage();p3.on('pageerror',e=>errs.push(e.message));await p3.route('**/fonts.g*/**',r=>r.abort());await p3.goto(url);await p3.waitForTimeout(1100);
    for(let i=0;i<16;i++){await p3.click(`#pots button:nth-child(${i%9+1})`);const x=X(80+i*12),y=Y(150+(i*37)%150);if(i%2)await p3.mouse.click(x,y);else{await p3.mouse.move(x,y);await p3.mouse.down();await p3.mouse.move(x+40,y+30,{steps:6});await p3.mouse.up()}}
    const look=async()=>{await p3.waitForTimeout(2300);return p3.evaluate(([x,y,w,h])=>[...document.getElementById('c').getContext('2d').getImageData(x*1.75,y*1.75,w*1.75,h*1.75).data],[X(85)-box.x,Y(165)-box.y,160*s,75*s])};
    const one=await look();await p3.reload();await p3.waitForTimeout(900);const two=await look();let worst=0;for(let i=0;i<one.length;i++)worst=Math.max(worst,Math.abs(one[i]-two[i]));ok(one.length>5e4&&worst<=12,n+'painted zebra looks the same after a reload, biggest difference '+worst);await c3.close();
  }
  // find my mama, from the zebras already saved
  await p.click('#find');await p.waitForTimeout(1100);
  const F=()=>p.evaluate(()=>JSON.parse(document.getElementById('c').dataset.find||'null')),hit=async i=>{const f=await F(),b=await p.locator('#c').boundingBox();await p.mouse.click(b.x+f.at[i][0],b.y+f.at[i][1])};
  ok(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth&&[...document.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})),n+'find: everything fits');
  await p.screenshot({path:`${out}/${w}-f1.png`});let f=await F();await hit(f.at.findIndex((_,i)=>i!==f.ok));await p.waitForTimeout(300);await p.screenshot({path:`${out}/${w}-f2.png`});ok((await st()).find.n===0,n+'find: a wrong mama costs nothing');
  await hit(f.ok);await p.waitForTimeout(1300);ok((await st()).find.n===1,n+'find: the right mama counts');await p.screenshot({path:`${out}/${w}-f3.png`});await p.waitForTimeout(3700);
  await hit((await F()).ok);await p.waitForTimeout(1300);await p.click('#paint');await p.waitForTimeout(200);ok((await st()).find.n===2&&await p.isVisible('#go')&&!await p.isVisible('#seek'),n+'find: back to painting keeps the count');
  await p.click('#find');await p.waitForTimeout(1100);await p.screenshot({path:`${out}/${w}-f4.png`});
  if(w===320){for(let i=0;i<3;i++){await hit((await F()).ok);await p.waitForTimeout(i<2?4900:6300)}ok((await st()).find.lvl===1&&(await st()).find.n===0,n+'find: five babies found moves on');await p.screenshot({path:`${out}/${w}-f5.png`})}
  if(w===1024){const got=[];for(let l=1;l<8;l++){await p.click('#paint');const c2=await b.newContext({viewport:{width:390,height:760}}),p2=await c2.newPage();p2.on('pageerror',e=>errs.push(e.message));await p2.route('**/fonts.g*/**',r=>r.abort());await p2.addInitScript(l=>localStorage.setItem('zebrazoo.v1',JSON.stringify({v:1,find:{lvl:l,n:0}})),l);await p2.goto(url);await p2.click('#find');await p2.waitForTimeout(1200);await p2.screenshot({path:`${out}/level-${l}.png`});got.push(await p2.evaluate(()=>JSON.parse(document.getElementById('c').dataset.find).at.length));await c2.close();await p.click('#find')}ok(got.join()==='3,4,4,4,4,4,4',n+'find: every level opens '+got)}
  await p.click('#paint');
  ok(!errs.length,n+'no errors '+errs.slice(0,3));await c.close();
}
await b.close();console.log(bad?bad+' failed':'all good');process.exit(bad?1:0)})();
