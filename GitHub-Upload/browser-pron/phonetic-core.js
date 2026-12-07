/* K-Learn-Studio experimental DSP + CTC alignment. Not the calibrated Pronunciada scorer. */
(function(root){
'use strict';
const EPS=Math.pow(2,-23),NFFT=512,FRAME=400,SHIFT=160,BINS=80;
const win=Float64Array.from({length:FRAME},(_,i)=>Math.pow(.5-.5*Math.cos(2*Math.PI*i/(FRAME-1)),.85));
const rev=Uint16Array.from({length:NFFT},(_,i)=>{let r=0;for(let k=0;k<9;k++){r=(r<<1)|(i&1);i>>=1}return r});
const filters=Array.from({length:BINS},()=>[]),mel=f=>1127*Math.log1p(f/700),lo=mel(20),hi=mel(7600),delta=(hi-lo)/(BINS+1);
for(let b=0;b<BINS;b++){const left=lo+b*delta,center=left+delta,right=center+delta;for(let k=0;k<NFFT/2;k++){const m=mel(k*16000/NFFT);if(m>left&&m<right)filters[b].push([k,Math.fround(Math.min((m-left)/delta,(right-m)/delta))])}}
function powerFFT(frame){const re=new Float64Array(NFFT),im=new Float64Array(NFFT);for(let i=0;i<NFFT;i++)re[rev[i]]=frame[i]||0;for(let size=2;size<=NFFT;size*=2){const half=size/2;for(let start=0;start<NFFT;start+=size)for(let j=0;j<half;j++){const angle=-2*Math.PI*j/size,c=Math.cos(angle),s=Math.sin(angle),a=start+j,b=a+half,tr=c*re[b]-s*im[b],ti=s*re[b]+c*im[b];re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti}}return Float32Array.from({length:NFFT/2+1},(_,i)=>re[i]*re[i]+im[i]*im[i])}
function fbank(audio){
 const count=Math.floor((audio.length+80)/SHIFT);if(count<9)throw Error('Die Aufnahme ist zu kurz.');const out=new Float32Array(count*BINS);
 for(let f=0;f<count;f++){
  const frame=new Float32Array(NFFT),start=f*SHIFT-120;let mean=0;
  for(let i=0;i<FRAME;i++){let p=start+i;while(p<0||p>=audio.length)p=p<0?-p-1:2*audio.length-1-p;frame[i]=audio[p];mean+=frame[i]}
  mean=Math.fround(mean/FRAME);for(let i=0;i<FRAME;i++)frame[i]=Math.fround(frame[i]-mean);
  for(let i=FRAME-1;i>0;i--)frame[i]=Math.fround(frame[i]-.97*frame[i-1]);frame[0]=Math.fround(frame[0]-.97*frame[0]);
  for(let i=0;i<FRAME;i++)frame[i]=Math.fround(frame[i]*win[i]);const power=powerFFT(frame);
  for(let b=0;b<BINS;b++){let e=0;for(const [k,w]of filters[b])e+=power[k]*w;out[f*BINS+b]=Math.log(Math.max(EPS,e))}
 }
 return {data:out,frames:count,bins:BINS};
}
function audioQuality(audio){let sum=0,peak=0,clipped=0;for(const x of audio){if(!Number.isFinite(x))return {usable:false,message:'Ungültige Audiodaten.'};sum+=x*x;peak=Math.max(peak,Math.abs(x));if(Math.abs(x)>=.995)clipped++}const rms=Math.sqrt(sum/Math.max(1,audio.length)),clipRatio=clipped/Math.max(1,audio.length);if(audio.length<6400||audio.length>128000)return {usable:false,message:'Bitte zwischen 0,4 und 8 Sekunden aufnehmen.',rms,peak};if(rms<.0001||peak<.001)return {usable:false,message:'Die Aufnahme ist zu leise oder enthält nur Stille.',rms,peak};if(clipRatio>.15)return {usable:false,message:'Die Aufnahme ist stark übersteuert. Sprich etwas leiser oder mit mehr Abstand.',rms,peak};return {usable:true,rms,peak,clipRatio,duration:audio.length/16000}}
function trimAudio(audio){const q=audioQuality(audio);if(!q.usable)return {audio,offset:0,quality:q};const threshold=Math.max(.0003,q.rms*.12),block=160;let first=-1,last=-1;for(let s=0;s<audio.length;s+=block){let sum=0;for(let i=s;i<Math.min(audio.length,s+block);i++)sum+=audio[i]*audio[i];if(Math.sqrt(sum/block)>threshold){if(first<0)first=s;last=s+block}}const from=Math.max(0,first-2400),to=Math.min(audio.length,last+2400);return {audio:audio.slice(from,to),offset:from/16000,quality:q}}
function logadd(a,b){const m=Math.max(a,b);return Number.isFinite(m)?m+Math.log(Math.exp(a-m)+Math.exp(b-m)):m}
function buildGraph(reference,tokens){
 const ids=new Map(tokens.map((t,i)=>[t,i])),states=[{id:-1,phone:-1,preds:[]}];let boundary=0,previousEnds=[];
 for(let p=0;p<reference.phones.length;p++){
  const phone=reference.phones[p],variants=[[phone.ipa,0],...(phone.alts||[])],starts=[],ends=[];let optional=null;
  for(let v=0;v<variants.length;v++){
   const [ipa,prior]=variants[v];if(!ipa){optional=prior;continue}const sequence=Array.from(ipa).map(c=>ids.get(c));if(sequence.some(x=>x===undefined||x<4))continue;let prev=null;
   for(let c=0;c<sequence.length;c++){
    const index=states.length,state={id:sequence[c],phone:p,variant:v,ipa,char:c,preds:[]};states.push(state);
    if(c===0){state.preds.push([boundary,prior]);starts.push([index,prior]);}else{if(states[prev].id!==state.id)state.preds.push([prev,0]);const blank=states.length;states.push({id:-1,phone:p,variant:v,ipa,inner:true,preds:[[prev,0]]});state.preds.push([blank,0]);}
    prev=index;
   }
   ends.push(prev);
  }
  if(!starts.length)throw Error('Diese Lautreferenz wird vom Prototyp nicht unterstützt.');
  for(const [s,prior]of starts)for(const end of previousEnds)if(states[end].id!==states[s].id)states[s].preds.push([end,prior]);
  const next=states.length;states.push({id:-1,phone:-1,preds:ends.map(e=>[e,0])});if(optional!==null)states[next].preds.push([boundary,optional]);boundary=next;previousEnds=ends;
 }
 return {states,endpoints:[boundary,...previousEnds]};
}
function analyze(logProbs,frames,vocab,reference,tokens,offset=0){
 if(frames<1||logProbs.length<frames*vocab)throw Error('Das Modell hat keine verwertbaren Lautdaten geliefert.');
 const {states,endpoints}=buildGraph(reference,tokens),S=states.length,back=new Int32Array(frames*S);back.fill(-1);let prev=new Float64Array(S);prev.fill(-Infinity);prev[0]=0;
 const greedy=[];let last=-1,freeScore=0;
 for(let t=0;t<frames;t++){
  const base=t*vocab;let best=0;for(let k=1;k<vocab;k++)if(logProbs[base+k]>logProbs[base+best])best=k;freeScore+=logProbs[base+best];if(best>=4&&best!==last)greedy.push({id:best,text:tokens[best],start:offset+t*.02+.03,end:offset+(t+1)*.02+.03,frame:t});else if(best>=4&&greedy.length)greedy[greedy.length-1].end=offset+(t+1)*.02+.03;last=best>=4?best:-1;
  const next=new Float64Array(S);next.fill(-Infinity);const blank=logadd(logProbs[base],logProbs[base+3]);
  for(let s=0;s<S;s++){
   let score=prev[s],from=s;for(const [p,w]of states[s].preds)if(prev[p]+w>score){score=prev[p]+w;from=p}
   next[s]=score+(states[s].id<0?blank:logProbs[base+states[s].id]);back[t*S+s]=Number.isFinite(next[s])?from:-1;
  }
  prev=next;
 }
 let end=endpoints[0];for(const s of endpoints)if(prev[s]>prev[end])end=s;
 if(!Number.isFinite(prev[end]))return {usable:false,message:'Die Aufnahme passt zeitlich nicht zum Zieltext. Bitte vollständig und etwas langsamer sprechen.',phones:[],words:[],heard:greedy.map(x=>x.text).join('')};
 const aligned=new Int32Array(frames);let current=end;for(let t=frames-1;t>=0;t--){aligned[t]=current;current=back[t*S+current];if(t>0&&current<0)throw Error('Die Lautzuordnung konnte nicht abgeschlossen werden.')}
 const phones=reference.phones.map((p,i)=>{
  const spans=[],peaks=new Map();let chosen=null;
  for(let t=0;t<frames;t++){const s=states[aligned[t]];if(s.phone!==i)continue;spans.push(t);if(s.id>=4){chosen=s;peaks.set(s.char,Math.max(peaks.get(s.char)||0,Math.exp(logProbs[t*vocab+s.id])))}}
  const probability=peaks.size?Math.min(...peaks.values()):0,start=spans.length?offset+spans[0]*.02+.03:null,end=spans.length?offset+(spans[spans.length-1]+1)*.02+.03:null;
  return {ipa:p.ipa,accepted:chosen?.ipa||null,word:p.word,syllable:p.syllable,support:probability,level:probability>=.5?'clear':probability>=.15?'uncertain':'weak',optional:!peaks.size&&(p.alts||[]).some(a=>a[0]===''),start,end,heard:start===null?'':greedy.filter(x=>x.end>start&&x.start<end).map(x=>x.text).join('')};
 });
 const supported=phones.filter(p=>p.support>=.15).length,ratio=supported/Math.max(1,phones.length),refLength=reference.phones.reduce((n,p)=>n+Array.from(p.ipa).length,0),fitLoss=Math.max(0,(freeScore-prev[end])/frames);
 const usable=ratio>=.35&&greedy.length>=Math.max(1,refLength*.3)&&greedy.length<=refLength*1.8+3&&fitLoss<.55;
 const words=reference.words.map((w,i)=>{const ps=phones.filter(p=>p.word===i);return {text:w.text,supported:ps.filter(p=>p.support>=.15).length,total:ps.length,phones:ps,start:ps.find(p=>p.start!==null)?.start??null,end:[...ps].reverse().find(p=>p.end!==null)?.end??null}});
 return {usable,message:usable?'Experimentelle Laut-Hinweise verfügbar.':'Zieltext und Aufnahme passen noch nicht sicher zusammen. Bitte den gewählten Text deutlich erneut sprechen.',supported,total:phones.length,phones,words,heard:greedy.map(x=>x.text).join(''),fitLoss};
}
const api={fbank,audioQuality,trimAudio,analyze,buildGraph};root.HangulPhonetic=api;if(typeof module!=='undefined')module.exports=api;
})(typeof self!=='undefined'?self:globalThis);
