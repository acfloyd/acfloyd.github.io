/* Watches the turtles swim for 15 pretend minutes: node swim.js [folder of another game with the same turtles, such as ../../slowlane]
   Needs Playwright. Uses an empty browser, so real saves are never touched. */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const page=path.resolve(process.argv[2]||path.join(__dirname,'..'),'index.html');let failed=0;
const ok=(n,g,i='')=>{if(!g)failed++;console.log(g?'ok  ':'FAIL',n,i)};
(async()=>{const srv=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync(page))}).listen(0,'127.0.0.1');
const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{}),p=await b.newPage({viewport:{width:390,height:740}}),errors=[];p.on('pageerror',e=>errors.push(String(e)));
// go(n) draws n frames of 40 ms at once
await p.addInitScript(()=>{let cb=null,T=0;window.requestAnimationFrame=f=>{cb=f;return 1};window.go=n=>{for(let i=0;i<n;i++){T+=40;const f=cb;cb=null;f&&f(T)}}});
await p.goto(`http://127.0.0.1:${srv.address().port}/`);await p.waitForTimeout(400);
await p.evaluate(()=>{const S=__sw.S;document.querySelector('#sheet [data-a=close]')?.click();S.up={...S.up,pond:3,warm:3};S.turtles.length=0;__sw.pos.clear();for(let i=0;i<14;i++)S.turtles.push({id:S.id++,s:i%8,k:(i*3)%8,g:i<9?1:.02,b:0,name:'T',keep:false,w:0,full:99});__sw.draw(true);go(5)});
const o=await p.evaluate(()=>{const o={soon:[...__sw.pos.values()].filter(p=>p.sun===2).length,kids:0,stack:0,any:0,high:0,rests:0,spots:{},air:0,bad:0,out:0},sun={},up={},c=document.querySelector('#pond');for(let i=0;i<25*900;i++){go(1);let an=0;for(const t of __sw.S.turtles)if(t.g<1)t.g=.02;for(const[id,p]of __sw.pos){
  if(![p.x,p.y,p.a,p.ph,p.hd,p.rc,p.am,p.sp,p.in].every(Number.isFinite))o.bad++;if(p.x<0||p.y<0||p.x>c.clientWidth||p.y>c.clientHeight)o.out++;
  if(p.sun===2&&sun[id]!==2){o.rests++;o.spots[Math.round(p.tx)+','+Math.round(p.ty)]=1}if(p.sun===2&&p.on&&sun[id]!==2){p.t.g<1?o.kids++:o.stack++;o.high=Math.max(o.high,p.lev)}if(p.sun===2)an=1;sun[id]=p.sun;if(p.up>.5&&!up[id])o.air++;up[id]=p.up>.5}o.any+=an/(25*900)}return o});
ok('places and movements are always real numbers',!o.bad);ok('nobody leaves the pond',!o.out);ok('turtles come up for air',o.air>40,o.air);ok('turtles sunbathe, in more than one place',o.rests>4&&Object.keys(o.spots).length>1,o.rests+' times');
ok('some are in the sun when the pond opens',o.soon>0,o.soon);ok('somebody is in the sun most of the time',o.any>.6,Math.round(o.any*100)+'%');ok('young ones climb on top',o.kids>5,o.kids+' times');ok('grown ones pile up too',o.stack>1&&o.high<4,o.stack+' times, '+o.high+' high at most');
const fed=await p.evaluate(()=>{const S=__sw.S,f=S.stats.fed||0,t=S.turtles[3],p=__sw.pos.get(t.id);t.g=.05;t.full=0;p.sun=2;p.sunT=99;__sw.pel.push({x:150,y:300,t:0,to:t.id,tab:'pond'});go(500);return(S.stats.fed||0)>f});ok('a hungry turtle gets up to eat',fed);
// nesting: one of the pair digs, and both are back in the water when it ends
const dig=await p.evaluate(()=>{const S=__sw.S,f=S.turtles.filter(t=>t.g>=1&&!__sw.pos.get(t.id).sun).slice(0,2),o={};S.nests[0]={a:f[0].id,b:f[1].id,as:0,ak:0,bs:0,bk:0,p:[0,0,0,0],s:0,k:0,n:1,T:9e5,left:9e5,w:9,ready:null};const sand=()=>__sw.mounds.some(m=>m.open>.5);
 for(let i=0;i<40&&!o.hole;i++){go(25);if(sand())o.hole=i}S.nests[0]=null;go(5);o.back=f.every(t=>{const p=__sw.pos.get(t.id);return p&&!p.hid});go(25*40);o.water=!__sw.mounds.length;return o});ok('a nesting turtle digs in the sand',dig.hole>0,dig.hole+' seconds');ok('and both come back when it ends',dig.back&&dig.water);
const left=await p.evaluate(()=>{const S=__sw.S,n=S.turtles.length;S.turtles.splice(2,2);go(100);return __sw.pos.size===n-2});ok('turtles that leave are forgotten after they swim off',left);
ok('no page errors',!errors.length,errors.join('\n'));await b.close();srv.close();process.exit(failed?1:0)})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
