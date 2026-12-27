/* One public signalling ID per direct room. No media tracks, chat or accounts. */
(function(){
'use strict';
const digits='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
function random(n){
 const bytes=crypto.getRandomValues(new Uint8Array(n));
 return Array.from(bytes,b=>digits[b%32]).join('')
}
window.roomCode=relay=>(relay?'R':'D')+random(7);
window.duelLink=function(code,host,status,receive){
 const relay=code[0]==='R',name='zpc7-'+code.toLowerCase();
 let closed=false,peer=null,conn=null,bridge=null,timer=0,up=false,connecting=false;
 const mine=random(14), all=new Set(), lanes=new Map(), routes=new Map();
 function ready(flag){if(closed)return;up=flag;status(flag?'online':'lost')}
 // Inspect only the selected path. Gathering a relay candidate alone does
 // not mean TURN is in use. Keep a boolean, never candidate reports or IPs.
 function watchPath(c){
  const pc=c.peerConnection;
  if(typeof pc?.getStats!=='function'||routes.has(c))return;
  const ice=pc.sctp?.transport?.iceTransport;
  let seq=0;
  async function inspect(){
   if(closed||!c.open||!routes.has(c))return;
   const request=++seq;
   try{
    const stats=await pc.getStats();
    if(request!==seq||closed||!c.open||!routes.has(c))return;
    let pair;
    stats.forEach(report=>{
     if(report.type==='transport'&&report.selectedCandidatePairId)pair=stats.get(report.selectedCandidatePairId);
     else if(!pair&&report.type==='candidate-pair'&&report.selected===true)pair=report
    });
    route.turn=pair?.type==='candidate-pair'&&(
     stats.get(pair.localCandidateId)?.candidateType==='relay'||
     stats.get(pair.remoteCandidateId)?.candidateType==='relay')
   }catch{if(request===seq)route.turn=false}
  }
  const first=setTimeout(inspect,1000),second=setTimeout(inspect,5000);
  const route={turn:false,stop(){
   ++seq;clearTimeout(first);clearTimeout(second);
   ice?.removeEventListener?.('selectedcandidatepairchange',inspect);
   pc.removeEventListener?.('iceconnectionstatechange',inspect);
   routes.delete(c)
  }};
  routes.set(c,route);
  ice?.addEventListener?.('selectedcandidatepairchange',inspect);
  pc.addEventListener?.('iceconnectionstatechange',inspect)
 }
 // The first snapshot, result, room membership and heartbeats stay reliable.
 // All subsequent inputs carry cumulative button counts. Each snapshot stands
 // alone and the receiver rejects older sequence numbers in either direction.
 const transient=data=>data.k==='input'||data.k==='frame'&&data.n>1&&data.game?.win===-1;
 function available(l,now){
  // Switch back before the game would display its reconnect overlay.
  return l&&l.dc?.readyState==='open'&&now-l.confirmed<2350
 }
 function probe(l,now){
  if(!l?.remote||l.dc?.readyState!=='open'||now-l.ping<640||l.dc.bufferedAmount>4096)return;
  l.ping=now;
  try{l.dc.send('?')}catch{l.confirmed=-Infinity}
 }
 function stopLane(c){
  const l=lanes.get(c);
  lanes.delete(c);
  if(!l)return;
  l.latest=null;
  l.channel?.removeEventListener?.('bufferedamountlow',l.flush);
  if(!l.dc)return;
  l.dc.onmessage=l.dc.onopen=l.dc.onclose=l.dc.onerror=null;
  try{l.dc.close()}catch{}
 }
 // Keep a single replaceable sample while SCTP drains. Retrying whole queues
 // of snapshots makes a slow connection progressively further behind.
 function deferLatest(l,c,dc,packet,now,limit){
  if(!l||!dc?.addEventListener)return;
  if(l.channel!==dc){
   l.channel?.removeEventListener?.('bufferedamountlow',l.flush);
   l.channel=dc;
   dc.bufferedAmountLowThreshold=limit>>1;
   l.flush=()=>{
    const queued=l.latest;l.latest=null;
    const time=performance.now();
    if(!queued||closed||!c.open||dc.readyState!=='open'||time-queued.at>120||dc.bufferedAmount>limit)return;
    if(dc===l.dc&&!available(l,time))return;
    try{
     if(dc===l.dc)dc.send(queued.body);
     else c.send(JSON.parse(queued.body))
    }catch{}
   };
   dc.addEventListener('bufferedamountlow',l.flush)
  }
  // Freeze the payload now. The next simulation tick mutates the live game.
  l.latest={body:JSON.stringify(packet),at:now}
 }
 // Reserve one negotiated SCTP stream on the existing connection. Using the
 // same ID at both ends avoids replacing PeerJS's primary ondatachannel.
 // Exchange a reliable ready notification before the first datagram. Require
 // a two-way echo to switch; a missing or stalled stream falls back per peer.
 function startLane(c){
  const l=lanes.get(c),pc=c.peerConnection;
  if(!l||!pc?.createDataChannel||c.dataChannel?.id===2)return;
  try{
   const dc=l.dc=pc.createDataChannel('433-state',{negotiated:true,id:2,ordered:false,maxRetransmits:0});
   const open=()=>{
    if(closed||!c.open||l.sent)return;
    try{c.send({stateLane:21});l.sent=true;probe(l,performance.now())}catch{stopLane(c)}
   };
   dc.onopen=open;
   dc.onmessage=({data})=>{
    if(closed||!c.open||typeof data!=='string'||data.length>65536)return;
    if(data==='?'){
     if(dc.readyState==='open'&&dc.bufferedAmount<=4096)try{dc.send('!')}catch{}
     return
    }
    if(data==='!'){l.confirmed=performance.now();return}
    if(!c.sender)return;
    let packet;
    try{packet=JSON.parse(data)}catch{return}
    if(packet?.data&&transient(packet.data))parse(packet,c)
   };
   dc.onclose=dc.onerror=()=>stopLane(c);
   if(dc.readyState==='open')open()
  }catch{stopLane(c)}
 }
 function transmit(data,recipient,peers){
  if(closed)return;
  const packet={v:7,from:mine,to:recipient||'',data};
  if(relay){if(up&&bridge)bridge.send(packet);return}
  const live=transient(data),now=performance.now();
  let body;
  for(const c of all){
   if(!c.open||recipient&&c.sender!==recipient||peers&&!peers.includes(c.sender))continue;
   const l=lanes.get(c);
   if(l&&(live||data.k==='frame'||data.k==='bye'))l.latest=null;
   probe(l,now);
   if(live){
    // Omit stale work instead of sending the backlog over the control lane.
    const limit=data.k==='input'?768:4096;
    if(available(l,now)){
     if(l.dc.bufferedAmount>limit){deferLatest(l,c,l.dc,packet,now,limit);continue}
     try{body=body||JSON.stringify(packet);l.dc.send(body);continue}
     catch{stopLane(c)}
    }
    if(c.dataChannel?.bufferedAmount>limit*2){deferLatest(l,c,c.dataChannel,packet,now,limit*2);continue}
   }
   try{c.send(packet)}catch{}
  }
 }
 function parse(m,c){
  if(closed||!m||m.v!==7||typeof m.from!=='string'||m.from.length!==14||m.from===mine||!m.data||typeof m.data.k!=='string'||m.to&&m.to!==mine)return;
  if(c){if(c.sender&&c.sender!==m.from)return;c.sender=m.from}
  receive(m.data,m.from)
 }
 function monitor(c){
  if(closed||all.size>=10){c.close();return}
  all.add(c);
  const l={remote:false,ping:-Infinity,confirmed:-Infinity};
  lanes.set(c,l);
  const expire=setTimeout(()=>{if(!c.open)drop()},9200);
  let dead=false;
  function drop(){
   if(dead)return;dead=true;clearTimeout(expire);all.delete(c);stopLane(c);routes.get(c)?.stop();
   try{c.close()}catch{}
   if(!host&&c===conn){conn=null;connecting=false;ready(false);later(1150)}
  }
  c.on('open',()=>{
   if(dead||closed)return;
   clearTimeout(expire);startLane(c);
   try{watchPath(c)}catch{}
   if(!host){connecting=false;ready(true)}
  });
  c.on('data',m=>{
   if(dead||closed)return;
   if(m?.stateLane===21){l.remote=true;probe(l,performance.now());return}
   parse(m,c)
  });
  c.on('close',drop);c.on('error',drop)
 }
 function dial(){
  if(closed||host||connecting||!peer||!peer.open||conn&&conn.open)return;
  connecting=true;
  try{conn=peer.connect(name,{serialization:'json',reliable:true});monitor(conn)}
  catch{connecting=false;later(1600)}
 }
 function later(ms){
  if(closed)return;clearTimeout(timer);
  timer=setTimeout(()=>{
   if(!peer||peer.destroyed)openPeer();
   else if(peer.disconnected){try{peer.reconnect()}catch{later(1950)}}
   else dial()
  },ms)
 }
 function openPeer(){
  if(closed)return;
  if(!window.Peer||!window.RTCPeerConnection){status('unsupported');return}
  let p;
  try{
   const cfg=window.peerjs.util.defaultConfig;
   const config={...cfg,iceServers:[{urls:'stun:stun.cloudflare.com:3478'},...cfg.iceServers]};
   p=peer=new Peer(host?name:'zpc7-p-'+random(15).toLowerCase(),{secure:true,config,debug:0})
  }catch(e){status('unsupported');return}
  function active(){return peer===p&&!closed}
  p.on('open',()=>{if(!active())return;if(host)ready(true);else dial()});
  p.on('connection',c=>{if(!active()||!host){c.close();return}monitor(c)});
  p.on('disconnected',()=>{if(!active())return;if(!all.size)ready(false);later(1250)});
  p.on('close',()=>{if(!active())return;ready(false);later(1650)});
  p.on('error',e=>{
   if(!active())return;
   if(e.type==='peer-unavailable'){status('missing');if(conn&&!conn.open){all.delete(conn);stopLane(conn);routes.get(conn)?.stop();try{conn.close()}catch{}conn=null}connecting=false;later(2700)}
   else if(e.type==='unavailable-id'){status('occupied');later(2500)}
   else if(e.type==='browser-incompatible'){status('unsupported')}
   else if(!up||!all.size){ready(false);later(2300)}
  })
 }
 if(relay){
  if(!window.duelRelay||!crypto.subtle)setTimeout(()=>status('unsupported'),0);
  else bridge=window.duelRelay(code,host,()=>ready(true),m=>parse(m,null),()=>ready(false))
 }else timer=setTimeout(openPeer,1);
 return {send:transmit,id:mine,relay,code,host,get online(){return up},
  get fastPeers(){
   let n=0;const now=performance.now();
   for(const c of all)if(c.open&&available(lanes.get(c),now))n++;
   return n
  },
  get turnPeers(){
   let n=0;
   for(const c of all)if(c.open&&routes.get(c)?.turn)n++;
   return n
  },
  close(){closed=true;clearTimeout(timer);if(bridge)bridge.close();for(const c of all){stopLane(c);routes.get(c)?.stop();try{c.close()}catch{}}all.clear();if(peer)peer.destroy()}
 }
}
})();
