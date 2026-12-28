'use strict';
// Cache only shipped files within this game's own Pages directory. Requests
// for signalling and online matches never pass through this cache.
const files={"index.html":"31","duel/index.html":"31","duel/duel.css":"28","duel/gym-web.js":"31","duel/fight.js":"31","duel/arena.js":"31","duel/badges.js":"27","duel/qrcode-generator.js":"","duel/peerjs.js":"","duel/relay.js":"7","duel/link.js":"27","duel/duel.js":"31","app-192.png":"","app-512.png":"","cover-13.webp":"","gym-9.webp":"","manifest.webmanifest":"","newskills-6.webp":"","newstages-6.webp":"","skills-6.webp":"","sprites-6.webp":"","stages-6.webp":"","duel/axis-12.webp":"","duel/doctor-11.webp":"","duel/goat-11.webp":"","duel/motion-27-0.webp":"","duel/motion-27-1.webp":"","duel/motion-27-2.webp":"","duel/motion-27-3.webp":"","duel/motion-27-4.webp":"","duel/motion-27-5.webp":"","duel/moves-16-0.webp":"","duel/moves-16-1.webp":"","duel/moves-16-2.webp":"","duel/moves-16-3.webp":"","duel/moves-16-4.webp":"","duel/moves-16-5.webp":"","duel/p-0707b2ad9b812a.jpg":"","duel/p-22d07d81a067da.png":"","duel/p-3086984fefd886.jpg":"","duel/p-326f570abd44da.jpg":"","duel/p-336d7842e5b650.jpg":"","duel/p-3a8d0af6d8720c.png":"","duel/p-3b41249d4f9bde.png":"","duel/p-678d4d7b6a47ce.png":"","duel/p-6cb8ce244b67ec.png":"","duel/p-6f756b9bd72625.png":"","duel/p-767f8e0a3e2365.jpg":"","duel/p-785bc9fdcfe50a.png":"","duel/p-8cd7d816f3905f.png":"","duel/p-96c92d3dabfe7d.png":"","duel/p-ad0fc808c489b5.jpg":"","duel/p-b49d539e923481.png":"","duel/p-b8ed76605145a1.png":"","duel/p-c8ee317d84025a.webp":"","duel/p-d1b3ecda55779d.png":"","duel/p-d33863f01038cb.png":"","duel/p-d37fcbcf0f0ec6.png":"","duel/p-d5aa2bf9e280ca.png":"","duel/p-da3153bad2edd5.png":"","duel/p-ea31e01a978262.png":"","duel/p-f4a0b70d9e7c5f.png":"","duel/p-ffb51da89923cd.png":"","duel/spirit-12.webp":"","duel/stride-17-0.webp":"","duel/stride-17-1.webp":"","duel/stride-17-2.webp":"","duel/stride-17-3.webp":"","duel/stride-17-4.webp":"","duel/stride-17-5.webp":""},sizes={"app-192.png":11379,"app-512.png":32724,"cover-13.webp":612024,"duel/arena.js":83571,"duel/axis-12.webp":286240,"duel/badges.js":26883,"duel/doctor-11.webp":393236,"duel/duel.css":37519,"duel/duel.js":93518,"duel/fight.js":43036,"duel/goat-11.webp":334012,"duel/gym-web.js":2708,"duel/index.html":8106,"duel/link.js":9692,"duel/motion-27-0.webp":429098,"duel/motion-27-1.webp":497670,"duel/motion-27-2.webp":418480,"duel/motion-27-3.webp":439656,"duel/motion-27-4.webp":526374,"duel/motion-27-5.webp":398828,"duel/moves-16-0.webp":398080,"duel/moves-16-1.webp":512980,"duel/moves-16-2.webp":351280,"duel/moves-16-3.webp":377330,"duel/moves-16-4.webp":486502,"duel/moves-16-5.webp":320714,"duel/p-0707b2ad9b812a.jpg":27082,"duel/p-22d07d81a067da.png":56157,"duel/p-3086984fefd886.jpg":34987,"duel/p-326f570abd44da.jpg":13427,"duel/p-336d7842e5b650.jpg":13239,"duel/p-3a8d0af6d8720c.png":15130,"duel/p-3b41249d4f9bde.png":17085,"duel/p-678d4d7b6a47ce.png":15832,"duel/p-6cb8ce244b67ec.png":16519,"duel/p-6f756b9bd72625.png":73166,"duel/p-767f8e0a3e2365.jpg":50424,"duel/p-785bc9fdcfe50a.png":15958,"duel/p-8cd7d816f3905f.png":75379,"duel/p-96c92d3dabfe7d.png":47738,"duel/p-ad0fc808c489b5.jpg":36715,"duel/p-b49d539e923481.png":53143,"duel/p-b8ed76605145a1.png":89222,"duel/p-c8ee317d84025a.webp":159954,"duel/p-d1b3ecda55779d.png":44957,"duel/p-d33863f01038cb.png":15963,"duel/p-d37fcbcf0f0ec6.png":53573,"duel/p-d5aa2bf9e280ca.png":46090,"duel/p-da3153bad2edd5.png":107355,"duel/p-ea31e01a978262.png":47497,"duel/p-f4a0b70d9e7c5f.png":101608,"duel/p-ffb51da89923cd.png":98586,"duel/peerjs.js":86909,"duel/qrcode-generator.js":56694,"duel/relay.js":6884,"duel/spirit-12.webp":552190,"duel/stride-17-0.webp":85660,"duel/stride-17-1.webp":91398,"duel/stride-17-2.webp":84028,"duel/stride-17-3.webp":70778,"duel/stride-17-4.webp":85272,"duel/stride-17-5.webp":69806,"gym-9.webp":338928,"index.html":456597,"manifest.webmanifest":457,"newskills-6.webp":255816,"newstages-6.webp":370420,"skills-6.webp":250816,"sprites-6.webp":460484,"stages-6.webp":256126},tags={"app-192.png":"a3fac8d952f240","app-512.png":"52863beaaecc19","cover-13.webp":"be69a7212d316c","duel/arena.js":"50b39721fd654d","duel/axis-12.webp":"43f0ee4804f548","duel/badges.js":"9d2b635a5990d1","duel/doctor-11.webp":"d69ce5c5dd0ef6","duel/duel.css":"8609c13a564f88","duel/duel.js":"01c22dea4dc97e","duel/fight.js":"3e2f787935aec2","duel/goat-11.webp":"982f86f71d5f6f","duel/gym-web.js":"f15d2547eff732","duel/index.html":"aca2a101212b66","duel/link.js":"44363f64815961","duel/motion-27-0.webp":"04f7be0d64b377","duel/motion-27-1.webp":"763290328d43d4","duel/motion-27-2.webp":"52b68c4ce0a59a","duel/motion-27-3.webp":"c8410452f30df6","duel/motion-27-4.webp":"203fa776091b17","duel/motion-27-5.webp":"e9b5b6d832245e","duel/moves-16-0.webp":"d3c7ebc24a2c42","duel/moves-16-1.webp":"f7fa5e887ccc0e","duel/moves-16-2.webp":"e200bef1a6ee3a","duel/moves-16-3.webp":"411f490f9bde22","duel/moves-16-4.webp":"effde9368005ec","duel/moves-16-5.webp":"c2b6b3549bf30c","duel/p-0707b2ad9b812a.jpg":"0707b2ad9b812a","duel/p-22d07d81a067da.png":"22d07d81a067da","duel/p-3086984fefd886.jpg":"3086984fefd886","duel/p-326f570abd44da.jpg":"326f570abd44da","duel/p-336d7842e5b650.jpg":"336d7842e5b650","duel/p-3a8d0af6d8720c.png":"3a8d0af6d8720c","duel/p-3b41249d4f9bde.png":"3b41249d4f9bde","duel/p-678d4d7b6a47ce.png":"678d4d7b6a47ce","duel/p-6cb8ce244b67ec.png":"6cb8ce244b67ec","duel/p-6f756b9bd72625.png":"6f756b9bd72625","duel/p-767f8e0a3e2365.jpg":"767f8e0a3e2365","duel/p-785bc9fdcfe50a.png":"785bc9fdcfe50a","duel/p-8cd7d816f3905f.png":"8cd7d816f3905f","duel/p-96c92d3dabfe7d.png":"96c92d3dabfe7d","duel/p-ad0fc808c489b5.jpg":"ad0fc808c489b5","duel/p-b49d539e923481.png":"b49d539e923481","duel/p-b8ed76605145a1.png":"b8ed76605145a1","duel/p-c8ee317d84025a.webp":"c8ee317d84025a","duel/p-d1b3ecda55779d.png":"d1b3ecda55779d","duel/p-d33863f01038cb.png":"d33863f01038cb","duel/p-d37fcbcf0f0ec6.png":"d37fcbcf0f0ec6","duel/p-d5aa2bf9e280ca.png":"d5aa2bf9e280ca","duel/p-da3153bad2edd5.png":"da3153bad2edd5","duel/p-ea31e01a978262.png":"ea31e01a978262","duel/p-f4a0b70d9e7c5f.png":"f4a0b70d9e7c5f","duel/p-ffb51da89923cd.png":"ffb51da89923cd","duel/peerjs.js":"95f57b9e94e1b9","duel/qrcode-generator.js":"18ae399f81182b","duel/relay.js":"31281d9b0951e2","duel/spirit-12.webp":"d77522bb036920","duel/stride-17-0.webp":"bd57453b16bf15","duel/stride-17-1.webp":"4ab0319f3b0db0","duel/stride-17-2.webp":"d1dcac9cf8fb2f","duel/stride-17-3.webp":"3181fa0629e8f1","duel/stride-17-4.webp":"7bd3368c003da8","duel/stride-17-5.webp":"832d0b3d083e9d","gym-9.webp":"5164a64069a781","index.html":"4f43de874372d8","manifest.webmanifest":"99f5dfa0791fcc","newskills-6.webp":"cca4772af33b11","newstages-6.webp":"c30bb101b64447","skills-6.webp":"dd9e9c048f0305","sprites-6.webp":"95deaebcb46d31","stages-6.webp":"635adac6ad9b5f"},version='31';
const root=self.registration.scope,prefix='433-web-'+new URL(root).pathname+'-',name=prefix+'9b89f4d488ed01';
const marker=root+'__pack__',paths=Object.keys(files);
const total=paths.reduce((sum,k)=>sum+sizes[k],0);
const pending=new Map();
let downloading,backup;
// Keep one complete previous release until the replacement is complete.
// Unchanged files in it can be reused without downloading them again.
async function previous(){
 const names=(await caches.keys()).filter(id=>id.startsWith(prefix)&&id!==name).reverse();
 const partial=[];
 for(const id of names){
  const old=await caches.open(id),info=await old.match(marker);
  if(info)return {id,old,partial,...await info.json()};
  partial.push(old)
 }
 if(partial.length)return {id:names[0],old:partial[0],partial,files:{},tags:{}}
}
async function prune(keep){
 for(const id of await caches.keys()){
  // An older transfer finishing late must never erase a newer worker's cache.
  if(id===name)break;
  if(id.startsWith(prefix)&&id!==keep)await caches.delete(id)
 }
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 // Keep the old cache handles alive while replacing the worker, even
 // when its last client is still running the older home-screen script.
 const last=await (backup=previous());
 if(last)await Promise.all(last.partial.map(c=>c.keys()));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await caches.open(name);
 backup||=previous();
 await self.clients.claim()
})()));
function key(url){
 if(!url.startsWith(root))return;
 const u=new URL(url);
 let k=u.pathname.slice(new URL(root).pathname.length);
 if(!k||k.endsWith('/'))k+='index.html';
 if(!Object.prototype.hasOwnProperty.call(files,k))return;
 if(u.searchParams.has('v')&&u.searchParams.get('v')!==files[k]){
  // Installed shortcuts from older builds may contain a pinned launch URL.
  if(!k.endsWith('.html')||!(Number(u.searchParams.get('v'))<Number(version)))return;
 }
 return k
}
async function get(req,k,e){
 const cache=await caches.open(name),id=root+k;
 const hit=await cache.match(id);
 // iOS can use reload semantics when restoring a home-screen window.
 // Updates get a separate cache via the worker revision and versioned URLs.
 if(hit)return hit;
 const last=await (backup||=previous());
 const reusable=await reuse(last,k);
 if(reusable)return reusable;
 // A miss stays on the critical path only until response headers arrive.
 let res;
 try{res=await fetch(req)}catch(err){
  const fallback=hit||await last?.old.match(id);
  if(fallback)return fallback;
  // A missing optional HD image must not issue a second failed fetch or
  // make WebKit reject the worker response. The preview stays visible.
  if(hd.includes(k))return new Response(null,{status:503});
  throw err
 }
 if(res.ok&&!res.redirected&&res.type==='basic'&&res.status===200){
  const copy=res.clone();
  e.waitUntil(save(cache,k,copy).catch(()=>{}))
 }
 return res
}
async function save(cache,k,res){
 if(!await matches(k,await res.clone().arrayBuffer()))return false;
 if(!k.endsWith('.html')&&/text\/html/i.test(res.headers.get('Content-Type')||''))return false;
 await cache.put(root+k,res);
 return true
}
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||req.headers.has('Range')||req.cache==='no-store')return;
 const k=key(req.url);
 if(!k){
  // An offline launch may still be using the previous page's pinned JS.
  if(req.url.startsWith(root)&&/\.(?:js|css)\?v=\d+$/.test(req.url)){
   e.respondWith(fetch(req).catch(async err=>{
    const last=await (backup||=previous()),url=new URL(req.url),id=url.origin+url.pathname;
    if(last?.files[id.slice(root.length)]===url.searchParams.get('v')){
     const old=await last.old.match(id);
     if(old)return old
    }
    throw err
   }))
  }
  return
 }
 e.respondWith(get(req,k,e).catch(()=>fetch(req)))
});
// A partial older release has no completion marker. Verify each reusable
// file against this build before moving it into the new cache.
async function matches(k,bytes){
 if(bytes.byteLength!==sizes[k])return false;
 const sum=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 return Array.from(sum.subarray(0,7),n=>n.toString(16).padStart(2,'0')).join('')===tags[k]
}
async function reuse(last,k){
 if(!last)return;
 if(last.tags[k]===tags[k]){
  const hit=await last.old.match(root+k);
  if(hit)return hit
 }
 for(const cache of last.partial){
  const hit=await cache.match(root+k);
  if(hit&&await matches(k,await hit.clone().arrayBuffer()))return hit
 }
}
const bundles=[{"url":"duel/preview-29-0.bin","keys":["duel/p-c8ee317d84025a.webp","duel/p-767f8e0a3e2365.jpg","duel/p-ad0fc808c489b5.jpg","duel/p-678d4d7b6a47ce.png"],"bytes":262925},{"url":"duel/preview-29-1.bin","keys":["duel/p-da3153bad2edd5.png","duel/p-d37fcbcf0f0ec6.png","duel/p-96c92d3dabfe7d.png","duel/p-d1b3ecda55779d.png","duel/p-326f570abd44da.jpg"],"bytes":267050},{"url":"duel/preview-29-2.bin","keys":["duel/p-f4a0b70d9e7c5f.png","duel/p-22d07d81a067da.png","duel/p-b49d539e923481.png","duel/p-3086984fefd886.jpg","duel/p-785bc9fdcfe50a.png"],"bytes":261853},{"url":"duel/preview-29-3.bin","keys":["duel/p-ffb51da89923cd.png","duel/p-6f756b9bd72625.png","duel/p-d5aa2bf9e280ca.png","duel/p-3b41249d4f9bde.png","duel/p-6cb8ce244b67ec.png","duel/p-3a8d0af6d8720c.png"],"bytes":266576},{"url":"duel/preview-29-4.bin","keys":["duel/p-b8ed76605145a1.png","duel/p-8cd7d816f3905f.png","duel/p-ea31e01a978262.png","duel/p-0707b2ad9b812a.jpg","duel/p-d33863f01038cb.png","duel/p-336d7842e5b650.jpg"],"bytes":268382}];
const core=paths.filter(k=>!k.endsWith('.webp')||k.startsWith('duel/p-'));
const hd=paths.filter(k=>!core.includes(k));
const baseSize=core.reduce((n,k)=>n+sizes[k],0);

