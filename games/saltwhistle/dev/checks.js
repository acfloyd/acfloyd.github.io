// Rule checks. node checks.js [git ref to compare saves with]  Every line should say ok.
const load=require('./load'),E=load(),O=process.argv[2]?load(process.argv[2]):E;let failed=0;
const ok=(name,good,info='')=>{if(!good)failed++;console.log(good?'ok  ':'FAIL',name,info)},P=E.PARTS,copy=x=>JSON.parse(JSON.stringify(x));
const singles=S=>S.whales.filter(w=>w.g>=1&&!E.paired(S,w.id)),matches=S=>{const f=singles(S),o=[];f.forEach((a,i)=>f.slice(i+1).forEach(b=>E.canPair(S,a,b)&&o.push([a.id,b.id])));return o};

{let bad=0;for(let n=1;n<=3000;n++){const S=E.fresh(n*7),b=E.found(S);E.pair(S,1,2);E.away(S,240);if(S.stats.born<1||E.found(S)<=b)bad++}ok('the very first calf always has a new marking',!bad,bad)}

{let worst=0;for(let n=1;n<=40;n++){const S=E.fresh(n);S.up={clean:n%6};S.stats.born=5;S.miss=n%9;const[a,b]=S.whales;P.forEach((p,i)=>{a[p]=(n+i)%5;b[p]=(n*3+i)%6});for(const w of[a,b])for(const p of P)S.book[p+w[p]]=1;
  const c=E.newChance(S,a,b),keep=JSON.stringify(S);let h=0;for(let i=0;i<4000;i++){const q=JSON.parse(keep);q.r=n*100003+i*7919;E.pair(q,a.id,b.id);q.coves[0].left=0;const f=E.found(q);E.tick(q,.001);if(E.found(q)>f)h++}worst=Math.max(worst,Math.abs(h/4000-c))}ok('the chance shown matches real calves',worst<.035,worst.toFixed(3))}

// a family: exactly two calves, who between them carry on everything, apart from at most one new marking each
{let wrong=0,odd=0,lost=0,sibs=0,early=0;for(let n=1;n<=600;n++){const S=E.fresh(n);S.stats.born=1;const[a,b]=S.whales;P.forEach((p,i)=>{a[p]=(n+i)%5;b[p]=(n*3+i)%6});E.pair(S,1,2);const c=S.coves[0];E.away(S,150*4);if(E.calves(S,c).some(w=>w.g<1)&&E.leave(S,c))early++;E.away(S,9000);const k=E.calves(S,c);if(k.length!==2||c.k||S.stats.born!==3){wrong++;continue}
  let nw=0;for(const w of k){let x=0;for(const p of P)if(w[p]!==a[p]&&w[p]!==b[p]){x++;if(w[p]!==Math.max(a[p],b[p])+1)odd++}if(x>1)odd++;nw+=x}let miss=0;for(const p of P)for(const v of new Set([a[p],b[p]]))if(!k.some(w=>w[p]===v))miss++;if(miss>nw)lost++;if(E.pair(S,k[0].id,k[1].id))sibs++}
  ok('a couple has two calves and then stops',!wrong,wrong);ok('two calves carry on everything their parents had, plus rare new markings',!lost&&!odd,lost+' '+odd);ok('brothers and sisters can’t pair, and parents never leave a growing calf',!sibs&&!early,sibs+' '+early)}

// random play for a while: limits hold, nobody is ever parted, and the bay can never get stuck
{let over=0,few=0,stuck=0,parted=0,nan=0,unfit=0,leftAlone=0;for(let n=1;n<=300;n++){const S=E.fresh(n);let r=n;const R=()=>(r=(r*16807)%2147483647)/2147483647,any=a=>a[R()*a.length|0],wed=new Map;
  for(let t=0;t<400;t++){E.away(S,R()*240);const m=matches(S);if(R()<.5&&m.length){const x=any(m);E.pair(S,...x);wed.set(x[0],x[1])}if(R()<.3&&S.coves.length)E.leave(S,any(S.coves));if(R()<.3)E.buy(S,any(Object.keys(E.UP)));if(R()<.2)E.invite(S);
   const i=R()*3|0,o=S.orders[i];if(o){if(P.every(p=>o[p]===null))unfit++;const c=S.coves.find(c=>E.fits(S,o,c));if(c)E.fill(S,i,c);else if(R()<.05)E.pass(S,i)}
   if(S.whales.length>E.cap(S))over++;if(S.whales.length<2)few++;if(!Number.isFinite(S.pts)||S.pts<0)nan++;for(const[a,b]of wed){const A=E.get(S,a),B=E.get(S,b);if(!A!==!B)leftAlone++;else if(A&&E.mate(S,a)!==b)parted++}}
  // from here, a player who only does what the game allows can still raise another calf
  const b=S.stats.born;for(let t=0;t<200&&S.stats.born<=b+2;t++){const m=matches(S);if(m.length)E.pair(S,...m[0]);if(S.whales.length>=E.cap(S)){const c=S.coves.find(c=>E.canLeave(S,c));if(c)E.leave(S,c)}E.invite(S);E.away(S,120)}if(S.stats.born<=b+2)stuck++}
  ok('the bay never holds too many or fewer than two',!over&&!few,over+' '+few);ok('no couple is ever parted, and nobody leaves without their partner',!parted&&!leftAlone,parted+' '+leftAlone);ok('points stay sensible and requests always ask for something',!nan&&!unfit);ok('there is always a way to raise another family',!stuck,stuck)}

