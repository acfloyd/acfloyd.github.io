// Rule checks. node checks.js [git ref to compare saves with]  Every line should say ok.
const load=require('./load'),E=load(),O=process.argv[2]?load(process.argv[2]):E;let failed=0;
const ok=(name,good,info='')=>{if(!good)failed++;console.log(good?'ok  ':'FAIL',name,info)},P=E.PARTS;
const adults=S=>S.whales.filter(w=>w.g>=1),free=S=>adults(S).filter(w=>!E.paired(S,w.id));

{let bad=0;for(let n=1;n<=3000;n++){const S=E.fresh(n*7),b=E.found(S);E.pair(S,0,1,2);E.away(S,60);if(S.stats.born<1||E.found(S)<=b)bad++}ok('the very first calf always has a new marking',!bad,bad)}

{let worst=0;for(let n=1;n<=40;n++){const S=E.fresh(n);S.up={clean:n%6};S.stats.born=5;S.miss=n%9;const[a,b]=S.whales;P.forEach((p,i)=>{a[p]=(n+i)%5;b[p]=(n*3+i)%6});for(const w of[a,b])for(const p of P)S.book[p+w[p]]=1;S.stats.paired=1;
  const c=E.newChance(S,a,b),keep=JSON.stringify(S);let h=0;for(let i=0;i<4000;i++){const q=JSON.parse(keep);q.r=n*100003+i*7919;E.pair(q,0,a.id,b.id);q.coves[0].left=0;const f=E.found(q);E.tick(q,.001);if(E.found(q)>f)h++}worst=Math.max(worst,Math.abs(h/4000-c))}ok('the chance shown matches real calves',worst<.035,worst.toFixed(3))}

{let odd=0,skip=0;for(let n=1;n<=300;n++){const S=E.fresh(n);S.up.room=5;E.pair(S,0,1,2);for(let i=0;i<14;i++){const c=S.coves[0],a=E.get(S,c.a),b=E.get(S,c.b),k=S.whales.length;c.left=0;E.tick(S,.001);const w=S.whales[k];if(!w)continue;let nw=0;for(const p of P)if(w[p]!==a[p]&&w[p]!==b[p]){nw++;if(w[p]!==Math.max(a[p],b[p])+1)skip++}if(nw>1)odd++}}ok('at most one part is new, and only one step rarer',!odd&&!skip)}

// random play for a while: limits hold, nothing breaks, the bay can never get stuck
{let over=0,few=0,stuck=0,lost=0,nan=0,unfit=0;for(let n=1;n<=300;n++){const S=E.fresh(n);let r=n;const R=()=>(r=(r*16807)%2147483647)/2147483647,any=a=>a[R()*a.length|0];
  for(let t=0;t<400;t++){E.away(S,R()*90);const f=free(S);if(R()<.5&&f.length>1)E.pair(S,R()*S.coves.length|0,any(f).id,any(f).id);if(R()<.15)E.part(S,R()*S.coves.length|0);if(R()<.5)E.release(S,any(S.whales).id);if(R()<.1)E.releaseMany(S,S.whales.map(w=>w.id));if(R()<.3)E.buy(S,any(Object.keys(E.UP)));if(R()<.1)E.invite(S);
   const i=R()*3|0,o=S.orders[i];if(o){if(P.every(p=>o[p]===null))unfit++;const w=S.whales.find(w=>E.fits(o,w));if(w)E.fill(S,i,w.id);else if(R()<.05)E.pass(S,i)}
   if(S.whales.length>E.cap(S))over++;if(S.whales.length<2)few++;if(!Number.isFinite(S.pts)||S.pts<0)nan++;for(const c of S.coves)if(c&&(!E.get(S,c.a)||!E.get(S,c.b)))lost++}
  for(let i=0;i<S.coves.length;i++)E.part(S,i);E.away(S,7200);const b=S.stats.born;while(S.whales.length>=E.cap(S)){const w=S.whales.find(w=>E.canGo(S,w));if(!w)break;E.release(S,w.id)}const a=adults(S);E.pair(S,0,a[0].id,a[1].id);E.away(S,3600);if(S.stats.born<=b)stuck++}
  ok('the bay never holds too many or fewer than two',!over&&!few,over+' '+few);ok('no pair loses a whale',!lost);ok('points stay sensible and requests always ask for something',!nan&&!unfit);ok('there is always a way to get another calf',!stuck,stuck)}

