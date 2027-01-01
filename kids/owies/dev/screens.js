// Plays Owie Office in a simulated browser: node kids/owies/dev/screens.js [folder for pictures]
const {chromium}=require('playwright'),path=require('path'),out=process.argv[2]||'/tmp/owies';require('fs').mkdirSync(out,{recursive:true});
const url='file://'+path.resolve(__dirname,'../index.html');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const SAVE={st:{star:2,fish:1},mine:null,sound:false,n:3};
(async()=>{const b=await chromium.launch();
// all sizes play side by side
await Promise.all([[390,760],[320,560],[844,390],[1024,768]].map(async([w,h])=>{
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true}),p=await c.newPage(),errs=[],n=`${w}x${h} `;p.setDefaultTimeout(4000);p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/fonts.g*/**',r=>r.abort());await p.addInitScript(s=>{localStorage['owies.v1']??=s},JSON.stringify(SAVE));await p.goto(url);
  const full=()=>p.evaluate(()=>!!document.fullscreenElement),label=()=>p.getAttribute('#full','aria-label');
  const shown=()=>p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===b}));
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
  const s=await p.evaluate(()=>JSON.parse(localStorage['owies.v1']));ok(s.st.star===2&&s.st.fish===1&&s.n===4&&Object.keys(s.st).length===3,n+'old stickers kept, one added');
  ok(!errs.length,n+'no errors '+errs);await c.close();
}));
// iPhones: no full screen for pages, so no button
const p=await b.newPage();await p.route('**/fonts.g*/**',r=>r.abort());await p.addInitScript(()=>{for(const k of['fullscreenEnabled','webkitFullscreenEnabled'])Object.defineProperty(Document.prototype,k,{get:()=>false,configurable:true})});await p.goto(url);ok(!await p.isVisible('#full'),'no button where full screen is not offered');
await b.close();console.log(bad?bad+' failed':'all good');process.exit(bad?1:0)})();
