(function(){
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), clock=()=>performance.now();
const H=Fight.heroes,S=Fight.seals,icons=[['punch','plane','rush','bolt'],['punch','soup','hook','pot'],['punch','dumbbell','drive','vortex']],scrolls=['armor','scatter','wind'];
const validHero=id=>Number.isInteger(id)&&id>=0&&id<H.length;
const stamp=()=>Math.random().toString(36).slice(2,12);
const imgs={},zero=()=>({x:0,y:0,hit:[false,false,false,false,false,false]});
let room=null,mode='lobby',game=null,hero=0,seal=0,slot=0,me=0,them=1,ready=false,op=null,round=0;
let lastView=0,lastPacket=0,frameNo=0,muted=false,started=0,loading=true;
let other=zero(),theirs=zero(),pulses=[0,0,0,0,0,0],received=[0,0,0,0,0,0],lastInput=0;
let picked=false,paused=false,didEnd=false,sentAt=0,timerMsg=0,rtt=0,snd=null;
let alive=0,opId='',nonce='',stepLeft=0,lead=0;
const arena=$('#arena'),canvas=$('#field'),ctx=canvas.getContext('2d',{alpha:false});
const objKey=(h,k)=>k<4?icons[h][k]:k===4?scrolls[seal]:'sub';
function sound(t){
 if(muted||!snd||snd.state!=='running')return;
 try{
 const [a,b,d,v]=({hit:[155,45,.095,.17],cast:[470,103,.145,.12],charge:[271,920,.17,.09],sub:[1340,210,.12,.09],ok:[390,880,.09,.08],ko:[495,83,.38,.15]})[t];
 const c=snd,r=c.currentTime,o=c.createOscillator(),g=c.createGain();
 o.type=t==='hit'?'triangle':'sine';o.frequency.setValueAtTime(a,r);o.frequency.exponentialRampToValueAtTime(b,r+d);
 g.gain.setValueAtTime(v,r);g.gain.exponentialRampToValueAtTime(.0001,r+d);
 o.connect(g);g.connect(c.destination);o.start();o.stop(r+d+.01)
 }catch{}
}
function enableSound(){try{if(!snd)snd=new(window.AudioContext||window.webkitAudioContext)();if(snd.state!=='running')snd.resume().catch(()=>{})}catch{}}
document.addEventListener('pointerdown',enableSound,true);
function toast(t){clearTimeout(timerMsg);$('#toast').textContent=t;$('#toast').hidden=false;timerMsg=setTimeout(()=>$('#toast').hidden=true,2350)}
function modal(content,fn){
 $('#dialog').innerHTML=content;$('#dialog').scrollTop=0;$('#overlay').hidden=false;
 $('#dialog').onclick=e=>{const el=e.target.closest('[data-do]');if(!el)return;const cmd=el.dataset.do;if(cmd==='copy')return copyInvite();closeModal();if(fn)fn(cmd)}
}
function closeModal(){$('#overlay').hidden=true;$('#dialog').innerHTML=''}
const action=(k,t,main=false)=>'<button class="'+(main?'hot':'lite')+'" data-do="'+k+'">'+t+'</button>';
let backup=false;
$('#more').onclick=()=>{
 modal('<h3>连接设置</h3><p>默认与好友直连，会向对手共享网络地址。只把邀请发给熟人。</p><label id="line"><input id="relay" type="checkbox" '+(backup?'checked':'')+'>下次建房使用备用线路</label><p>直连失败时，房主可改用备用线路建房。对局数据经加密后由公共测试服务中转，延迟可能更高。</p>'+action('close','完成',true));
 $('#relay').onchange=()=>{backup=$('#relay').checked;$('#create').textContent=backup?'创建备用房间':'创建房间'}
};
function openPicker(){
 if(ready)return toast('取消准备后可以更换角色和秘卷');
 if(room&&!game)$('#picker').hidden=false
}
$('#members').onclick=e=>{if(e.target.closest('#loadout'))openPicker()};
$('#confirmPick').onclick=()=>{$('#picker').hidden=true};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode==='lobby'){$('#picker').hidden=true;closeModal()}});
$('#help').onclick=()=>modal('<h3>天台对决</h3><p>两人准备后开始。每局 60 秒，率先击倒对手获胜。时间到，血量高的一方赢，同血量平局。</p><p>左手摇杆可上下走位，右手按住普攻三连击。前两拳打中后能接技能。连击过长会减伤，连续受控会触发保护。</p><p><b>替身</b> 受击时按亮起的替身键，闪到对手身后，短暂无敌。冷却 15 秒，独立于秘卷。</p><p>电脑用 WASD 走位，J 普攻，K / L / U 出招，I 秘卷，O 替身。手机横握游玩，战斗中切后台会暂停。</p>'+action('ok','知道了',true));
function skills(){
 const a=H[hero].skills[slot];$('#skillText').textContent=(a.short?a.name+'　':'')+a.desc+(slot?' · '+a.cd+' 秒冷却':'');
 $$('[data-skill]').forEach((e,i)=>e.classList.toggle('chosen',slot===i))
}
function roster(){
 $$('[data-hero]').forEach((e,i)=>{e.classList.toggle('selected',hero===i);e.setAttribute('aria-pressed',String(hero===i))});
 $('#abilities').innerHTML=H[hero].skills.map((a,k)=>'<button data-skill="'+k+'" aria-label="'+a.name+'"><i>'+duelIcon(icons[hero][k])+'</i>'+(a.short||a.name)+'</button>').join('');
 $('#seals').innerHTML=S.map((a,k)=>'<button data-seal="'+k+'" class="'+(k===seal?'chosen':'')+'"><i>'+duelIcon(scrolls[k])+'</i>'+a.name+'</button>').join('');
 $('#sealText').textContent=S[seal].desc+' · '+S[seal].cd+' 秒冷却';
 $('#roleText').textContent=['远近连招，落雷收尾','拉近对手，封锁走位','哑铃重砸，冲拳追击'][hero];skills()
}
$('.roster').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.skill!==undefined){slot=+b.dataset.skill;skills();return}
 if(ready)return toast('取消准备后可以更换角色和秘卷');
 if(b.dataset.hero!==undefined){hero=+b.dataset.hero;slot=1;picked=true}
 if(b.dataset.seal!==undefined)seal=+b.dataset.seal;
 roster();updateRoom();sync();sound('ok')
};
const readCode=v=>v.trim().toUpperCase().replace(/[\s-]/g,'');
const valid=c=>/^[DR][23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{7}$/.test(c);
function invite(){return location.origin+location.pathname+'?v=9#'+room.code}
function showQR(){
 const qr=qrcode(0,'M');qr.addData(invite());qr.make();
 modal('<h3>邀请好友</h3><div id="square">'+qr.createSvgTag(5,20)+'</div><p>房间码　<b>'+room.code+'</b></p><div class="buttons">'+action('close','关闭')+action('copy','复制邀请',true)+'</div>')
}
async function copyInvite(){
 const url=invite();
 try{await navigator.clipboard.writeText(url);toast('邀请链接已复制，发给好友即可加入')}
 catch{const t=document.createElement('textarea');t.value=url;document.body.appendChild(t);t.select();
 let ok=false;try{ok=document.execCommand('copy')}catch{}t.remove();
 if(ok)toast('邀请链接已复制');else{modal('<h3>长按复制链接</h3><input readonly id="urlbox">'+action('close','关闭'));$('#urlbox').value=url;$('#urlbox').select()}}
}
$('#qr').onclick=showQR;$('#copy').onclick=copyInvite;
$('#create').onclick=()=>connect(roomCode(backup),true);
$('#join').onsubmit=e=>{e.preventDefault();const c=readCode($('#code').value);$('#code').blur();if(valid(c))connect(c,false);else $('#err').textContent='请输入以 D 或 R 开头的 8 位房间码'};
$('#code').oninput=()=>{$('#err').textContent=''};
$('#switchLink').onclick=()=>{
 if(!room)return;
 if(!me){leave();connect(roomCode(true),true);toast('已新建备用房，请把新链接发给好友')}
 else {leave();$('#err').textContent='请让房主改用备用线路，再用新房间码加入'}
};
$('#leave').onclick=()=>leave();
$('#ready').onclick=()=>{if(!room||!room.online||loading)return;ready=!ready;sync();updateRoom();if(!me)tryStart();sound('ok')};
let label='';
function setStatus(a){
 if(a==='online'){label='';sync()}
 else {
 label=({missing:'没找到房间，请核对房间码',occupied:'房间码已占用，请重新创建',unsupported:'浏览器不支持此线路，请换用系统浏览器',lost:'连接中断，正在重试…'})[a]||'连接中…'
 }
 updateRoom()
}
function updateRoom(){
 if(!room)return;
 txt($('#roomId'),room.code);$('#inviteBar').hidden=me===1||!!op;
 txt($('#status'),label||(op?'好友已入房':!room.online?'正在连接…':me?'正在加入房间…':'等待好友加入'));
 $('#status').classList.toggle('online',!!op);
 $('#switchLink').hidden=room.relay||!!op||clock()-started<8200||(!me&&room.online&&clock()-started<30000);
 $('#ready').disabled=loading||!room.online||!!me&&!op;
 txt($('#ready'),loading?'载入角色…':ready?'取消准备':'准备');
 const labels=[{hero,seal,ready},op];if(me)labels.reverse();
 const html=labels.map((p,i)=>{
  if(!p)return '';
  const mine=i===me;
  const name='<span><b>'+(mine?'我':(i+1)+'P')+'</b> '+H[p.hero].name+' · '+S[p.seal].name+'</span>';
  const sub='<small>'+(p.ready?'已准备':mine?'更换角色与秘卷 ›':'未准备')+'</small>';
  return mine?'<button id="loadout" class="member team'+i+'">'+name+sub+'</button>':'<div class="member team'+i+'">'+name+sub+'</div>'
 }).join('');
 if(lastMembers!==html){$('#members').innerHTML=html;lastMembers=html;paintLobby()}
}
function connect(c,host){
 if(room)return;
 mode='lobby';me=host?0:1;them=1-me;started=clock();lastPacket=started;
 if(!picked){hero=me;seal=me;slot=1;roster()}
 opId='';op=null;round=0;nonce=stamp();ready=false;label='';didEnd=false;rtt=0;
 $('#err').textContent='';$('#entry').hidden=true;$('#room').hidden=false;$('.back').hidden=true;$('#leave').hidden=false;
 $('#code').blur();lastMembers='';
 const ref=room=duelLink(c,host,a=>{if(room===ref)setStatus(a)},(m,id)=>{if(room===ref)accept(m,id)});
 updateRoom();
}
function hideGame(){closeModal();releaseAll();arena.hidden=true;$('#lobby').hidden=false;document.body.classList.remove('playing');mode='lobby';game=null;ready=false;paused=false;didEnd=false;updateRoom();paintLobby()}
function leave(msg){
 if(room){const old=room;old.send({k:'bye'},opId);room=null;setTimeout(()=>old.close(),230)}
 hideGame();op=null;opId='';ready=false;label='';$('#room').hidden=true;$('#entry').hidden=false;$('#err').textContent=msg||'';
 $('#picker').hidden=true;$('.back').hidden=false;$('#leave').hidden=true;$('#code').value='';paintLobby();
 if(location.hash)history.replaceState(null,'',location.pathname);
}
function sync(){
 if(!room||!room.online)return;
 alive=clock();
 room.send({k:'seat',hero,seal,ready,round,mode,life:nonce,hidden:document.hidden,time:Date.now()},opId)
}
function accept(m,id){
 if(!room)return;
 if(opId&&opId!==id){if(!me&&m.k==='seat')room.send({k:'full'},id);return}
 if(m.k==='full'&&me){leave('房间已满，请让好友新建房间');return}
 if(m.k==='bye'&&opId===id){
   if(me)return leave('房主已离开，房间已关闭');
   op=null;opId='';hideGame();toast('好友已离开');return
 }
 if(m.k==='seat'){
  if(!validHero(m.hero)||![0,1,2].includes(m.seal)||typeof m.life!=='string'||typeof m.round!=='number')return;
  const first=!op;opId=id;lastPacket=clock();
  if(me&&Number.isFinite(m.time))room.send({k:'pong',time:m.time},id);
  if(me&&mode==='lobby'&&first)round=m.round;
  op={hero:m.hero,seal:m.seal,ready:!!m.ready,hidden:!!m.hidden,round:m.round,mode:m.mode};
  if(me&&mode==='match'&&m.mode==='lobby'&&m.round===round&&!didEnd)hideGame();
  if(first){closeModal();sync();sound('ok')}
  label='';updateRoom();if(!me)tryStart();
  return
 }
 if(!op||id!==opId)return;
 if(!me&&m.k==='pong'){
  const ms=Date.now()-m.time;
  if(ms>=0&&ms<=5000)rtt=Math.round(rtt?.7*rtt+.3*ms:ms);return
 }
 if(!me&&m.k==='input'&&mode==='match'&&m.round===round&&Number.isInteger(m.n)&&m.n>lastInput&&Array.isArray(m.btn)&&m.btn.length===6){
  lastInput=m.n;lastPacket=clock();other.x=+m.x||0;other.y=+m.y||0;other.hit[0]=!!m.a;
  for(let k=0;k<6;k++)if(Number.isInteger(m.btn[k])&&m.btn[k]>received[k]){received[k]=m.btn[k];theirs.hit[k]=true}
  lead=m.at;return
 }
 if(me&&m.k==='frame'&&Number.isInteger(m.round)&&m.round>=round&&m.game&&m.game.p&&m.game.p.length===2&&Array.isArray(m.game.fx)&&Array.isArray(m.game.shots)){
  if(m.round===round&&(mode!=='match'||m.n<=frameNo))return;
  const g=m.game;
  if(![0,1,2,-1].includes(g.win)||!g.p.every(p=>p&&validHero(p.hero)&&[0,1,2].includes(p.seal)&&Array.isArray(p.cd)&&Number.isFinite(p.hp)&&Number.isFinite(p.x)&&Number.isFinite(p.z)))return;
  if(m.round>round)begin(g,m.round);
  if(!game)return;
  frameNo=m.n;lastPacket=clock();
  if(m.at){const dt=Date.now()-m.at;if(dt>=0&&dt<3500)rtt=Math.round(rtt>500||!rtt?dt:.74*rtt+.26*dt)}
  if(game&&game.t>3&&g.win===-1&&g.t>3&&g.p[me].stun<=0&&g.p[me].inv<=0){
   const gap=game.p[me].x-g.p[me].x;
   if(Math.abs(gap)<48){g.p[me].x+=gap*.36;g.p[me].z+=(game.p[me].z-g.p[me].z)*.35}
  }
  game=g;stepLeft=0;other=m.input||zero();lastView=clock();
  if(g.win!==-1)finish(g.win)
 }
}
function tryStart(){
 if(!me&&room&&op&&mode==='lobby'&&ready&&op.ready&&op.round===round&&!op.hidden&&!document.hidden&&clock()-lastPacket<2400){
  begin(Fight.create([{hero,seal},op]),round+1);sendFrame();sync()
 }
}
function begin(s,r){
 game=s;round=r;mode='match';ready=false;op.ready=false;paused=false;didEnd=false;stepLeft=0;lead=0;
 closeModal();$('#picker').hidden=true;$('#toast').hidden=true;$('#lobby').hidden=true;arena.hidden=false;document.body.classList.add('playing');
 pulses.fill(0);received.fill(0);other=zero();theirs=zero();frameNo=lastInput=0;releaseAll();
 hero=s.p[me].hero;seal=s.p[me].seal;
 setupHUD();resize();lastPacket=lastView=clock();sounds=null;draw();sound('charge');if(me){sendInput();sync()}
}
function sendFrame(){
 if(!room||me||!game||!op)return;
 sentAt=clock();room.send({k:'frame',n:++frameNo,at:lead,round,game,input:control()},opId)
}
function sendInput(){
 if(!room||!me||!game||!op||didEnd)return;
 const i=control();sentAt=clock();room.send({k:'input',round,n:++lastInput,x:+i.x.toFixed(2),y:+i.y.toFixed(2),btn:pulses,a:i.hit[0],at:Date.now()},opId)
}
function finish(w){
 if(didEnd)return;didEnd=true;ready=false;releaseAll();sound('ko');
 const txt=w===2?'平分秋色':w===me?'胜利！':'惜败';
 const endRound=round;
 setTimeout(()=>{
 if(!game||round!==endRound||mode!=='match')return;
 modal('<small>第 '+round+' 局　·　'+(game.time<=0?'时间到':'击倒')+'</small><h3>'+txt+'</h3><p>剩余血量　'+H[game.p[0].hero].name+' '+game.p[0].hp+'　/　'+H[game.p[1].hero].name+' '+game.p[1].hp+'</p>'+action('again','再战一局',true)+'<div class="buttons">'+action('pick','更换角色')+action('leave','退出房间')+'</div>',cmd=>{
 if(cmd==='leave')return leave();hideGame();ready=cmd==='again';updateRoom();sync();tryStart();if(cmd==='pick')openPicker()})
 },580)
}

const shell=$('#shell'),scene=$('#scene'),bg=scene.getContext('2d');
let turned=false,designW=0,designH=0,lastMembers='',codeFocus=null;
function paintLobby(){
 if(!designW||game)return;
 const w=designW,h=designH,scale=Math.min(w/844,h/390);
 const d=Math.min(devicePixelRatio||1,2,2200/w);
 scene.width=Math.round(w*d);scene.height=Math.round(h*d);
 bg.setTransform(scene.width/w,0,0,scene.height/h,0,0);
 const floor=room?.69:.77,mid=h*.5;
 const stage=imgs.stages;
 if(stage){
  const sourceH=stage.height/1619;
  bg.drawImage(stage,0,1080*sourceH,stage.width,536*sourceH,0,0,w,h)
 }else{
  const sky=bg.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#0d2459');sky.addColorStop(.6,'#c2688b');sky.addColorStop(1,'#10294d');bg.fillStyle=sky;bg.fillRect(0,0,w,h)
 }
 const cover=bg.createLinearGradient(0,0,w,0);
 for(const [s,cl] of [[0,'#08276549'],[.20,'#040e2a39'],[.39,'#051437cc'],[.61,'#051437cc'],[.8,'#120e2639'],[1,'#4414284a']])cover.addColorStop(s,cl);
 bg.fillStyle=cover;bg.fillRect(0,0,w,h);
 const vignette=bg.createLinearGradient(0,0,0,h);
 vignette.addColorStop(0,'#06112969');vignette.addColorStop(.58,'#06112900');vignette.addColorStop(1,'#060d24ce');bg.fillStyle=vignette;bg.fillRect(0,0,w,h);
 const players=room?(me?[op,{hero}]:[{hero},op]):[{hero:0},{hero:1}];
 const sprite=imgs.sprites;
 const unit=sprite?sprite.width/1774:1,v=sprite?sprite.height/887:1;
 for(let i=0;i<2;i++){
  const p=players[i],model=p?p.hero:i;
  const x=w*(i?.798:.202),y=mid+(floor-.5)*390*scale;
  const h0=scale*(room?191:210);
  bg.save();
  bg.translate(x,y);
  const light=bg.createRadialGradient(0,-h0*.38,0,0,-h0*.34,h0*.77);
  light.addColorStop(0,i?'#fc41248c':'#00afffb5');light.addColorStop(1,'rgba(8,18,39,0)');bg.fillStyle=light;bg.fillRect(-h0,-h0*1.16,h0*2,1.6*h0);
  bg.beginPath();bg.ellipse(0,3*scale,h0*.42,h0*.066,0,0,Math.PI*2);bg.fillStyle='#03081cbf';bg.fill();bg.strokeStyle=i?'#ff7957':'#70ebff';bg.lineWidth=1.5*scale;bg.stroke();
  if(model===2){
   if(imgs.gym)Gym.draw(bg,imgs.gym,0,0,0,h0,i?-1:1,0,1);
   bg.restore();continue
  }
  if(!sprite){bg.restore();continue}
  const [sx,sy,sw,sh,px,py]=model?[81,446,256,441,208,880]:[28,6,333,431,197,431];
  const k=h0/sh;
  bg.scale(k*(model===i?1:-1),k);
  if(!p)bg.globalAlpha=.24;
  bg.drawImage(sprite,sx*unit,sy*v,sw*unit,sh*v,sx-px,sy-py,sw,sh);
  bg.restore()
 }
}
function point(x,y){
 const box=shell.getBoundingClientRect();
 return turned?{x:y-box.top,y:box.right-x}:{x:x-box.left,y:y-box.top}
}
function localBox(el){
 const r=el.getBoundingClientRect();
 const a=point(r.left,r.top),b=point(r.right,r.bottom);
 return {left:Math.min(a.x,b.x),right:Math.max(a.x,b.x),top:Math.min(a.y,b.y),bottom:Math.max(a.y,b.y),width:Math.abs(a.x-b.x),height:Math.abs(a.y-b.y)}
}
function resize(){
 const viewport=window.visualViewport;
 const w=Math.round(viewport&&viewport.width||innerWidth),h=Math.round(viewport&&viewport.height||innerHeight);
 if(!w||!h)return;
 const typing=codeFocus&&!room&&document.activeElement===$('#code')&&h<codeFocus.h*.82&&Math.abs(w-codeFocus.w)<90;
 turned=typing?codeFocus.turned:h>w;
 designW=turned?h:w;designH=turned?w:h;
 const unit=Math.min(designW/844,designH/390);
 shell.classList.toggle('turned',turned);shell.classList.toggle('typing',!!typing);
 shell.style.width=designW+'px';shell.style.height=designH+'px';
 shell.style.left=(w*.5+(viewport?viewport.offsetLeft:0))+'px';
 shell.style.top=(h*.5+(viewport?viewport.offsetTop:0))+'px';
 shell.style.setProperty('--s',unit+'px');
 shell.style.setProperty('--space',designH+'px');
 if(!game){paintLobby();return}
 const ah=Math.min(designH,designW*.65);
 arena.style.height=ah+'px';arena.style.setProperty('--u',Math.min(designW/1280,ah/670)+'px');
 const factor=Math.min(devicePixelRatio||1,2,1900/designW);
 canvas.width=Math.max(1,Math.round(canvas.clientWidth*factor));canvas.height=Math.max(1,Math.round(canvas.clientHeight*factor));
 ctx.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0);ctx.lineJoin='round';ctx.lineCap='round';releaseAll()
}
$('#code').onfocus=()=>{codeFocus={turned,h:innerHeight,w:innerWidth}};
$('#code').onblur=()=>{codeFocus=null;requestAnimationFrame(resize)};
window.addEventListener('resize',resize);
window.addEventListener('orientationchange',()=>setTimeout(resize,220));
if(window.visualViewport){
 visualViewport.addEventListener('resize',resize);
 visualViewport.addEventListener('scroll',()=>{if(codeFocus)resize()})
}