{let bad=0;for(let n=1;n<=500;n++){const S=E.fresh(n);S.up.room=5;S.whales=Array.from({length:18},(_,i)=>({id:i+1,f:(i*n)%6,s:(i*7+n)%5,e:(i*3+n)%4,g:1,keep:i%7===0,name:'x'}));S.id=50;const T=()=>P.map(p=>new Set(S.whales.map(w=>w[p]).filter(Boolean)).size).join(),t0=T(),ids=S.whales.map(w=>w.id),q=E.quote(S,ids),r=E.releaseMany(S,ids);if(T()!==t0||q.pts!==r.pts||q.n!==r.n||S.whales.filter(w=>w.keep).length!==3)bad++}ok('releasing several keeps one of each marking and every Keep whale, at the quoted price',!bad,bad)}

{let worst=0,none=0;for(let n=1;n<=30;n++){const S=E.fresh(n);S.stats.born=5;S.up={clean:n%6};S.whales=Array.from({length:6},(_,i)=>({id:i+1,f:(i*n)%4,s:(i+n)%5,e:(i*3+n)%3,g:1,name:'x'}));for(const w of S.whales)for(const p of P)S.book[p+w[p]]=1;const o={f:n%3?S.whales[1].f:null,s:S.whales[2].s,e:n%2?null:S.whales[3].e},m=E.aim(S,o);if(!m){none++;continue}
  const a=E.get(S,m.a),b=E.get(S,m.b),keep=JSON.stringify(S);let h=0;for(let i=0;i<4000;i++){const q=JSON.parse(keep);q.r=n*7001+i*7919;E.pair(q,0,a.id,b.id);q.coves[0].left=0;E.tick(q,.001);const w=q.whales.at(-1);if(P.every(p=>o[p]===null||o[p]===w[p]))h++}worst=Math.max(worst,Math.abs(h/4000-m.p))}ok('the chance shown for a request matches real calves',worst<.035&&none<15,worst.toFixed(3)+' '+none)}

{const S=E.fresh(5);S.up.room=5;E.pair(S,0,1,2);S.coves[0].left=0;E.tick(S,.001);const w=S.whales[2];ok('calves remember their parents and can’t be released young',JSON.stringify(w.p)===JSON.stringify([...P.map(p=>S.whales[0][p]),...P.map(p=>S.whales[1][p])])&&!E.release(S,w.id));E.mark(S,w.id,'go');E.mark(S,w.id,'keep');ok('Keep and Release later never go together',w.keep&&!w.out)}

// a marking lost from the bay can come back with a visitor
{let slow=0;for(let n=1;n<=300;n++){const S=E.fresh(n);for(const p of P)for(let i=0;i<5;i++)S.book[p+i]=1;S.whales.forEach(w=>{w.f=0;w.s=3;w.e=0});let seen=0;const lostOnes=new Set;for(let t=0;t<60;t++){S.wild=null;S.wT=0;E.tick(S,.1);for(const p of P)if(S.wild[p])lostOnes.add(p+S.wild[p])}for(let i=1;i<5;i++)if(!lostOnes.has('f'+i))seen++;if(seen)slow++}ok('visitors bring back every lost marking',!slow,slow)}

{let bad=0;for(let n=1;n<=200;n++){const S=O.fresh(n);O.pair(S,0,1,2);O.away(S,n*37%3000);const F=E.fix(JSON.parse(JSON.stringify(S)));if(JSON.stringify(F.book)!==JSON.stringify(S.book)||F.pts!==S.pts||F.whales.length!==S.whales.length)bad++;try{E.away(F,86400);if(F.whales.length>E.cap(F))bad++}catch(e){bad++}}ok('saves load and play on through a day away',!bad,bad)}
process.exitCode=failed?1:0;