// left alone after choosing couples, the bay settles and stays calm
{let full=0;for(let n=1;n<=200;n++){const S=E.fresh(n);E.pair(S,1,2);E.pair(S,3,4);E.away(S,86400);if(S.whales.length!==8||S.coves.some(c=>c.k))full++}ok('two families settle at 8 whales, with room to spare',!full,full)}

{let bad=0;for(let n=1;n<=300;n++){const S=E.fresh(n);S.up.room=5;S.whales=Array.from({length:8},(_,i)=>({id:i+1,f:(i*n)%4,s:(i+n)%5,e:(i*3+n)%3,g:1,name:'x'}));S.id=20;const o={f:n%3?S.whales[1].f:null,s:S.whales[2].s,e:n%2?null:S.whales[3].e},m=E.aim(S,o);if(!m)continue;if(!E.pair(S,m.a,m.b)||!E.fits(S,o,S.coves[0]))bad++;S.orders[0]=o;const say=E.orderPay(S,o,S.coves[0]),p0=S.pts;if(E.fill(S,0,S.coves[0])!==say||S.pts!==p0+say||S.orders[0])bad++}ok('a suggested couple really fits its request, at the price shown',!bad,bad)}
{const S=E.fresh(5);E.pair(S,1,2);E.away(S,9000);E.keep(S,2);ok('a whale marked to stay keeps its partner here too',!E.leave(S,S.coves[0])&&S.whales.length===6);E.keep(S,2);ok('and can be let go again',E.leave(S,S.coves[0])>0&&S.gone[1].mate===2&&S.friends.length===1)}

{let worst=0,bad=0,n0=0;for(let n=1;n<=30;n++){const S=E.fresh(n);S.stats.born=5;S.miss=n%7;S.up={clean:n%6};S.whales=Array.from({length:7},(_,i)=>({id:i+1,f:(i*n)%4,s:(i+n)%4,e:(i*3+n)%3,g:1,name:'x'}));S.id=20;for(const w of S.whales)for(const p of P)for(let i=0;i<=w[p];i++)S.book[p+i]=1;const p=P[n%3],t=E.NAME[p].findIndex((_,i)=>!S.book[p+i]),m=E.seek(S,p,t);if(!m){if(S.whales.some(w=>w[p]===t-1))bad++;continue}n0++;
  for(const a of S.whales)for(const b of S.whales)if(E.canPair(S,a,b)&&E.hope(S,a,b,p,t)>m.pr+1e-9)bad++;const keep=JSON.stringify(S);let h=0;for(let i=0;i<4000;i++){const q=JSON.parse(keep);q.r=n*9001+i*7919;E.pair(q,m.a,m.b);q.coves[0].left=0;E.tick(q,.001);if(q.book[p+t])h++}worst=Math.max(worst,Math.abs(h/4000-m.pr))}ok('the couple suggested for a missing marking is the best one, at the chance shown',!bad&&worst<.035,bad+' '+worst.toFixed(3)+' '+n0)}

// whales who leave alone: the ones suggested cost the bay nothing, and each can come back with a partner and a calf
{let lost=0,stuck=0,bad=0,met=0,sent=0;for(let n=1;n<=400;n++){const S=E.fresh(n);S.up.room=2;S.whales=Array.from({length:12},(_,i)=>({id:i+1,f:(i*n)%4,s:(i*7+n)%3,e:(i*3+n)%4,g:i%6===5?.5:1,keep:i===3,name:'x'}));S.id=50;S.wild=null;if(E.canPair(S,S.whales[0],S.whales[1]))E.pair(S,1,2);if(n%2&&S.coves[0])S.coves[0].k=0;
  const live=()=>{const o=new Set;for(const w of S.whales){const c=E.couple(S,w.id);if(!c||c.k)for(const p of P)if(w[p])o.add(p+w[p])}return[...o].sort().join()},a=live(),had=!!E.seek(S),l=E.spares(S);for(const id of l){const w=E.get(S,id);if(w.keep||w.g<1||E.paired(S,id))bad++;const say=E.worth(S,w),p0=S.pts;if(E.solo(S,id)!==say||S.pts!==p0+say)bad++;sent++}if(live()!==a)lost++;if(had&&!E.seek(S))stuck++;if(E.solo(S,4)||E.solo(S,6)||E.solo(S,1))bad++;
  if(l.length){for(let t=0;t<80&&!S.friends.length;t++){S.wT=0;E.tick(S,.1)}const c=S.friends[0];if(c&&c.met&&S.gone[c.a.id].mate===c.b.id&&S.gone[c.b.id].mate===c.a.id&&S.wild.from===c)met++;else bad++}}
  ok('whales suggested for a pod take no marking with them, and leave a couple to choose',!lost&&!stuck&&!bad&&sent>400,[lost,stuck,bad,sent]);ok('one who left alone comes back with a partner and a calf',met>300,met)}