const physical=new Set(),fingers=new Map(),tap=zero(),keyList=['KeyJ','KeyK','KeyL','KeyU','KeyI','KeyO'];
let joy={id:null,x:0,y:0},sounds=null,hintTimer=0,oldTimer=0,stickBtn=$('#stick'),lastMove=0;
function held(k){return physical.has(keyList[k])||Array.from(fingers.values()).includes(k)}
function control(){
 const axis=(a,b)=>Number(physical.has(a))-Number(physical.has(b));
 return {x:axis('KeyD','KeyA')||axis('ArrowRight','ArrowLeft')||joy.x,y:axis('KeyS','KeyW')||axis('ArrowDown','ArrowUp')||joy.y,hit:[held(0),false,false,false,false,false]}
}
function stopStick(){
 joy={id:null,x:0,y:0};stickBtn.style.left=stickBtn.style.top='';stickBtn.firstElementChild.style.transform=''
}
function releaseAll(){physical.clear();fingers.clear();tap.hit.fill(false);stopStick();$$('#moves button').forEach(e=>e.classList.remove('pressed'))}
function hint(text){
 const el=$('#hint');el.hidden=false;el.textContent=text;clearTimeout(hintTimer);hintTimer=setTimeout(()=>el.hidden=true,900)
}
function press(k){
 if(!game||didEnd||paused||game.count>0)return;
 const p=game.p[me];
 if(k===5&&p.cd[k]<=0&&p.escape<=0&&p.stun<=0)hint('受击时才能使用替身');
 pulses[k]++;tap.hit[k]=true;if(me)sendInput()
}
const surface=$('#ui');
function down(id,x,y,element){
 if(!game||didEnd||paused||!$('#overlay').hidden)return;
 const el=element.closest('[data-attack]');
 if(el){
  const k=Number(el.dataset.attack);el.classList.add('pressed');fingers.set(id,k);press(k);return true
 }
 if(!element.closest('#joypad')||joy.id!==null)return false;
 const touch=point(x,y);
 const rect=localBox(stickBtn),zone=localBox($('#joypad')),r=rect.width/2;
 let cx=rect.left+r,cy=rect.top+r;
 if(Math.hypot(touch.x-cx,touch.y-cy)>r*1.1){
  cx=Math.max(zone.left+r,Math.min(zone.right-r,touch.x));cy=Math.max(zone.top+r,Math.min(zone.bottom-r,touch.y));
  stickBtn.style.left=(cx-zone.left)+'px';stickBtn.style.top=(cy-zone.top)+'px'
 }
 joy={id,cx,cy,r:r*.65,x:0,y:0};drag(id,x,y);return true
}
function drag(id,x,y){
 if(id!==joy.id)return;
 const touch=point(x,y);
 const dx=touch.x-joy.cx,dy=touch.y-joy.cy,d=Math.max(.01,Math.hypot(dx,dy)),a=Math.max(0,Math.min(1,(d/joy.r-.11)/.89));
 joy.x=dx*a/d;joy.y=dy*a/d;
 stickBtn.firstElementChild.style.transform='translate('+joy.x*joy.r+'px,'+joy.y*joy.r+'px)';
 if(me&&clock()-lastMove>(room&&room.relay?85:28)){lastMove=clock();sendInput()}
}
function up(id){
 if(id===joy.id)stopStick();
 else if(fingers.has(id)){const k=fingers.get(id);fingers.delete(id);if(!held(k))$('#moves button[data-attack="'+k+'"]').classList.remove('pressed')}
 else return;
 if(me)sendInput()
}
if(window.PointerEvent){
 surface.addEventListener('pointerdown',e=>{
  if(down(e.pointerId,e.clientX,e.clientY,e.target)){
   e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch{}
  }
 });
 window.addEventListener('pointermove',e=>drag(e.pointerId,e.clientX,e.clientY));
 for(const t of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(t,e=>up(e.pointerId),true)
}else{
 for(const t of ['touchstart','touchmove','touchend','touchcancel'])surface.addEventListener(t,e=>{
  for(const f of e.changedTouches){
   if(t==='touchstart'){if(down(f.identifier,f.clientX,f.clientY,f.target))e.preventDefault()}
   else if(t==='touchmove')drag(f.identifier,f.clientX,f.clientY);else up(f.identifier)
  }
 },{passive:false})
}
window.addEventListener('keydown',e=>{
 if(mode!=='match'||!$('#overlay').hidden||e.repeat||e.ctrlKey||e.metaKey)return;
 const k=keyList.indexOf(e.code);physical.add(e.code);
 if(k>=0){press(k);e.preventDefault()}else if(e.code.startsWith('Arrow'))e.preventDefault()
});
window.addEventListener('keyup',e=>{physical.delete(e.code);if(me&&game)sendInput()});
window.addEventListener('blur',releaseAll);
window.addEventListener('pagehide',e=>{if(!e.persisted&&room)room.send({k:'bye'},opId)});
document.addEventListener('visibilitychange',()=>{releaseAll();if(op)sync()});
arena.addEventListener('contextmenu',e=>e.preventDefault());
$('#quit').onclick=()=>{if(didEnd)return;releaseAll();modal('<h3>退出对战？</h3><p>确认后离开房间。对战仍在进行。</p><div class="buttons">'+action('leave','退出房间')+action('cancel','继续对战',true)+'</div>',a=>{if(a==='leave')leave()})};
$('#sound').onclick=()=>{muted=!muted;$('#sound').textContent=muted?'音效关':'音效开';sound('ok')};
let moveEls=[],barEls=[];
function setupHUD(){
 const actions=[...H[hero].skills,S[seal],Fight.sub];
 $('#moves').innerHTML=actions.map((a,k)=>'<button data-attack="'+k+'" class="btn'+k+'" aria-label="'+a.name+'" title="'+a.name+'　'+a.desc+'"><i>'+duelIcon(objKey(hero,k))+'<em></em></i><strong></strong><span>'+(a.short||a.name)+'</span><kbd>'+keyList[k].slice(-1)+'</kbd></button>').join('');
 moveEls=$$('[data-attack]').map((el,k)=>({el,k,num:el.querySelector('strong'),mask:el.querySelector('em'),cd:actions[k].cd}));
 $('#bars').innerHTML=game.p.map((p,i)=>'<div class="hp side'+i+'"><div class="fighterName"><strong>'+(i===me?'我 · ':'')+H[p.hero].name+'</strong><span></span></div><div class="track"><i></i></div><div class="states"></div></div>').join('');
 barEls=$$('.hp').map(el=>({num:el.querySelector('span'),bar:el.querySelector('i'),states:el.querySelector('.states')}));
 $('#callout').hidden=true;$('#hint').hidden=true;oldTimer=0
}
function txt(el,value){if(el.textContent!==value)el.textContent=value}
function draw(){
 if(!game)return;
 const s=game,m=s.p[me];
 paintArena(ctx,s,imgs,me,s.t);
 for(let i=0;i<2;i++){
  const p=s.p[i],b=barEls[i];
  b.bar.style.transform='scaleX('+p.hp/p.max+')';txt(b.num,p.hp+' / '+p.max);
  txt(b.states,S[p.seal].name+(p.cd[4]?' '+Math.ceil(p.cd[4])+'s':' ✓')+'　替身'+(p.cd[5]?' '+Math.ceil(p.cd[5])+'s':' ✓'));
  if(sounds){
   const old=sounds[i];
   if(old.hp>p.hp)sound('hit');else if(p.cd[5]>old.sub+.5)sound('sub');else if(p.swing>old.swing+.1&&p.act!=='hurt')sound(p.act==='punch'?'cast':'charge')
  }
 }
 sounds=s.p.map(p=>({hp:p.hp,swing:p.swing,sub:p.cd[5]}));
 for(const b of moveEls){
  const left=m.cd[b.k],usable=b.k!==5||m.escape>0||m.stun>0;
  const cd=left>0&&b.k>0;
  b.el.classList.toggle('cool',cd);b.el.classList.toggle('sleep',!cd&&!usable);b.el.classList.toggle('glow',b.k===5&&!cd&&usable);
  if(cd)b.mask.style.setProperty('--deg',Math.round(360*left/b.cd)+'deg');
  txt(b.num,cd?(left>1?''+Math.ceil(left):left.toFixed(1)):'')
 }
 const secs=Math.ceil(s.time);txt($('#timer'),String(secs));$('#timer').classList.toggle('low',secs<=10);
 const info=room.relay?'中转':'直连';txt($('#linkInfo'),info+(rtt?' '+Math.round(rtt)+'ms':''));
 const n=Math.ceil(s.count);if(n!==oldTimer){if(!n)sound('charge');else sound('ok');oldTimer=n}
 const tip=didEnd?s.time<=0?'时间到':'K.O.':paused?op&&op.hidden?'等待好友返回':'连接中断 · 等待重连':n?String(n):s.t<3.48?'开战！':'';
 const el=$('#callout');el.hidden=!tip;txt(el,tip);el.classList.toggle('pause',paused)
}
function blocked(now){return !op||op.hidden||document.hidden||!room||!room.online||now-lastPacket>2350}
function simulate(dt,now){
 if(mode!=='match'||!game||didEnd)return;
 const hold=blocked(now);
 if(hold!==paused){paused=hold;releaseAll();stepLeft=0}
 if(paused)return;
 stepLeft+=Math.min(.12,dt);
 let guard=0;
 while(stepLeft>=1/60&&guard++<8){
  stepLeft-=1/60;
  if(me&&now-lastView>185)continue;
  const input=control();
  for(let k=0;k<6;k++)input.hit[k]=input.hit[k]||tap.hit[k];
  const opInput={x:other.x,y:other.y,hit:other.hit.map((b,k)=>b||theirs.hit[k])};
  Fight.step(game,me?[opInput,input]:[input,opInput],1/60);
  tap.hit.fill(false);theirs.hit.fill(false);
  if(game.win!==-1){
   if(!me){sendFrame();finish(game.win)}
   break
  }
 }
}
let prev=clock();
function render(){
 const n=clock();if(game){simulate((n-prev)/1000,n);draw()}prev=n;requestAnimationFrame(render)
}
setInterval(()=>{
 if(!room)return;
 const now=clock();
 if(now-alive>640)sync();
 if(op&&now-lastPacket>35000){
  if(me)leave('与房主的连接已断开，请重新加入');
  else {op=null;opId='';hideGame();toast('对方已断开，可邀请其他好友')}
  return
 }
 if(mode==='lobby'){
  if(!op&&now-started>8000)updateRoom();
  if(!me)tryStart();return
 }
 const rate=room.relay?125:46;
 if(now-sentAt>(didEnd?420:rate)){if(!me)sendFrame();else if(!didEnd)sendInput()}
},16);
window.duelInfo=()=>JSON.parse(JSON.stringify({mode,me,game,paused,round,ready,op}));
function imageFile(key){
 return new Promise(resolve=>{
  const im=new Image();let tries=0;im.onload=()=>{imgs[key]=im;paintLobby();resolve()};
  im.onerror=()=>{if(!tries++)im.src='../'+key+'-6.webp?retry=1';else resolve()};
  im.src='../'+key+'-6.webp'
 })
}
function boot(){
 roster();resize();requestAnimationFrame(render);
 document.addEventListener('DOMContentLoaded',()=>{
  if(!window.gamePreviews)return;
  for(const k of ['sprites','stages']){
   const preview=new Image();preview.onload=()=>{if(!imgs[k]){imgs[k]=preview;paintLobby()}};
   preview.src=window.gamePreviews[k]
  }
 });
 const start=readCode(location.hash.slice(1));if(valid(start))connect(start,false);
 const refreshGym=pic=>{
   imgs.gym=pic;const avatar=$('#gymFace');
   Gym.portrait(avatar.getContext('2d'),pic,avatar.width,avatar.height,-.175);paintLobby()
 };
 window.addEventListener('gymart',()=>refreshGym(imgs.gym));
 const gym=Gym.load('../').then(refreshGym);
 const pics=Promise.all([imageFile('sprites'),imageFile('stages'),gym]);
 Promise.race([pics,new Promise(r=>setTimeout(r,4500))]).then(()=>{loading=false;updateRoom()});
 window.addEventListener('hashchange',()=>{const c=readCode(location.hash.slice(1));if(valid(c)&&!room)connect(c,false)})
}
boot();
})();
