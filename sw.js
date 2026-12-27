'use strict';
// Cache only shipped files within this game's own Pages directory. Requests
// for signalling and online matches never pass through this cache.
const files={"index.html":"26","duel/index.html":"26","duel/duel.css":"25","duel/gym-web.js":"26","duel/fight.js":"25","duel/arena.js":"25","duel/badges.js":"25","duel/qrcode-generator.js":"","duel/peerjs.js":"","duel/relay.js":"7","duel/link.js":"25","duel/duel.js":"26","app-192.png":"","app-512.png":"","cover-13.webp":"","gym-9.webp":"","manifest.webmanifest":"","mobile-6.webp":"","newskills-6.webp":"","newstages-6.webp":"","skills-6.webp":"","sprites-6.webp":"","stages-6.webp":"","title-6.webp":"","duel/axis-12.webp":"","duel/doctor-11.webp":"","duel/goat-11.webp":"","duel/moves-16-0.webp":"","duel/moves-16-1.webp":"","duel/moves-16-2.webp":"","duel/moves-16-3.webp":"","duel/moves-16-4.webp":"","duel/moves-16-5.webp":"","duel/p-0707b2ad9b812a.jpg":"","duel/p-22d07d81a067da.png":"","duel/p-3086984fefd886.jpg":"","duel/p-326f570abd44da.jpg":"","duel/p-336d7842e5b650.jpg":"","duel/p-3a8d0af6d8720c.png":"","duel/p-3b41249d4f9bde.png":"","duel/p-678d4d7b6a47ce.png":"","duel/p-6cb8ce244b67ec.png":"","duel/p-6f756b9bd72625.png":"","duel/p-767f8e0a3e2365.jpg":"","duel/p-785bc9fdcfe50a.png":"","duel/p-8cd7d816f3905f.png":"","duel/p-96c92d3dabfe7d.png":"","duel/p-ad0fc808c489b5.jpg":"","duel/p-b49d539e923481.png":"","duel/p-b8ed76605145a1.png":"","duel/p-c8ee317d84025a.webp":"","duel/p-d1b3ecda55779d.png":"","duel/p-d33863f01038cb.png":"","duel/p-d37fcbcf0f0ec6.png":"","duel/p-d5aa2bf9e280ca.png":"","duel/p-da3153bad2edd5.png":"","duel/p-ea31e01a978262.png":"","duel/p-f4a0b70d9e7c5f.png":"","duel/p-ffb51da89923cd.png":"","duel/spirit-12.webp":"","duel/stride-17-0.webp":"","duel/stride-17-1.webp":"","duel/stride-17-2.webp":"","duel/stride-17-3.webp":"","duel/stride-17-4.webp":"","duel/stride-17-5.webp":""},version='26';
const root=self.registration.scope,prefix='433-web-'+new URL(root).pathname+'-',name=prefix+'109cd0f79a35cd';
const pending=new Map();
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==name)await caches.delete(id)
})()));
function key(url){
 if(!url.startsWith(root))return;
 const u=new URL(url);
 let k=u.pathname.slice(new URL(root).pathname.length);
 if(!k||k.endsWith('/'))k+='index.html';
 if(!Object.prototype.hasOwnProperty.call(files,k))return;
 if(u.searchParams.has('v')&&u.searchParams.get('v')!==files[k])return;
 return k
}
async function get(req,k,e){
 const cache=await caches.open(name),id=root+k;
 const hit=await cache.match(id);
 if(hit)return hit;
 // A miss stays on the critical path only until response headers arrive.
 const res=await fetch(req);
 if(res.ok&&!res.redirected&&res.type==='basic'&&res.status===200){
  const copy=res.clone();
  e.waitUntil(save(cache,k,copy).catch(()=>{}))
 }
 return res
}
async function save(cache,k,res){
 if(k.endsWith('.html')&&!(await res.clone().text()).includes('name="433-release" content="'+version+'"'))return;
 await cache.put(root+k,res)
}
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||req.headers.has('Range')||req.cache==='reload'||req.cache==='no-store')return;
 const k=key(req.url);if(!k)return;
 e.respondWith(get(req,k,e).catch(()=>fetch(req)))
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
