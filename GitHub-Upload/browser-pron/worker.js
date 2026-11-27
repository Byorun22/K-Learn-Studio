'use strict';
importScripts('./vendor/ort.wasm.min.js','./phonetic-core.js');
let session=null,targets=null,tokens=null,busy=false;
const base=new URL('./',self.location.href);
function send(type,data={}){self.postMessage({type,...data})}
async function checked(path,expected){const response=await fetch(new URL(path,base));if(!response.ok)throw Error('Datei fehlt im Upload: '+path);const bytes=new Uint8Array(await response.arrayBuffer());if(expected){const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(n=>n.toString(16).padStart(2,'0')).join('');if(digest!==expected)throw Error('Datei beschädigt oder veraltet: '+path)}return bytes}
async function init(preparedTargets){
 if(session){send('ready');return}send('stage',{text:'Modell-Dateiliste wird geladen …'});
 const metadata=JSON.parse(new TextDecoder().decode(await checked('assets.json')));const files=new Map(metadata.files.map(f=>[f.path,f]));
 if(!Array.isArray(preparedTargets)||!preparedTargets.length)throw Error('Die vorbereiteten Zieltexte fehlen.');
 targets=preparedTargets;
 tokens=new TextDecoder().decode(await checked('tokens.txt',files.get('tokens.txt').sha256)).trim().split('\n').map(line=>line.trim().split(/\s+/)[0]);
 const total=metadata.modelParts.reduce((n,p)=>n+files.get(p).size,0);let model=new Uint8Array(total),offset=0;
 for(let i=0;i<metadata.modelParts.length;i++){const path=metadata.modelParts[i];send('stage',{text:`Lautmodell laden: Teil ${i+1} / ${metadata.modelParts.length}`,loaded:offset,total});const part=await checked(path,files.get(path).sha256);model.set(part,offset);offset+=part.length;send('stage',{text:'Lautmodell wird geprüft …',loaded:offset,total})}
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',model))).map(n=>n.toString(16).padStart(2,'0')).join('');if(hash!==metadata.modelSha256)throw Error('Die Modellteile passen nicht zusammen. Bitte den vollständigen aktuellen Upload verwenden.');
 send('stage',{text:'Modell startet auf diesem Gerät. Das kann beim ersten Mal etwas dauern.'});
 ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmPaths=new URL('./vendor/',base).href;ort.env.logLevel='error';
 const started=performance.now();session=await ort.InferenceSession.create(model,{executionProviders:['wasm'],graphOptimizationLevel:'all',enableMemPattern:false});model=null;
 send('ready',{loadMs:Math.round(performance.now()-started),runtime:metadata.ortVersion});
}
self.onmessage=async event=>{
 const data=event.data;if(busy){send('error',{message:'Es läuft bereits eine Auswertung.'});return}busy=true;
 try{
  if(data.type==='init')await init(data.targets);
  else if(data.type==='score'){
   if(!session)throw Error('Bitte zuerst das Browser-Modell laden.');const target=targets.find(t=>t.id===data.target);if(!target)throw Error('Bitte einen vorbereiteten koreanischen Übungstext wählen.');
   const audio=data.audio instanceof Float32Array?data.audio:new Float32Array(data.audio),prepared=HangulPhonetic.trimAudio(audio);if(!prepared.quality.usable){send('result',{result:{usable:false,message:prepared.quality.message,words:[],phones:[],quality:prepared.quality,timing:{}}});return}
   send('stage',{text:'Aufnahme wird direkt auf diesem Gerät analysiert …'});const start=performance.now(),features=HangulPhonetic.fbank(prepared.audio),dspMs=performance.now()-start;
   const x=new ort.Tensor('float32',features.data,[1,features.frames,80]),x_lens=new ort.Tensor('int64',BigInt64Array.from([BigInt(features.frames)]),[1]),inferStart=performance.now();
   let outputs;try{outputs=await session.run({x,x_lens},['log_probs','log_probs_len']);const inferMs=performance.now()-inferStart,T=Number(outputs.log_probs_len.data[0]),V=outputs.log_probs.dims.at(-1);
   const result=HangulPhonetic.analyze(outputs.log_probs.data,T,V,target.reference,tokens,prepared.offset);result.quality=prepared.quality;result.timing={dspMs:Math.round(dspMs),inferMs:Math.round(inferMs),totalMs:Math.round(performance.now()-start)};result.targetId=target.id;result.reference=target.text;result.syllables=target.reference.syllables.map(s=>s.text);
   send('result',{result});}finally{for(const t of Object.values(outputs||{}))t.dispose?.();x.dispose?.();x_lens.dispose?.();}
  }
 }catch(error){send('error',{message:String(error.message||error).slice(0,1000)})}finally{busy=false}
};
