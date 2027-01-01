/* Checks Overtide's rules: every wish can be met at once, and every favor can be done, on 3,000 islands. Usage: node village.js */
const E=(()=>{const M={exports:{}},h=require('fs').readFileSync(require('path').join(__dirname,'../index.html'),'utf8');new Function('module','exports',h.match(/<script>([\s\S]*?)<\/script>/)[1])(M,M.exports);return M.exports})();

// how many layouts satisfy every wish? anneal + count
const R=E.rng(5);let best=0,hits=new Set;const t0=Date.now();
const sc=v=>E.WHO.reduce((a,w)=>a+E.wishes(v,w).filter(Boolean).length,0);
const all=[...Array(19).keys()].filter(p=>p!==9);const hist={};
for(let n=0;Date.now()-t0<300;n++){const v={folk:{},at:{}};const pl=[...all].sort(()=>R()-.5);E.WHO.forEach((w,i)=>{v.at[w]=pl[i];v.folk[w]=1});let s=sc(v);
 for(let k=0;k<2500;k++){const w=E.WHO[R()*12|0],p=all[R()*18|0],o=Object.keys(v.at).find(x=>v.at[x]===p),a=v.at[w];if(o===w)continue;v.at[w]=p;if(o)v.at[o]=a;const t=sc(v);if(t>=s||R()<Math.exp((t-s)/(.9*(1-k/2500)+.05)))s=t;else{v.at[w]=a;if(o)v.at[o]=p}}
 hist[s]=(hist[s]||0)+1;if(s===24)hits.add(E.WHO.map(w=>v.at[w]).join())}
console.log('wishes met, of 24, by annealing',hist,'distinct perfect',hits.size);
const m=E.newMeta(1);m.chimes=1e9;E.WHO.forEach(w=>m.vil.folk[w]=3);E.arrange(m);console.log('arrange with 6 plots',sc(m.vil));all.forEach(p=>E.clearPlot(m,p));E.arrange(m);console.log('arrange all plots',sc(m.vil),'cost',1e9-m.chimes);
// favors and placement over seeds
const mm={};let bad=0;for(let s=1;s<=3000;s++){const M=E.newMeta(s);E.WHO.forEach(w=>M.vil.folk[w]=1);const ru=E.sow(M,E.chart(s*7919>>>0),1),mp=E.mapOf(ru);
 if(Object.keys(ru.sp).length!==6||Object.keys(ru.lost).length!==2)bad++;
 for(const w of E.WHO){const n=E.favorNeed(mp,w),k=E.FAVOR[w],have=E.KINDS[k]?E.inReach(mp,k):null;if(have!==null&&n>have)bad++;(mm[w]??=[]).push(n)}}
for(const w in mm){mm[w].sort((a,b)=>a-b);console.log(w,E.favorText(w,'n'),mm[w][0],mm[w][1500],mm[w][2999])}console.log('bad',bad);
process.exit(bad||!hits.size?1:0);
