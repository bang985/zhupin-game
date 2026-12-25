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
 const mine=random(14), all=new Set();
 function ready(flag){if(closed)return;up=flag;status(flag?'online':'lost')}
 function transmit(data,recipient,peers){
  if(closed)return;
  let packet={v:7,from:mine,to:recipient||'',data};
  if(relay){if(up&&bridge)bridge.send(packet);return}
  for(const c of all){
   if(!c.open||recipient&&c.sender!==recipient||peers&&!peers.includes(c.sender))continue;
   if(c.dataChannel&&c.dataChannel.bufferedAmount>48000&&data.k==='frame'&&data.game.win<0)continue;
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
  const expire=setTimeout(()=>{if(!c.open)drop()},9200);
  let dead=false;
  function drop(){
   if(dead)return;dead=true;clearTimeout(expire);all.delete(c);
   try{c.close()}catch{}
   if(!host&&c===conn){conn=null;connecting=false;ready(false);later(1150)}
  }
  c.on('open',()=>{if(dead||closed)return;clearTimeout(expire);if(!host){connecting=false;ready(true)}});
  c.on('data',m=>parse(m,c));c.on('close',drop);c.on('error',drop)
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
   if(e.type==='peer-unavailable'){status('missing');if(conn&&!conn.open){all.delete(conn);try{conn.close()}catch{}conn=null}connecting=false;later(2700)}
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
  close(){closed=true;clearTimeout(timer);if(bridge)bridge.close();for(const c of all)try{c.close()}catch{}all.clear();if(peer)peer.destroy()}
 }
}
})();