// someone who follows the prompts, looking in every 10 minutes, never has calves waiting, and can finish the catalog
{let wait=0,done=0;for(let n=1;n<=15;n++){const S=E.fresh(n*31);for(let t=0;t<240;t++){for(const c of S.coves.slice())if(!c.k&&!E.last(S,c).length)E.leave(S,c);if(E.room(S)<=E.CALVES&&!S.coves.some(c=>c.k)&&!E.spares(S).length){const c=S.coves.filter(c=>E.canLeave(S,c)).sort((a,b)=>E.last(S,a).length-E.last(S,b).length)[0];if(c)E.leave(S,c)}if(E.room(S)<=E.CALVES)for(const id of E.spares(S))E.solo(S,id);for(let m;E.room(S)>E.CALVES&&(m=E.seek(S));)E.pair(S,m.a,m.b);if(E.room(S)>1)E.invite(S);E.away(S,600);if(S.coves.some(c=>c.k&&!c.left))wait++}if(E.found(S)>=16)done++}ok('following the prompts never leaves a calf waiting, and fills the catalog',!wait&&done>=13,wait+' '+done)}

// a bay crammed full, with every couple waiting to have calves, opens up within a few visits
{let shut=0;for(let n=1;n<=200;n++){const S=E.fresh(n*17);for(let t=0;t<200;t++){for(let m;S.whales.length<E.cap(S)&&(m=E.seek(S));)E.pair(S,m.a,m.b);for(const c of S.coves.slice())if(!c.k&&!E.last(S,c).length)E.leave(S,c);E.invite(S);E.away(S,300)}
  let t=0;for(;t<20&&E.room(S)<=E.CALVES;t++){const l=E.spares(S);for(const id of l)E.solo(S,id);const c=S.coves.find(c=>!c.k&&E.canLeave(S,c))||(!l.length&&t>9&&S.coves.find(c=>E.canLeave(S,c)));if(c)E.leave(S,c);E.away(S,300)}if(t===20){shut++;}}ok('a crammed bay opens up again within a few visits',!shut,shut)}

// a marking lost from the bay can come back with a visitor; a couple's calf stays at most once
{let slow=0;for(let n=1;n<=300;n++){const S=E.fresh(n);for(const p of P)for(let i=0;i<5;i++)S.book[p+i]=1;S.whales.forEach(w=>{w.f=0;w.s=3;w.e=0});const seen=new Set;for(let t=0;t<60;t++){S.wild=null;S.wT=0;E.tick(S,.1);for(const p of P)if(S.wild[p])seen.add(p+S.wild[p])}for(let i=1;i<5;i++)if(!seen.has('f'+i)){slow++;break}}ok('visitors bring back every lost marking',!slow,slow)}
{let bad=0,came=0;for(let n=1;n<=200;n++){const S=E.fresh(n);S.up.room=5;E.pair(S,1,2);E.away(S,9000);E.leave(S,S.coves[0]);let k=0;for(let t=0;t<15;t++){S.wT=0;E.tick(S,.1);if(S.wild.from){k++;const r=E.invite(copy(S)&&S);if(!E.sib(r.w,S.whales.find(w=>w.par&&w!==r.w)))bad++}}if(k>1)bad++;came+=k}ok('a couple comes back with one grown calf of their own',!bad&&came>190,bad+' '+came)}

{let bad=0,gone=0,pairs=0;for(let n=1;n<=300;n++){const S=O.fresh(n);if(O.part){O.pair(S,0,1,2);O.away(S,n*37%3000);S.pts=n*1000;O.buy(S,'cove');const f=S.whales.filter(w=>w.g>=1&&!O.paired(S,w.id));if(f.length>1)O.pair(S,1,f[0].id,f[1].id);O.away(S,n*13%400)}else{O.pair(S,1,2);O.away(S,n*37%3000)}
  const was=S.coves.filter(Boolean),F=E.fix(copy(S));if(JSON.stringify(F.book)!==JSON.stringify(S.book)||F.pts!==S.pts||F.whales.length!==S.whales.length||JSON.stringify(F.up)!==JSON.stringify(S.up))bad++;if(was.some(c=>E.mate(F,c.a)!==c.b))pairs++;
  try{E.away(F,86400);if(F.whales.length>E.cap(F)||F.coves.some(c=>c.k&&F.whales.length<E.cap(F)))bad++;const c=F.coves.find(c=>E.canLeave(F,c));if(F.whales.length>3&&!c)gone++}catch(e){bad++}}ok('saves load with every whale, marking, point and improvement, and play on',!bad,bad);ok('couples in them are still together, and can set off',!pairs&&!gone,pairs+' '+gone)}
process.exitCode=failed?1:0;
