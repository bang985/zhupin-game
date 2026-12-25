/* Optional two-seat transport. No socket is opened until duelRelay is called.
   MQTT 3.1.1, clean session, QoS 0, no retained publications. */
(() => {
  'use strict';
  const url = 'wss://broker.emqx.io:8084/mqtt';
  const limit = 65536;
  const bytes = (...values) => Uint8Array.of(...values);
  function cat(...parts) {
    const result = new Uint8Array(parts.reduce((n,p) => n + p.length,0));
    let at = 0;
    for (const part of parts) { result.set(part,at); at += part.length }
    return result;
  }
  function field(value) { return cat(bytes(value.length >> 8,value.length),value) }
  function packet(op,body) {
    const header = [op];
    let n = body.length;
    do {
      const digit = n % 128;
      n = Math.floor(n / 128);
      header.push(digit | (n ? 128 : 0));
    } while (n);
    return cat(Uint8Array.from(header),body);
  }
  function hex(buf) { return Array.from(buf,b => ('0'+b.toString(16)).slice(-2)).join('') }

  window.duelRelay = function duelRelay(code,host,onReady,onData,onStatus) {
    let stopped = false, current = null, retry = null, tries = 0;
    let enc,dec,key,outTopic,inTopic;
    function notify(callback,...args) {
      if (!stopped && typeof callback === 'function') {
        try { callback(...args) } catch (e) { console.error('duel callback',e) }
      }
    }
    function active(c) { return !!c && !stopped && c === current }
    function drop(c) {
      if (!c) return;
      clearTimeout(c.deadline);
      clearInterval(c.ping);
      if (c.ws) {
        c.ws.onopen = c.ws.onmessage = c.ws.onerror = c.ws.onclose = null;
        try { c.ws.close() } catch (_) {}
      }
    }
    function lost(c) {
      if (!active(c)) return;
      current = null;
      drop(c);
      retry = setTimeout(open,Math.min(8000,800*Math.pow(2,Math.min(tries++,4)))+Math.random()*350);
      notify(onStatus,'lost');
    }
    function close() {
      stopped = true;
      clearTimeout(retry);
      drop(current);
      current = null;
    }
    function write(c,b) {
      if (!active(c) || c.ws.readyState !== 1) return;
      try { c.ws.send(b) } catch (_) { lost(c) }
    }
    function send(obj) {
      const c = current;
      if (!active(c) || !c.ready || c.ws.readyState!==1 || c.sending>=32 ||
          c.ws.bufferedAmount>2*limit || !obj || typeof obj!=='object') return false;
      let msg;
      try { msg = enc.encode(JSON.stringify(obj)) } catch (_) { return false }
      if (!msg.length || msg.length > limit) return false;
      c.sending++;
      // Serialize asynchronous encryption to preserve the original send order.
      c.tx = c.tx.then(async () => {
        if (!active(c)) return;
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const data = await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:outTopic},key,msg);
        write(c,packet(0x30,cat(outTopic,iv,new Uint8Array(data))));
      }).catch(() => lost(c)).then(() => { c.sending-- });
      return true;
    }
    function receive(c,payload) {
      if (payload.length<=28 || payload.length>limit+28 || c.receiving>=64) return;
      c.receiving++;
      c.rx = c.rx.then(async () => {
        if (!active(c)) return;
        const plain = await crypto.subtle.decrypt(
          {name:'AES-GCM',iv:payload.subarray(0,12),additionalData:inTopic},key,payload.subarray(12));
        const obj = JSON.parse(dec.decode(plain));
        if (active(c) && obj && typeof obj==='object') notify(onData,obj);
      }).catch(() => { /* Ignore unauthenticated or malformed messages. */ })
        .then(() => { c.receiving-- });
    }
    function handle(c,op,body) {
      if (op===0x20 && !c.subscribed) {
        if (body.length!==2 || body[0]!==0 || body[1]!==0) return lost(c);
        c.subscribed = true;
        write(c,packet(0x82,cat(bytes(0,1),inTopic,bytes(0))));
      } else if (op===0x90 && c.subscribed && !c.ready) {
        if (body.length!==3 || body[0]!==0 || body[1]!==1 || body[2]!==0) return lost(c);
        c.ready = true;
        tries = 0;
        clearTimeout(c.deadline);
        c.ping = setInterval(() => {
          if (c.waiting) return lost(c);
          c.waiting = true;
          write(c,bytes(0xc0,0));
        },14000);
        notify(onReady);
      } else if (op===0xd0 && !body.length) {
        c.waiting = false;
      } else if (op===0x30 && c.ready && body.length>inTopic.length+28) {
        for (let i=0;i<inTopic.length;i++) if (body[i]!==inTopic[i]) return;
        receive(c,body.slice(inTopic.length));
      }
    }
    function parse(c,buf) {
      if (!active(c)) return;
      if (buf.byteLength>4*limit) return lost(c);
      const data = cat(c.tail,new Uint8Array(buf));
      let offset = 0;
      while (offset<data.length && active(c)) {
        let n=0,scale=1,b,at=offset+1;
        do {
          if (at===data.length) { c.tail=data.slice(offset); return }
          b=data[at++];
          n+=(b & 127)*scale;
          if (scale>=2097152 || n>limit+160) return lost(c);
          scale*=128;
        } while (b & 128);
        if (data.length<at+n) break;
        handle(c,data[offset],data.subarray(at,at+n));
        offset=at+n;
      }
      c.tail=data.slice(offset);
    }
    function open() {
      if (stopped) return;
      const c = current = {ready:false,subscribed:false,tail:bytes(),tx:Promise.resolve(),
        rx:Promise.resolve(),sending:0,receiving:0};
      try {
        const ws = c.ws = new WebSocket(url,'mqtt');
        ws.binaryType='arraybuffer';
        c.deadline=setTimeout(() => lost(c),12000);
        ws.onopen=() => {
          const id='zp'+hex(crypto.getRandomValues(new Uint8Array(10)));
          write(c,packet(0x10,cat(field(enc.encode('MQTT')),bytes(4,2,0,45),field(enc.encode(id)))));
        };
        ws.onerror=ws.onclose=() => lost(c);
        ws.onmessage=e => parse(c,e.data);
      } catch (_) { lost(c) }
    }
    async function init() {
      if (typeof code!=='string' || !/^[A-Za-z0-9]{8}$/.test(code)) throw Error('房间码无效');
      enc=new TextEncoder();
      dec=new TextDecoder();
      const secret=await crypto.subtle.importKey('raw',enc.encode(code),'PBKDF2',false,['deriveBits']);
      // Distinct key material for the opaque route and for authenticated data.
      const material=new Uint8Array(await crypto.subtle.deriveBits({
        name:'PBKDF2',hash:'SHA-256',iterations:120000,salt:enc.encode('zhupin-duel/room/v1')
      },secret,512));
      key=await crypto.subtle.importKey('raw',material.slice(32),'AES-GCM',false,['encrypt','decrypt']);
      const prefix='zhupin-duel/v1/'+hex(material.subarray(0,32))+'/';
      material.fill(0);
      outTopic=field(enc.encode(prefix+(host?'1':'2')));
      inTopic=field(enc.encode(prefix+(host?'2':'1')));
      open();
    }
    init().catch(() => Promise.resolve().then(() => notify(onStatus,'lost')));
    return {send,close};
  };
})();