// Each request owns its timeout. A slow response is fine while bytes arrive.
async function readAsset(url,size,signal,retry){
 const controller=new AbortController(),abort=()=>controller.abort();
 let timer;
 const reset=()=>{clearTimeout(timer);timer=setTimeout(abort,25000)};
 signal.addEventListener('abort',abort,{once:true});
 try{
  reset();
  const res=await fetch(url,{signal:controller.signal,cache:retry?'reload':'force-cache',mode:'same-origin',priority:'low'});
  if(res.status!==200||res.redirected)throw Error('response');
  const stream=res.clone().body;
  if(!stream?.getReader)return {res,data:new Uint8Array(await res.clone().arrayBuffer())};
  const reader=stream.getReader(),data=new Uint8Array(size);
  let offset=0;
  while(true){
   const {value,done}=await reader.read();
   if(done)break;
   reset();
   if(offset+value.length>size){abort();throw Error('length')}
   data.set(value,offset);offset+=value.length
  }
  if(offset!==size)throw Error('truncated');
  return {res,data}
 }finally{clearTimeout(timer);signal.removeEventListener('abort',abort)}
}
function wait(ms,signal){
 return new Promise(resolve=>{
  const wake=()=>{clearTimeout(timer);signal.removeEventListener('abort',wake);resolve()};
  const timer=setTimeout(wake,ms);
  signal.addEventListener('abort',wake,{once:true})
 })
}
async function pack(e,port){
 const run=e.data.action==='download';
 if(e.data.v!==version){port.postMessage({error:'version'});return}
 if(run&&downloading){port.postMessage({error:'busy'});return}
 const task={id:e.source.id,abort:new AbortController()},signal=task.abort.signal;
 if(run)downloading=task;
 let pulse;
 try{
  const cache=await caches.open(name),have=new Set((await cache.keys()).map(r=>r.url));
  const missing=k=>!have.has(root+k);
  let done=total-paths.filter(missing).reduce((sum,k)=>sum+sizes[k],0);
  let left=core.filter(missing).reduce((sum,k)=>sum+sizes[k],0);
  let failures=0,retrying=0;
  const report=state=>{if(!signal.aborted)port.postMessage({total,done,state,baseSize,left,retrying})};
  if(!run&&done<total){report('ready');return}
  if(run&&done<total){
   report('active');
   pulse=setInterval(()=>report('active'),5000);
   const last=await (backup||=previous());
   function finished(k){
    if(!missing(k))return;
    have.add(root+k);done+=sizes[k];failures=0;
    if(core.includes(k))left-=sizes[k];
    report('active')
   }
   async function local(k){
    const existing=await cache.match(root+k);
    if(existing){finished(k);return true}
    const old=await reuse(last,k);
    if(!old)return false;
    await cache.put(root+k,old);finished(k);return true
   }
   async function each(queue,action){
    async function next(){
     while(queue.length&&!signal.aborted)await action(queue.shift())
    }
    await Promise.all([next(),next(),next(),next()])
   }
   async function group(job){
    // A failed bundle falls back to the original individual URLs. Do not
    // bundle on resume if it would re-download any previously saved image.
    try{
     const {data}=await readAsset(new URL(job.url,root),job.bytes,signal,false);
     let start=0;
     for(const k of job.keys){
      if(signal.aborted)return;
      const bytes=data.subarray(start,start+sizes[k]);start+=sizes[k];
      if(!await matches(k,bytes))return;
      const mime=k.endsWith('.png')?'image/png':k.endsWith('.jpg')?'image/jpeg':'image/webp';
      await cache.put(root+k,new Response(bytes,{headers:{'Content-Type':mime}}));finished(k)
     }
    }catch(err){if(err.name==='QuotaExceededError')throw err}
   }
   async function one(k){
    const url=new URL(k.replace(/index\.html$/,''),root);
    if(files[k])url.searchParams.set('v',files[k]);
    for(let attempt=0;attempt<3&&!signal.aborted;attempt++){
     if(await cache.match(root+k)){finished(k);return}
     try{
      const {res,data}=await readAsset(url,sizes[k],signal,attempt>0);
      if(!await matches(k,data))throw Error('content');
      await cache.put(root+k,res);finished(k);return
     }catch(err){
      if(signal.aborted)return;
      if(err.name==='QuotaExceededError')throw err;
      if(++failures>=8||navigator.onLine===false)throw err;
      if(attempt===2)return;
      retrying++;report('active');
      await wait(attempt?2000:800,signal);
      retrying--
     }
    }
   }
   // Make both solo modes playable first, then fill in high-resolution art.
   await each(core.filter(missing),local);
   const groups=bundles.filter(job=>job.keys.every(missing));
   const grouped=new Set(groups.flatMap(job=>job.keys));
   const jobs=core.filter(k=>missing(k)&&!grouped.has(k));
   await each([...jobs,...groups],job=>typeof job==='string'?one(job):group(job));
   await each([...grouped].filter(missing),one);
   await each(hd.filter(missing),async k=>{if(!await local(k))await one(k)});
   if(signal.aborted)return;
   if(done!==total)throw Error('missing')
  }
  await cache.put(marker,new Response(JSON.stringify({files,tags})));
  backup=Promise.resolve(null);
  await prune();
  report('complete')
 }catch(err){
  if(!signal.aborted){
   task.abort.abort();
   port.postMessage({error:err.name==='QuotaExceededError'?'storage':'network'})
  }
 }finally{
  clearInterval(pulse);
  if(downloading===task)downloading=null;
  port.close()
 }
}
self.addEventListener('message',e=>{
 if(!e.source?.url?.startsWith(root))return;
 if(e.data?.action==='pause'&&downloading?.id===e.source.id){
  downloading.abort.abort();downloading=null
 }
 if(e.ports[0]&&['download','inspect'].includes(e.data?.action))e.waitUntil(pack(e,e.ports[0]))
});
// On first visit the page was loaded before the worker took control. Seed
// from the browser's HTTP cache, without downloading the whole game again.
self.addEventListener('message',e=>{
 if(!e.source?.url?.startsWith(root)||e.data?.v!==version||!Array.isArray(e.data.urls))return;
 e.waitUntil((async()=>{
  const cache=await caches.open(name);
  for(const url of e.data.urls.slice(0,80)){
   if(typeof url!=='string')continue;
   const k=key(url);
   if(!k||pending.has(k)||await cache.match(root+k))continue;
   pending.set(k,true);
   try{
    const res=await fetch(url,{mode:'same-origin',cache:'only-if-cached',priority:'low'});
    if(res.ok&&res.status===200&&!res.redirected)await save(cache,k,res)
   }catch{}finally{pending.delete(k)}
  }
 })())
})
