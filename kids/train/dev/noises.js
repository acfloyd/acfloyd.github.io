// Checks Noisy Train's home-made noises without a browser: node kids/train/dev/noises.js [folder to save .wav files in]
const fs=require('fs'),path=require('path'),src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const m={exports:{}};new Function('module',src)(m);const{NOISES,SR}=m.exports,dir=process.argv[2];if(dir)fs.mkdirSync(dir,{recursive:true});let bad=0;
for(const k in NOISES){const o=NOISES[k](),n=o.length;let pk=0,e=0,hi=0,y=0;const a=1-Math.exp(-2*Math.PI*350/SR);for(const v of o){if(!Number.isFinite(v))pk=NaN;pk=Math.max(pk,Math.abs(v));e+=v*v;y+=a*(v-y);hi+=(v-y)**2}
  // a phone speaker hardly plays anything under about 350 Hz, so enough of each noise has to be above it
  const s=n/SR,rms=Math.sqrt(e/n),share=hi/e,fine=pk>.1&&pk<=1&&s<1.3&&share>.3&&Math.abs(o[0])<.02&&Math.abs(o[n-1])<.02;if(!fine)bad++;
  console.log(fine?'ok  ':'FAIL',k.padEnd(8),s.toFixed(2)+'s','peak',pk.toFixed(2),'loudness',rms.toFixed(2),'heard on a phone',(share*100).toFixed(0)+'%');
  if(dir){const b=Buffer.alloc(44+n*2);b.write('RIFF',0);b.writeUInt32LE(36+n*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);o.forEach((v,i)=>b.writeInt16LE(Math.round(v*32000),44+i*2));fs.writeFileSync(path.join(dir,k+'.wav'),b)}}
console.log(bad?bad+' failed':'all good');process.exit(bad?1:0);
