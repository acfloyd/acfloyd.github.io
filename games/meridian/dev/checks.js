// Rule checks. node checks.js [git ref whose saves to load too]  Every line should say ok.
const load=require('./load'),{hunt,camp}=require('./bots'),G=load(),O=load(process.argv[2]);let failed=0;
const ok=(n,g,i='')=>{if(!g)failed++;console.log(g?'ok  ':'FAIL',n,i)};
const sane=S=>{const bad=(o,p='')=>{for(const k in o){const v=o[k];if(typeof v==='number'&&!Number.isFinite(v))return p+k;if(v&&typeof v==='object'){const b=bad(v,p+k+'.');if(b)return b}}};const b=bad(S);if(b)throw Error('not a number: '+b);
 const r=S.run;if(r&&(r.hp>r.max||r.hp<0&&r.phase!=='down'))throw Error('health '+r.hp+' of '+r.max+' in '+r.phase)};
const N=200,rate=(kind)=>{let w=0,stuck=0;for(let q=1;q<=N;q++){const o=hunt(G,G.fresh(),kind,q*7919,'bow',sane);w+=!!o.won;stuck+=!!o.stuck}return[w,stuck]};
const[a,as]=rate('random'),[b,bs]=rate('careful');
ok('no hunt goes on forever',!as&&!bs);ok('tapping at random rarely wins the first hunt',a/N<.03,`${a} of ${N}`);ok('careful play gets further than random',b>=a,`${b} of ${N} first hunts won`);
{let err='',bow=0,med=0;for(let q=1;q<=12;q++){const S=G.fresh();try{for(let i=0;i<30;i++){const site=S.meta.sites.bow.w&&i%2?'med':'bow';hunt(G,S,'careful',q*1000+i,site,sane);camp(G,S)}}catch(e){err=e.message}bow+=S.meta.sites.bow.w>0;med+=S.meta.sites.med.w>0}
 ok('30 hunts in a row, with repairs and branches, stay sound',!err,err);ok('both bosses can be beaten',bow&&med,`by ${bow} and ${med} of 12 careful players within 30 hunts`)}
{let err='',n=0;for(let q=1;q<=10;q++){const S=O.fresh(),snaps=[];for(let i=0;i<8;i++){hunt(O,S,'careful',q*50+i,'bow',s=>{if(Math.abs(n++*7919%40)===0)snaps.push(JSON.stringify(s))});camp(O,S)}
  for(const j of snaps){try{const x=G.upgrade(JSON.parse(j)),was=JSON.parse(j);if(JSON.stringify(x.meta.w)!==JSON.stringify(was.meta.w)||x.meta.parts!==was.meta.parts)throw Error('something was lost');let k=0;while(x.run&&x.run.phase==='fight'&&k++<300)G.end(x);sane(x)}catch(e){err=e.message}}}
 ok('saves made part way through load and play on'+(process.argv[2]?' (from '+process.argv[2]+')':''),!err,err)}
{const x={v:1,meta:G.fresh().meta,run:null};delete x.meta.sites;delete x.meta.crew;delete x.meta.place;delete x.meta.mate;x.meta.threat=3;x.meta.wins=2;G.upgrade(x);ok('a save from before the map keeps its wins',x.meta.sites.bow.w===2&&x.meta.sites.bow.t===3&&!!x.meta.crew.juno)}
process.exit(failed?1:0);
