/* Deterministic 1v1, 2v2 and 3v3 combat. Even seats are blue, odd seats red. */
(function (root) {
  'use strict';
  function move(name, desc, cd) { return { name, desc, cd } }
  const coat=Object.freeze({duration:4,cd:16,speed:.5,damage:.4});
  // Expand around the same center. Retain the original margin beyond each end.
  const arena=Object.freeze({left:-672.5,right:1952.5,min:-787.5,max:2067.5,depth:90});
  const span=arena.right-arena.left;
  const gravity=2100;
  const walkSpeed=345,depthSpeed=179,strideLength=236;
  // Player jumps and knock-ups share gravity. Only hits lock the defender.
  const comboWindow=1.05,protectionFraction=1/3,airCeiling=155;
  const jump=move('跳跃','原地或朝移动方向起跳，能越过对手和低空攻击',0);
  const jumpVelocity=gravity*.75/2;
  const hitLocked=p=>p.stun>0||(!p.jumping&&(p.air>0||p.vy>0));
  // Timed effects survive an ordinary hit, landing and combo protection.
  const locked=p=>p.blind>0||p.bind>0||hitLocked(p);
  const canCleanse=p=>p.hp>0&&p.blind>0&&!p.bind&&p.seal===1&&!p.cd[4]&&!p.jumping&&!hitLocked(p);
  const canJump=p=>p.hp>0&&!p.jumping&&!locked(p)&&!p.swing;
  const canSub=p=>p.hp>0&&!p.jumping&&!p.cd[5]&&(locked(p)||p.escape>0);
  // From melee range (103-150), the opponent stays within the 560-unit
  // sight radius. This displacement curve is shared by campaign and duels.
  function backstepAt(age){
    const t=clip(age/.28,0,1);
    return 410*t*(1.25-.25*t);
  }
  // Keep timings on the 60 Hz combat clock. Consumers use seconds and pixels.
  function basic(name,dmg,frames,impact,reach,lift,force,stun,step){
    return {name,dmg,dur:frames/60,at:impact/60,reach,lift,force,stun,step};
  }
  const basics=[
    [
      basic('左直拳',14,14,4,174,0,100,.27,29),
      basic('右摆拳',15,15,5,178,0,130,.29,25),
      basic('膝撞',17,16,6,159,0,155,.31,36),
      basic('铁山靠',19,18,7,175,0,395,.36,49),
      basic('升龙拳',31,31,9,177,735,875,.27,54)
    ],[
      basic('筷刺',14,14,4,185,0,95,.27,25),
      basic('碗撞',15,16,5,167,0,165,.31,36),
      basic('长面鞭',16,17,6,238,0,345,.32,17),
      {...basic('缠面拉回',16,19,7,275,0,0,.38,18),pull:true},
      basic('热汤挑飞',30,32,9,179,695,745,.28,30)
    ],[
      basic('直拳',14,15,4,174,0,115,.31,29),
      basic('重勾',19,18,6,178,0,170,.32,34),
      basic('顶膝',18,17,6,157,0,110,.33,42),
      basic('上勾挑飞',20,20,8,177,580,155,.24,28),
      {...basic('双拳下砸',34,35,11,199,0,580,.53,46),slam:true}
    ],[
      basic('狙击点射',30,32,10,span+80,0,145,.12,0),
      basic('蹲射',16,25,8,span+80,0,115,.11,0),
      basic('侧身射',18,25,8,span+80,0,135,.13,0),
      basic('低姿速射',13,18,5,span+80,0,110,.14,0),
      basic('重狙击飞',40,47,15,span+80,765,780,.26,0)
    ],[
      basic('绿焰弹',19,24,8,span+80,0,65,.12,0),
      basic('反手球',13,20,7,span+80,0,85,.115,0),
      basic('双掌球',15,19,7,span+80,0,100,.13,0),
      basic('上挑法球',17,19,8,span+80,470,90,.17,0),
      basic('蓄力爆弹',33,40,10,span+80,795,545,.23,0)
    ],[
      basic('起手飞牌',14,19,6,span+80,0,55,.12,0),
      basic('反手掷牌',14,18,6,span+80,0,65,.12,0),
      basic('横旋飞牌',17,19,7,span+80,0,65,.13,0),
      basic('疾掷追牌',17,17,6,span+80,0,75,.14,0),
      basic('金牌击飞',30,32,10,span+80,725,720,.27,0)
    ]
  ];
  // A single ring of soft counters. Check the victim actually hit, not the
  // currently selected opponent (shots can change lanes or be intercepted).
  const counterBonus=8;
  const traits=[
    {name:'稳如山',beats:5,knock:-20,skill:-16},
    {name:'滚烫',beats:0,skill:8},
    {name:'健步',beats:1,walk:12},
    {name:'快枪',beats:2,haste:15},
    {name:'追咒',beats:3,marked:12},
    {name:'疾掷',beats:4,velocity:10,skill:-8}
  ];
  // Duels and the training ground share a separate clock for basic attacks.
  // The campaign still reads the original move table.
  const strikes=basics.map((series,id)=>series.map((b,stage)=>{
    // Give the armored fighter a one-frame tell. The first three cards can
    // leave the hand earlier, while the total time per throw stays constant.
    if(id===0)return {...b,dur:b.dur+1/60,at:b.at+1/60};
    if(id===2)return {...b,dur:b.dur+1/60};
    if(id===5&&stage<3)return {...b,at:b.at-2/60};
    const rate=1+(traits[id].haste||0)/100;
    const frames=t=>Math.round(t*60/rate)/60;
    return rate===1?b:{...b,dur:frames(b.dur),at:frames(b.at)};
  }));
  function traitText(id){
    const t=traits[id];
    if(t.knock)return t.name+' · 受到的击退减弱 '+(-t.knock)+'%';
    if(t.walk)return t.name+' · 移速 +'+t.walk+'%';
    if(t.haste)return t.name+' · 普攻攻速 +'+t.haste+'%';
    if(t.marked)return t.name+' · 法球对戴帽目标伤害 +'+t.marked+'%';
    if(t.velocity)return t.name+' · 飞牌弹速 +'+t.velocity+'%';
    return t.name+' · 技能伤害 +'+t.skill+'%';
  }
  function power(p,q,h){
    const t=traits[p.hero];
    if(!h.melee&&!h.burst)return 1+(t.skill||0)/100;
    const bonus=(t.beats===q.hero?counterBonus:0)+(q.blind&&h.burst==='orbHit'?t.marked:0);
    return 1+bonus/100;
  }
  const walkRate=p=>(1+(traits[p.hero].walk||0)/100)*(p.speed?1.45:1)*(p.coat?coat.speed:1);
  const attack=(id,name,desc)=>({...move(name,desc,strikes[id][0].dur),short:'普攻'});
  const heroes = [
    { name:'朱品', extra:move('羽绒膨胀','羽绒服变大，4 秒内获得霸体、减伤 60%，移速减半',coat.cd), skills:[
      attack(0,'普攻','点按或按住打出五连击，铁山靠接升龙拳挑飞对手'),
      move('延时纸机','连射三架纸飞机，首次命中使对手所有角色技能冷却延长 2 秒',3.8),
      move('铁山靠','沿面朝方向突进，撞飞沿途对手',5.4),
      move('天雷','前方落雷，拖动技能键选择落点',11)
    ]},
    { name:'泡面王', skills:[
      attack(1,'普攻','五段连击，第四段缠面拉回，热汤挑飞收尾'),
      move('辣汤弹','泼出热汤，落地溅射伤害',3.5),
      move('拉面钩','甩出长面条，将对手拉至身前',5.4),
      move('沸腾锅','在选定区域煮出一锅持续灼伤的辣汤',10)
    ]},
    { name:'健身房怪人', skills:[
      attack(2,'普攻','五段重拳，第四段上勾挑飞，第五段双拳下砸'),
      move('高位下拉','向前抓取，拉到身前。拖动可斜抓，对手可错位躲开',6),
      move('猛冲拳','沿面朝方向短冲，一拳将对手打出硬直',4.9),
      {...move('拿哑铃砸！','把哑铃重重砸向地面，冲击波震伤周围的敌人并清除敌方飞弹',10.8),short:'哑铃砸'}
    ]},
    { name:'草山羊', skills:[
      attack(3,'狙击普攻','点按或按住连射五枪，末发重狙击飞'),
      move('狙击','架枪瞄准 0.55 秒，直线射击。上下走位可躲避',7),
      move('后撤步','保持朝向，向身后疾退，期间短暂无敌',5),
      move('三连狙','连续射击三次，方向固定，末发击退',12)
    ]},
    { name:'回民博士', skills:[
      attack(4,'翠焰法球','五段绿焰法球，上挑后接蓄力爆弹'),
      move('白帽遮眼','命中后遮挡视野并使对手僵直 3 秒，无法移动、普攻或施放技能',12),
      move('闪身掌','沿面朝方向闪身出掌，震退面前的对手',5),
      move('公式风暴','选定地面区域，连续轰击四次',10.5)
    ]},
    { name:'轴系偏差', extra:move('定身封印','向前封印，使首名对手僵直 2 秒，不能移动、普攻或放技能，可用替身脱身',15), skills:[
      attack(5,'飞牌','远程掷出五张旋转的卡牌，最后一张金牌击飞对手'),
      move('后羿','召唤后羿连射三箭，沿出手方向飞行',4.8),
      move('哪吒','召唤哪吒踏风火轮冲锋，长枪击退沿途对手',6.2),
      move('孙悟空','召唤孙悟空跃至选定位置，金箍棒重砸一片区域',11.5)
    ]}
  ];
  const seals = [
    move('霸体','2.4 秒内免疫普通硬直和击飞，减伤 30%，无法抵挡白帽',16),
    move('散','解白帽、震退近敌并清飞弹。普通硬直或浮空时不可用',14),
    move('疾风','沿面朝方向闪移，短暂无敌并加速 3 秒',13)
  ];
  const sub=move('替身','受击后可用，解除定身、白帽、硬直和击飞，闪至攻击者身后并短暂无敌',15);
  const actions=[['punch','paper','rush','bolt'],['punch','soup','hook','pot'],['punch','pulldown','drive','dumbbell'],['shot','snipe','backstep','triple'],['orb','cap','dashPalm','formula'],['card','houyi','nezha','wukong']];
  const shotSpeed={shot:1700,orb:740,card:990*(1+traits[5].velocity/100)};
  const travelMoves=new Set(['rush','drive','backstep','dashPalm']);
  const facing=(p,x)=>Math.abs(x)>.075?Math.sign(x):p.face;
  const duration={paper:.47,rush:.45,bolt:.51,soup:.35,hook:.39,pot:.46,dumbbell:.81,drive:.42,pulldown:.63,
    snipe:.86,backstep:.36,triple:1.46,cap:.55,dashPalm:.47,formula:.72,
    houyi:.50,nezha:.47,wukong:.66};
  const clip=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const bounded=x=>clip(x,arena.left,arena.right);
  const lane=z=>clip(z,-arena.depth,arena.depth);
  const dec=(v,dt)=>v<=dt+1e-7?0:v-dt;
  const gap=(a,b)=>Math.hypot(a.x-b.x,(a.z-b.z)/.47);
  const ally=(i,j)=>(i&1)===(j&1);
  // Iterate only living opponents. Seat order breaks exact distance ties.
  function nearest(s,i,origin,eligible){
    let best=-1,distance=Infinity;
    for(let j=1-(i&1);j<s.p.length;j+=2){
      const q=s.p[j];
      if(!q.hp||(eligible&&!eligible(q)))continue;
      const d=gap(origin,q);
      if(d<distance){best=j;distance=d}
    }
    return best;
  }
  // Vision limits tap assist and substitution. Actual collisions continue
  // beyond the camera for blind casts.
  const inFrame=(s,i,point)=>!root.Fight.inView||root.Fight.inView(s,i,point);
  const inSight=(s,i,q)=>!!q&&q.hp>0&&inFrame(s,i,q);
  function aimAt(s,i,origin=s.p[i],eligible){
    if(!s.p[i]||!s.p[i].hp)return -1;
    return nearest(s,i,origin,q=>inSight(s,i,q)&&(!eligible||eligible(q)));
  }
  // Cable reach is independent of the camera's visibility limit. Use
  // the same depth weighting as targeting, even when the map is scaled.
  const pullReach=350;
  const inPullRange=(p,q,scale=1)=>!!q&&Math.hypot((p.x-q.x)/scale,(p.z-q.z)/.47)<=pullReach;
  const hasTarget=(s,i,k)=>{
    const p=s.p[i];
    return aimAt(s,i,p,k===1&&p?.hero===2?q=>inPullRange(p,q):null)>=0;
  };
  function needsTarget(){return false}
  // World-space aim shared by the renderer and the authoritative simulation.
  // No target IDs travel with an input. A tap always works on an empty lane.
  const areas={bolt:142,pot:182,formula:164,wukong:132,soup:108};
  const lines={paper:[span+110,32],hook:[735,37],pulldown:[pullReach,44],
    snipe:[span+150,28],triple:[span+150,28],cap:[820,34],
    houyi:[1360,32],nezha:[span+110,37],bind:[810,34]};
  const skillName=(p,k)=>k===6&&p.hero===5?'bind':actions[p.hero]?.[k];
  function canAim(p,k){
    const a=skillName(p,k);
    return !!(areas[a]||lines[a])
  }
  // Only a tap can get a small correction. The sampled point contains no
  // reference to a fighter, so a dodge during windup can beat the cast.
  const rushReach={rush:560,drive:440,dashPalm:480};
  const assistDepth=36,assistSlope=.14,driftLimit=14;
  function castSide(p,v){
    const front=Math.abs(v.face)===1?v.face:p.face;
    return Math.abs(v.x)>.075?Math.sign(v.x):front
  }
  function assistEligible(p,k,v,q){
    if(!v.tap||!q||q.hp===0||q.inv||!reachable(q))return false;
    const a=skillName(p,k),dx=(q.x-p.x)*castSide(p,v),dz=Math.abs(q.z-p.z);
    if(dx<=0||dz>assistDepth)return false;
    if(rushReach[a])return dx<=rushReach[a];
    if(areas[a])return Math.hypot(dx/850,dz/180)<=1;
    if(!lines[a])return false;
    const [range,r]=lines[a];
    return dx<=range&&dz<=r+dx*assistSlope&&(a!=='pulldown'||inPullRange(p,q))
  }
  function linePoint(p,a,face,slope){
    const [range,r]=lines[a];
    const run=Math.min(range,face>0?arena.max-p.x:p.x-arena.min,
      slope?(Math.sign(slope)*arena.depth-p.z)/slope:Infinity);
    return {kind:'line',face,x:p.x+run*face,z:lane(p.z+run*slope),r,slope,range}
  }
  function aimPoint(p,k,v={}){
    const a=skillName(p,k),face0=v.face===1||v.face===-1?v.face:p.face;
    let x=Number.isFinite(v.x)?clip(v.x,-1,1):0,y=Number.isFinite(v.y)?clip(v.y,-1,1):0;
    const len=Math.hypot(x,y);
    if(len>1){x/=len;y/=len}
    if(len<.075)x=y=0;
    const face=Math.abs(x)>.075?Math.sign(x):face0;
    if(areas[a]){
      const drag=!v.tap&&len>=.075;
      return {kind:'area',face,r:areas[a],range:850,slope:0,
        x:bounded(p.x+(drag?850*x:340*face)),z:lane(p.z+(drag?180*y:0))}
    }
    if(!lines[a])return {kind:'self',face,x:p.x,z:p.z,r:a==='dumbbell'?600:0,slope:0,range:0};
    return linePoint(p,a,face,v.tap?0:clip(y/Math.max(.4,Math.abs(x))*.28,-.6,.6))
  }
  function assistPoint(p,k,v,q){
    if(!assistEligible(p,k,v,q))return aimPoint(p,k,v);
    const a=skillName(p,k),face=castSide(p,v),dz=q.z-p.z;
    if(lines[a])return linePoint(p,a,face,clip(dz/Math.abs(q.x-p.x),-assistSlope,assistSlope));
    if(rushReach[a])return {kind:'dash',face,drift:clip(dz,-driftLimit,driftLimit)};
    return {kind:'area',face,r:areas[a],range:850,slope:0,x:bounded(q.x),z:lane(q.z)}
  }
  function resolveAim(s,i,k,v){
    const p=s.p[i];
    if(!v.tap)return aimPoint(p,k,v);
    const j=aimAt(s,i,p,q=>assistEligible(p,k,v,q));
    return assistPoint(p,k,v,s.p[j])
  }
  function commandAim(s,i,k,input){
    const p=s.p[i],a=input.aims?.[k]||input.aim;
    if(travelMoves.has(actions[p.hero][k])){
      const face=Math.abs(input.dash)===1?input.dash:facing(p,input.x);
      return resolveAim(s,i,k,{face,tap:true})
    }
    return resolveAim(s,i,k,a&&a.k===k?a:{x:input.x,y:input.y,tap:true})
  }
  function advance(p,step){
    const before=p.x;
    p.x=bounded(before+p.face*step);
    if(p.cast?.kind==='dash'){
      const dz=Math.abs(p.x-before)*.06;
      p.z=lane(p.z+clip(p.cast.z-p.z,-dz,dz))
    }
  }
  const reachable=q=>!q.jumping||q.air<=115;
  const laneAt=(e,x)=>e.sz+(x-e.sx)*e.face*e.slope;
  function lineHit(s,i,e){
    return nearest(s,i,{x:e.sx,z:e.sz},q=>{
      const dx=(q.x-e.sx)*e.face;
      return !q.inv&&reachable(q)&&dx>=0&&dx<=(e.x-e.sx)*e.face+1e-6&&Math.abs(q.z-laneAt(e,q.x))<=e.r
    })
  }
  function acquire(s){
    for(let i=0;i<s.p.length;i++){
      s.p[i].target=aimAt(s,i);
    }
  }
  function area(s,hits,i,center,r,hit){
    for(let j=1-(i&1);j<s.p.length;j+=2){
      if(s.p[j].hp&&gap(center,s.p[j])<=r)hits.push({i,target:j,...hit});
    }
  }
  // At 345 units/s per player the front pair can pick a lane for ~1 s
  // before either enters the other's 560-unit view, even at full speed.
  const spawns={
    2:[[10,0]],
    4:[[10,50],[-142,-50]],
    6:[[10,80],[-150,0],[-280,-80]]
  };
  function player(pick,i,size){
    const hero=pick&&Number.isInteger(pick.hero)&&heroes[pick.hero]?pick.hero:0;
    const seal=pick&&(pick.seal===1||pick.seal===2)?pick.seal:0;
    const [x,z]=spawns[size][i>>1],face=i%2?-1:1;
    return {hero,seal,x:face>0?x:1280-x,z,face,hp:400,max:400,target:-1,
      cd:[0,0,0,0,0,0,0],act:'',swing:0,dur:0,moving:false,stun:0,armor:0,coat:0,inv:0,escape:0,blind:0,bind:0,
      speed:0,flash:0,combo:0,chain:0,hits:0,link:0,safe:0,cc:0,v:0,mark:0,buf:0,bufFace:0,wait:0,cast:null,bufAim:null,
      air:0,vy:0,jumping:false,jumpHeld:false,slam:false,pressure:0,received:0,held:false,tap:0,stride:0,walkZ:0};
  }
  function create(picks=[]){
    const n=picks.length===4||picks.length===6?picks.length:2;
    const s={p:Array.from({length:n},(_,i)=>player(picks[i],i,n)),shots:[],fx:[],time:60,count:3,win:-1,t:0};
    acquire(s);
    return s;
  }
  function effect(s,type,owner,at,life,r=0,n=0,target=s.p[owner].target){
    const e={type,x:at.x,z:at.z,owner,target,life,max:life,r,n,face:s.p[owner].face};
    if(at.air||type==='hit'||type==='shotHit'||type==='orbHit'||type==='cardHit'||type==='sub')e.air=at.air||0;
    s.fx.push(e);return e;
  }
  function projectile(s,i,type,speed,range){
    const p=s.p[i],face=p.face,cast=p.cast;
    const soup=type==='soup',slope=cast?.slope||0;
    const run=cast?Math.abs(cast.x-p.x):range;
    const offset=soup?0:Math.min(28,run);
    const life=soup?Math.max(.12,run/speed):(run-offset)/speed;
    s.shots.push({type,owner:i,x:p.x+face*offset,z:p.z+slope*offset,face,
      vx:soup?(cast.x-p.x)/life:speed*face,vz:soup?(cast.z-p.z)/life:speed*slope,
      volley:type==='paper'?p.volley:0,combo:p.combo,sx:p.x,sz:p.z,limit:cast?.x,life,max:life});
  }
  function resetAct(p){
    p.act='';p.swing=p.dur=p.mark=0;p.cast=null;
  }
  function cancelInputs(p){
    p.wait=p.buf=p.bufFace=p.tap=p.combo=p.chain=0;p.bufAim=null;
  }
  function interrupt(p,attacker){
    p.striker=attacker;p.moving=false;p.v=0;
    if(p.jumping){p.jumping=false;p.vy=Math.min(0,p.vy)}
    cancelInputs(p);resetAct(p);p.act='hurt';
  }
  function ground(p){
    p.stun=p.air=p.vy=p.v=p.escape=p.cc=p.pressure=p.received=0;
    p.slam=p.jumping=false;
    cancelInputs(p);resetAct(p);
  }
  function flight(s,i,dt){
    const p=s.p[i];
    if(!p.air&&!p.vy)return;
    // Integrate constant acceleration exactly, independent of rendering speed.
    p.air+=p.vy*dt-gravity*dt*dt/2;
    p.vy-=gravity*dt;
    if(p.air<=1e-7&&p.vy<0){
      p.air=0;
      if(p.jumping){
        p.jumping=false;p.vy=0;
        effect(s,'land',i,p,.18).jumping=true;
        return;
      }
      effect(s,'land',i,p,.2).slam=p.slam;
      // Landing ends flight only. A recent slam still has ground stun and
      // the next strike belongs to the same damage budget.
      p.vy=0;p.slam=false;
      if(!p.stun){p.v=0;resetAct(p)}
    }
  }
  function substitute(s,i){
    const p=s.p[i],striker=s.p[p.striker];
    const q=inSight(s,i,striker)?striker:s.p[aimAt(s,i)];
    effect(s,'sub',i,p,.52);
    // Still escape a long-range hit without teleporting to an unseen attacker.
    const anchor=q||p,behind=anchor.x-anchor.face*145;
    p.x=behind<arena.left||behind>arena.right?anchor.x+anchor.face*145:behind;
    if(q){p.z=q.z;p.face=Math.sign(q.x-p.x)}
    // A substitute breaks this victim's combo even for off-screen shooters,
    // without resetting their damage scaling against other team members.
    for(let j=1-(i&1);j<s.p.length;j+=2){
      const a=s.p[j];
      if(a.streaks){
        a.hits-=a.streaks[i]||0;delete a.streaks[i];
        if(a.hits>0)continue;
        delete a.streaks;
      }
      a.hits=a.link=0;
    }
    p.cd[5]=sub.cd;p.inv=.8;
    ground(p);p.bind=p.blind=p.flash=p.safe=0;
  }
  function useSeal(s,i,face,hits){
    const p=s.p[i];
    if(p.cd[4]||(locked(p)&&!canCleanse(p)))return;
    p.cd[4]=seals[p.seal].cd;
    if(p.seal===0){
      p.armor=2.4;p.v=0;
    } else if(p.seal===1){
      p.v=0;p.inv=.45;
      const wave=effect(s,'scatter',i,p,.38,228);
      if(p.blind>0){
        p.blind=p.escape=0;
        resetAct(p);
        wave.dispelled=true;
      }
      // Disperse incoming hats just like the other nearby missiles.
      s.fx=s.fx.filter(e=>e.type!=='cap'||ally(e.owner,i)||gap(p,e)>228);
      area(s,hits,i,p,228,{dmg:0,stun:.32,force:1450,breaks:true});
      s.shots=s.shots.filter(a=>ally(a.owner,i)||gap(p,a)>228);
    } else {
      if(!p.swing)p.face=face;
      effect(s,'wind',i,p,.32,0);
      p.inv=.34;p.speed=3;p.v=0;
      p.x=bounded(p.x+225*p.face);
      p.target=aimAt(s,i);
    }
  }
  function aim(s,i){
    const p=s.p[i],triple=p.act==='triple';
    const e=effect(s,'aim',i,p.cast,triple?.40:.55,28,p.mark+1,-1);
    e.triple=triple;e.sx=p.x;e.sz=p.z;e.slope=p.cast.slope;
  }
  function summon(s,i,kind){
    const p=s.p[i],a=p.cast;
    const e=effect(s,kind,i,kind==='wukong'?a:p,kind==='houyi'?1.12:kind==='nezha'?.98:1.20,kind==='wukong'?132:0,0,-1);
    e.sx=kind==='wukong'?bounded(p.x+p.face*110):p.x;
    e.sz=p.z;e.tx=a.x;e.tz=a.z;e.slope=a.slope;
    if(kind==='houyi')e.x=clip(p.x-p.face*80,arena.min+84,arena.max-84);
  }
  function shootArrow(s,e){
    const flight=Math.abs(e.tx-e.sx)/1320;
    e.n++;
    s.shots.push({type:'arrow',owner:e.owner,x:e.sx,z:e.sz,face:e.face,
      sx:e.sx,sz:e.sz,limit:e.tx,vx:1320*e.face,vz:1320*e.slope,life:flight,flight});
  }
  function begin(s,i,k){
    const p=s.p[i],q=p.cast=k?p.bufAim:null;
    const a=p.act=actions[p.hero][k];
    if(q?.kind==='dash')q.z=lane(p.z+q.drift);
    p.mark=p.tap=0;
    if(k===0){
      p.combo=p.chain?p.combo%5+1:1;
      p.swing=p.dur=strikes[p.hero][p.combo-1].dur;
      p.chain=p.dur+(p.combo===5?0:.42);
    } else {
      p.chain=p.combo=0;p.swing=p.dur=duration[a];
    }
    p.cd[k]=k?heroes[p.hero].skills[k].cd:p.dur;
    if(a==='paper')p.volley=(p.volley||0)+1;
    if(a==='bolt')effect(s,'warnBolt',i,q,.65,142,0,-1);
    if(a==='pot')effect(s,'warnPot',i,q,.49,182,0,-1);
    if(a==='dumbbell')effect(s,'warnBell',i,p,.55,600,0,-1);
    if(a==='pulldown'){
      const line=effect(s,'cable',i,q,.38,q.r,0,-1);line.slope=q.slope;
      line.sx=p.x;line.sz=p.z;
    }
    if(a==='snipe'||a==='triple')aim(s,i);
    if(a==='backstep'){p.v=0;p.inv=Math.max(p.inv,.28)}
    if(a==='formula')effect(s,'warnFormula',i,q,.55,164,0,-1);
    if(a==='houyi'||a==='nezha'||a==='wukong')summon(s,i,a);
  }
  // Resolve instant skills before anyone moves or takes damage this tick.
  function instantSkills(s,inputs,dt,predict){
    const bindings=[];
    for(const p of s.p){
      p.bind=dec(p.bind,dt);
      p.coat=dec(p.coat||0,dt);
    }
    for(let i=0;i<s.p.length;i++){
      const p=s.p[i],extra=heroes[p.hero].extra;
      if(!extra||!p.hp)continue;
      p.cd[6]=dec(p.cd[6]||0,dt);
      const keys=inputs[i]&&inputs[i].hit;
      if(!p.jumping&&!locked(p)&&!p.cd[6]&&keys&&keys[6]&&!(keys[5]&&canSub(p))&&
         !(keys[7]&&!p.jumpHeld&&canJump(p))){
        p.cd[6]=extra.cd;
        if(p.hero===0){
          p.coat=coat.duration;
          p.v=p.cc=0;
        }else if(p.hero===5){
          const a=commandAim(s,i,6,inputs[i]);
          if(!p.swing)p.face=a.face;
          const e=effect(s,'bind',i,a,.48,a.r,0,-1);
          e.sx=p.x;e.sz=p.z;e.face=a.face;e.slope=a.slope;
          e.target=predict?-1:lineHit(s,i,e);
          if(e.target>=0)bindings.push(e);
        }
      }
    }
    // Collect simultaneous casts before applying their effects so seat order
    // never decides a mirror match. Interrupt before accepting normal inputs.
    for(const e of bindings){
      const i=e.owner,q=s.p[e.target];
      if(q.inv||q.armor||q.coat||q.safe)continue;
      q.bind=2;
      interrupt(q,i);
    }
  }
  function contact(s,i,hits,reach,depth,behind,hit){
    const p=s.p[i];
    // Fractional steps leave sub-pixel error at the exact edge of a lunge.
    const target=nearest(s,i,p,q=>reachable(q)&&Math.abs(p.x-q.x)<=reach+1e-6&&Math.abs(p.z-q.z)<=depth&&(q.x-p.x)*p.face>=-behind);
    if(target<0)return;
    p.mark=1;
    hits.push({i,target,...hit});
  }
  function drive(s,i,input,dt,hits,sampled){
    const p=s.p[i],keys=input.hit||[];
    const rawX=Number.isFinite(input.x)?clip(input.x,-1,1):0;
    const rawY=Number.isFinite(input.y)?clip(input.y,-1,1):0;
    const len=Math.max(1,Math.hypot(rawX,rawY));
    const x=rawX/len,y=rawY/len;
    const controlled=locked(p),escape=keys[5]&&canSub(p);
    const launch=keys[7]&&!p.jumpHeld&&canJump(p);
    p.jumpHeld=!!keys[7];
    const tapped=keys[0]&&!p.held;
    p.held=!!keys[0];
    for(let k=0;k<6;k++)p.cd[k]=dec(p.cd[k],dt);
    for(const k of ['stun','swing','flash','armor','inv','speed','chain','wait','link','safe','escape','blind','tap','pressure'])p[k]=dec(p[k],dt);
    if(!p.link){p.hits=0;if(p.streaks)delete p.streaks}
    if(!p.pressure&&!locked(p))p.received=p.cc=0;
    if(!p.swing&&!locked(p))resetAct(p);
    if(!p.chain)p.combo=0;
    if(!p.wait){p.buf=p.bufFace=0;p.bufAim=null}
    p.moving=false;
    if(escape){substitute(s,i);return}
    if(controlled){
      cancelInputs(p);
      if(keys[4]&&canCleanse(p)){useSeal(s,i,p.face,hits);return}
      // Hit impulses belong to the hurt animation. A recovered fighter must
      // not coast across the floor, even after a very short ranged stagger.
      if(p.v){
        const decay=Math.exp(-10*dt);
        p.x=bounded(p.x+p.v*(1-decay)/10);
        p.v*=decay;
        if(!locked(p)||Math.abs(p.v)<8||p.x===arena.left||p.x===arena.right)p.v=0;
      }
      flight(s,i,dt);
      // A damaging hit restarts this failsafe. Only a prolonged lock with
      // no further damage can trip it (never a regular five-hit string).
      if(hitLocked(p)){
        p.cc+=dt;
        if(p.cc>=2)protect(p);
      }
      return;
    }
    p.v=0;
    if(launch){
      cancelInputs(p);resetAct(p);
      p.vy=jumpVelocity;p.jumping=true;
    }
    const turn=facing(p,rawX/len);
    if(p.jumping){
      p.face=turn;
      // Keep the stick live without advancing the running animation.
      if(Math.hypot(x,y)>.075){
        const travel=dt*walkRate(p);
        p.x=bounded(p.x+x*travel*walkSpeed);
        p.z=lane(p.z+y*travel*depthSpeed);
      }
      flight(s,i,dt);
      return;
    }
    // A later stick packet may already have arrived when the tap is consumed.
    const wind=keys[4]&&p.seal===2&&!p.cd[4];
    if(keys[4])useSeal(s,i,Math.abs(input.wind)===1?Math.sign(input.wind):turn,hits);
    for(let k=1;k<=3;k++)if(keys[k]&&p.cd[k]<.20){
      p.buf=k;p.wait=.25;
      p.bufAim=sampled;
      p.bufFace=p.bufAim.face;
    }
    // A short tap near recovery queues a single next strike. Releasing a hold
    // cannot queue an extra strike. Control effects flush both input buffers.
    if(tapped&&p.combo&&p.swing<=.18)p.tap=.19;
    const canLink=p.combo<5&&((p.act==='punch'&&p.mark===2)||(shotSpeed[p.act]&&p.mark));
    const cancel=canLink&&p.buf&&!p.cd[p.buf];
    if(!p.swing||cancel){
      if(p.buf&&!p.cd[p.buf]){
        p.face=p.bufFace||turn;
        begin(s,i,p.buf);p.buf=p.wait=p.bufFace=0;p.bufAim=null
      }else if((keys[0]||p.tap)&&!p.cd[0]){
        p.face=turn;
        begin(s,i,0)
      }else if(!wind)p.face=turn;
    }
    const a=p.act,t=p.dur-p.swing;
    const basicMove=p.combo&&(a==='punch'||shotSpeed[a])?strikes[p.hero][p.combo-1]:null;
    // Plant both feet through the strike. The recovery can transition back
    // into walking without cancelling or speeding up the attack itself.
    const free=!a||(basicMove&&t>=basicMove.at+.1&&p.swing<=.22)||
      (a==='paper'&&t>=.38)||(a==='soup'&&t>=.24);
    if(free&&!wind&&Math.hypot(x,y)>.075){
      p.face=turn;
      const step=dt*walkRate(p);
      p.x=bounded(p.x+x*step*walkSpeed);
      p.z=lane(p.z+y*step*depthSpeed);
      p.moving=true;
    }
    if(basicMove&&!p.mark){
      const b=basicMove;
      const q=a==='punch'&&s.p[nearest(s,i,p,v=>(v.x-p.x)*p.face>=0&&Math.abs(v.z-p.z)<=23)];
      if(q&&x*p.face>=-.1){
        // Close only a reachable gap. Distribute a single step across the
        // windup instead of snapping forward on contact, even on a miss.
        const gapX=(q.x-p.x)*p.face;
        const before=clip((t-dt)/b.at,0,1),now=clip(t/b.at,0,1);
        const remaining=b.step*(1-before);
        if(gapX>103&&gapX<=b.reach+remaining+1e-6){
          p.x=bounded(p.x+p.face*Math.min(gapX-103,b.step*(now-before)));
        }
      }
      if(t>=b.at-1e-7){
        p.mark=1;
        if(a==='punch'){
          contact(s,i,hits,b.reach,23,8,{...b,melee:true});
        }else projectile(s,i,a,shotSpeed[a],b.reach);
      }
    }
    if(a==='paper'&&p.mark<3&&t>=.075+p.mark*.123){
      p.mark++;projectile(s,i,'paper',925,span+110);
    }
    if(a==='soup'&&!p.mark&&t>=.14){
      p.mark=1;projectile(s,i,'soup',792,span+70);
    }
    if(a==='hook'&&!p.mark&&t>=.115){
      p.mark=1;projectile(s,i,'hook',1180,735);
    }
    if(a==='rush'&&!p.mark&&t>=.075&&t<.36){
      advance(p,dt*1550);
      contact(s,i,hits,130,32,29,{lunge:true,dmg:46,stun:.36,force:1320,lift:595});
    }
    if(a==='drive'&&!p.mark&&t>=.066&&t<.29){
      advance(p,dt*1320);
      contact(s,i,hits,135,32,20,{lunge:true,dmg:39,stun:.35,force:260});
    }
    if(a==='backstep'){
      p.x=bounded(p.x-p.face*(backstepAt(t+dt)-backstepAt(t)));
    }
    if(a==='cap'&&!p.mark&&t>=.15-1e-7){
      p.mark=1;
      const hat=effect(s,'cap',i,p,.4,p.cast.r,0,-1);
      hat.sx=p.x;hat.sz=p.z;hat.tx=p.cast.x;hat.tz=p.cast.z;hat.slope=p.cast.slope;
    }
    if(a==='dashPalm'&&!p.mark&&t>=.08&&t<.30-1e-7){
      advance(p,dt*1520);
      contact(s,i,hits,151,32,20,{lunge:true,dmg:42,stun:.28,force:790,lift:550});
    }
  }
  function fly(s,dt,hits){
    s.shots=s.shots.filter(a=>{
      const i=a.owner;
      const tick=Math.min(a.life,dt);
      a.x+=a.vx*tick;a.z+=a.vz*tick;
      a.life=dec(a.life,dt);
      if(Math.abs(a.z)>arena.depth+1e-6)return false;
      // The collision band has a finite leading edge, so a projectile's
      // contact radius does not extend its reach beyond the preview arrow.
      const target=nearest(s,i,a,q=>{
        if(!reachable(q)||Math.abs(q.x-a.x)>=51)return false;
        if(a.type==='soup')return Math.abs(q.z-a.z)<=32;
        if((q.x-a.sx)*a.face<0||(q.x-a.limit)*a.face>1e-6)return false;
        const z=Number.isFinite(a.sx)?a.sz+(q.x-a.sx)*a.vz/a.vx:a.z;
        return Math.abs(q.z-z)<=(shotSpeed[a.type]?23:a.type==='hook'?37:32)
      });
      if(target<0&&a.life&&a.x>arena.min+44&&a.x<arena.max-44)return true;
      if(a.type==='soup'){
        effect(s,'burst',i,a,.37,108);
        for(let j=1-(i&1);j<s.p.length;j+=2){
          if(s.p[j].hp&&reachable(s.p[j])&&gap(a,s.p[j])<=108)hits.push({i,target:j,dmg:j===target?41:30,stun:.16,force:360});
        }
      } else if(target<0)return false;
      else if(shotSpeed[a.type]){
        const b=basics[s.p[i].hero][a.combo-1];
        hits.push({i,target,...b,direction:a.face,burst:a.type+'Hit'});
      } else if(a.type==='hook'){
        hits.push({i,target,dmg:31,stun:.53,force:0,pull:true});
      } else if(a.type==='arrow'){
        hits.push({i,target,dmg:16,stun:.075,force:115,direction:a.face});
      } else hits.push({i,target,dmg:15,stun:.068,force:165,volley:a.volley});
      return false;
    });
  }
  function fields(s,dt,hits){
    // An aim created by a shot starts counting down on the next simulation tick.
    for(let j=0,n=s.fx.length;j<n;j++){
      const e=s.fx[j];
      e.life=dec(e.life,dt);
      const i=e.owner,age=e.max-e.life;
      if(e.type==='houyi'&&e.n<3&&age>=.25+.30*e.n-1e-7)shootArrow(s,e);
      if(e.type==='nezha'){
        const travel=Math.min(Math.abs(e.tx-e.sx),Math.max(0,age-.22)*4600);
        e.x=e.sx+travel*e.face;e.z=laneAt(e,e.x);
        if(age>=.22&&age<=.81){
          for(let j=1-(i&1);j<s.p.length;j+=2){
            const victim=s.p[j],ahead=(victim.x-e.x)*e.face;
            if(!victim.hp||(victim.x-e.tx)*e.face>1e-6||!reachable(victim)||((e.struck||0)&(1<<j))||ahead>104||ahead< -30||Math.abs(victim.z-e.z)>37)continue;
            e.struck=(e.struck||0)|(1<<j);
            e.n=1;hits.push({i,target:j,dmg:50,stun:.31,force:980,lift:610,direction:e.face});
          }
        }
      }
      if(e.type==='wukong'&&!e.n&&age>=.75-1e-7){
        e.n=1;
        area(s,hits,i,e,e.r,{crush:true,dmg:88,stun:.41,force:860,lift:790,direction:e.face});
      }
      if(e.type==='aim'){
        const p=s.p[i];
        if(p.act!==(e.triple?'triple':'snipe')){e.life=0;continue}
        e.sx=p.x;e.sz=p.z;
        if(!e.life){
          e.type='trace';e.life=e.max=.22;
          const target=lineHit(s,i,e);
          e.hit=target>=0;
          if(e.hit){e.target=target;e.x=s.p[target].x;e.z=laneAt(e,e.x)}
          p.mark=e.n;
          const more=e.triple&&e.n<3;
          if(e.hit)hits.push({i,target,dmg:more?30:e.triple?36:72,stun:more?.10:.32,force:more?65:700,lift:more?0:650});
          if(more)aim(s,i);
        }
      }
      if(e.type==='cap'){
        const t=1-e.life/e.max;
        e.x=e.sx+(e.tx-e.sx)*t;e.z=e.sz+(e.tz-e.sz)*t;
        const target=nearest(s,i,e,v=>reachable(v)&&Math.abs(v.x-e.x)<=51&&
          (v.x-e.sx)*e.face>=0&&(v.x-e.tx)*e.face<=1e-6&&Math.abs(v.z-laneAt(e,v.x))<=e.r);
        if(target>=0){e.life=0;hits.push({i,target,dmg:18,blind:3})}
      }
      if(e.type==='warnFormula'&&!e.life){
        e.type='formula';e.life=e.max=1.05;e.tick=0;
      }
      if(e.type==='formula'&&e.tick<4&&e.max-e.life>=e.tick*.28-1e-7){
        const last=e.tick===3;
        area(s,hits,i,e,e.r,{dmg:last?28:20,stun:last?.19:.075,force:last?765:0,lift:last?745:0});
        e.tick++;
      }
      if(e.type==='cable'){
        const p=s.p[i];
        if(p.act!=='pulldown'){e.life=0;continue}
        if(!e.life){
          const target=lineHit(s,i,e);
          if(target>=0)hits.push({i,target,dmg:32,stun:.54,cable:true,pull:true});
        }
      }
      if(e.type==='warnBell'){
        const wielder=s.p[i];
        if(!e.released){
          // The swing can be interrupted before release. Afterwards the dumbbell flies independently.
          if(wielder.act!=='dumbbell'){e.life=0;continue}
          if(wielder.dur-wielder.swing>=.30-1e-6){
            e.released=true;e.sx=wielder.x;e.sz=wielder.z;e.flight=e.life;
          }
        }
        if(!e.life){
          e.type='bellImpact';e.life=e.max=.43;
          s.shots=s.shots.filter(a=>ally(a.owner,i)||gap(e,a)>e.r);
          area(s,hits,i,e,e.r,{crush:true,dmg:91,stun:.36,force:650,lift:785});
        }
      }
      if(!e.life&&e.type==='warnBolt'){
        e.type='bolt';e.life=e.max=.39;
        area(s,hits,i,e,e.r,{crush:true,dmg:82,stun:.44,force:520,lift:765});
      }
      if(!e.life&&e.type==='warnPot'){
        e.type='pot';e.life=e.max=1.65;e.tick=0;
      }
      if(e.type==='pot'&&e.tick<6&&e.max-e.life>=e.tick*.3-1e-6){
        area(s,hits,i,e,e.r,{dmg:17,stun:e.tick===5?.24:e.tick?0:.18,force:e.tick===5?620:0,lift:e.tick===5?680:0});
        e.tick++;
      }
    }
  }
  // Break ordinary control without cancelling an active move, voluntary
  // jump or timed status. A launched fighter gets a fast, safe descent.
  function protect(p){
    p.safe=1.05;
    p.stun=p.cc=p.pressure=p.received=p.v=0;
    if(p.jumping)return;
    if(p.air>0)p.vy=Math.min(p.vy,-580);
    else{p.vy=0;if(p.act==='hurt')resetAct(p)}
  }
  // Resolve after all commands. A lethal blow cannot cancel a simultaneous hit.
  function resolve(s,hits){
    for(const h of hits){
      const {i,target}=h,p=s.p[i],q=s.p[target];
      if(ally(i,target)||!q.hp||q.inv)continue;
      if(h.burst)effect(s,h.burst,i,q,.32,0,0,target).face=h.direction;
      // Only the first non-evaded plane of a volley delays the target. A ready
      // skill becomes unavailable for 2s. Normal attacks, seals and sub are exempt.
      if(h.volley&&p.delayedVolley!==h.volley){
        p.delayedVolley=h.volley;
        for(let k=1;k<=3;k++)q.cd[k]+=2;
        if(heroes[q.hero].extra)q.cd[6]+=2;
        effect(s,'delay',i,q,1.45,0,0,target);
      }
      // One timer controls both vision and actions. Landing or breaking a combo
      // clears ordinary stun independently, and cannot take off a worn cap.
      if(h.blind){
        q.blind=h.blind;
        interrupt(q,i);
      }
      const armored=q.coat||q.armor;
      if(h.breaks)q.armor=0;
      if(h.dmg){
        p.hits++;p.link=comboWindow;
        if(s.p.length>2){
          // Multiple targets in the same blast take the same base damage.
          if(!p.streaks)p.streaks={};
          p.streaks[target]=(p.streaks[target]||0)+1;
        }
        if(h.melee&&p.act==='punch')p.mark=2;
      }
      const hitCount=p.streaks?p.streaks[target]||0:p.hits;
      const scale=clip(1-.1*(hitCount-(h.melee||h.burst?5:4)),.5,1);
      // Defenses do not stack. Preserve tenths of HP when scaling the usual hit.
      const raw=h.dmg*power(p,q,h)*scale;
      const dmg=q.coat?Math.round(raw)*coat.damage:Math.round(raw*(q.safe?.5:q.armor?.7:1));
      if(dmg){
        const before=q.hp;
        q.hp=Math.max(0,Math.round((before-dmg)*10)/10);q.flash=.12;q.escape=.55;
        q.striker=i;
        const impact=effect(s,'hit',i,q,.48,0,Math.round(dmg*10)/10,target);
        // Record contact before any displacement. Graphics never feed back into the simulation.
        impact.id=s.hitSerial=(s.hitSerial||0)+1;
        impact.face=h.direction||Math.sign(q.x-p.x)||p.face;
        impact.style=armored||q.safe?'armor':h.pull?'pull':h.slam||h.crush?'slam':
          h.lift?'launch':h.dmg>=28||!q.hp?'heavy':'tap';
        if(h.melee||h.lunge)impact.m=1;
        // Accumulate actual HP lost across all attackers and skills. Damage
        // taken during protection cannot build up another protection window.
        if(!q.safe){
          q.pressure=comboWindow;q.cc=0;
          q.received=Math.round((q.received+before-q.hp)*10)/10;
          if(q.received>=q.max*protectionFraction)protect(q);
        }
      }
      if(h.blind||armored||q.safe)continue;
      if(h.pull){
        const cable=effect(s,h.cable?'cablePull':'pull',i,q,.22,0,0,target);
        const side=Math.sign(q.x-p.x)||p.face;
        q.x=bounded(p.x+side*112);
        q.z=p.z;q.v=0;
        if(h.cable){p.face=side;cable.tx=q.x;cable.tz=q.z}
      }else if(h.force)q.v=(h.direction||Math.sign(q.x-p.x)||p.face)*h.force*(1+(traits[q.hero].knock||0)/100);
      if(h.stun||h.lift||h.slam){
        const juggle=q.air>0&&!q.jumping&&(h.melee||h.burst);
        if(q.jumping){q.jumping=false;q.vy=Math.min(0,q.vy)}
        q.striker=i;
        if(h.slam&&q.air>0){
          q.vy=-980;q.slam=true;
        }else if(h.lift||juggle){
          // A basic follow-up catches a falling fighter. Cap the new arc by
          // remaining height rather than stacking launch velocities.
          const launch=h.lift||Math.max(450,q.vy);
          q.vy=Math.min(launch,Math.sqrt(2*gravity*Math.max(0,airCeiling-q.air)));
          q.slam=false;
        }
        q.stun=Math.max(q.stun,h.stun||0);
        q.escape=Math.max(q.escape,q.stun);
        q.swing=q.dur=q.stun;q.act='hurt';q.moving=false;q.mark=0;
        cancelInputs(q);
      }
    }
  }
  function separate(p,q){
    const dz=Math.abs(p.z-q.z)/46;
    if(p.air>90||q.air>90||dz>=1)return;
    // Taper the collision footprint across lanes. Entering a neighbouring
    // lane must not force two players 103px apart in one frame.
    // Fade the footprint across takeoff and landing so that crossing
    // above a stationary player doesn't shove them aside on touchdown.
    const height=clip(Math.max(p.jumping?p.air:0,q.jumping?q.air:0)/90,0,1);
    const space=103*(1-dz*dz*(3-2*dz))*(1-height*height*(3-2*height));
    if(Math.abs(q.x-p.x)>=space)return;
    const left=p.x<q.x?p:q,right=left===p?q:p;
    // Holding the stick against an idle player stops at contact. Only an
    // actual hit (or a dash) should push a stationary fighter along.
    const leftMoves=left.moving||left.jumping,rightMoves=right.moving||right.jumping;
    const center=leftMoves!==rightMoves?(leftMoves?right.x-space:left.x):
      (left.x+right.x-space)/2;
    left.x=clip(center,arena.left,arena.right-space);
    right.x=left.x+space;
  }
  function stride(p,start,dt){
    // Advance by the distance actually walked after collision resolution.
    // Horizontal knockback, lunges and dashes use their own animations.
    const dx=p.x-start.x,dz=(p.z-start.z)*walkSpeed/depthSpeed;
    const d=Math.hypot(dx,dz);
    if(!p.moving||d<.001||!dt){
      p.moving=false;
      p.stride=p.walkZ=0;
      return;
    }
    const sign=dx*p.face<-.001?-1:1;
    const distance=Math.min(d,walkSpeed*dt*walkRate(p));
    p.stride=Math.round((p.stride+1+sign*distance/strideLength)*10000)%10000/10000;
    p.walkZ=Math.round(sign*dz/d*1000)/1000;
  }
  function separateAll(s){
    for(let i=0;i<s.p.length;i++){
      if(!s.p[i].hp)continue;
      for(let j=i+1;j<s.p.length;j++)if(s.p[j].hp)separate(s.p[i],s.p[j]);
    }
  }
  function eliminate(s,i){
    const p=s.p[i];
    p.out=true;
    p.hp=0;p.moving=false;p.blind=p.bind=p.stun=p.coat=p.inv=p.armor=p.speed=p.hits=p.link=p.v=0;
    ground(p);p.safe=p.flash=p.stride=p.walkZ=0;p.held=false;
    s.shots=s.shots.filter(a=>a.owner!==i);
    s.fx=s.fx.filter(e=>e.type==='hit'||e.owner!==i&&(e.target!==i||e.type!=='cap'&&e.type!=='cable'));
  }
  function settle(s){
    const totals=[0,0];
    for(let i=0;i<s.p.length;i++)totals[i&1]+=Math.round(s.p[i].hp*10);
    const [a,b]=totals;
    if(!a||!b||!s.time)s.win=a===b?2:a>b?0:1;
    acquire(s);
  }
  function forfeit(s,i){
    if(s.win===-1&&Number.isInteger(i)&&s.p[i]){
      eliminate(s,i);
      settle(s);
    }
    return s;
  }
  function step(s,inputs,dt=1/60,predict=false){
    if(s.win!==-1)return s;
    dt=Number.isFinite(dt)?clip(dt,0,.05):1/60;
    s.t+=dt;
    if(s.count){s.count=dec(s.count,dt);return s}
    s.time=dec(s.time,dt);
    const hits=[];
    acquire(s);
    instantSkills(s,inputs,dt,predict);
    const starts=s.p.map(p=>({x:p.x,z:p.z}));
    // Sample both teams before the first seat moves. The last accepted
    // button wins the single skill buffer, as it does in drive().
    for(let i=0;i<s.p.length;i++){
      const p=s.p[i],input=inputs[i];
      if(!p.hp||!input?.hit)continue;
      for(let k=3;k>=1;k--)if(input.hit[k]&&dec(p.cd[k],dt)<.20){
        starts[i].aim=commandAim(s,i,k,input);break
      }
    }
    for(let i=0;i<s.p.length;i++)if(s.p[i].hp)drive(s,i,inputs[i]||{},dt,hits,starts[i].aim);
    separateAll(s);
    fields(s,dt,hits);
    fly(s,dt,hits);
    if(!predict)resolve(s,hits);
    s.fx=s.fx.filter(e=>e.life&&(e.type!=='aim'||s.p[e.owner].act!=='hurt'));
    for(let i=0;i<s.p.length;i++)if(!s.p[i].hp&&!s.p[i].out)eliminate(s,i);
    separateAll(s);
    for(let i=0;i<s.p.length;i++)stride(s.p[i],starts[i],dt);
    if(!predict)settle(s);
    return s;
  }
  root.Fight={heroes,seals,coat,arena,sub,create,step,forfeit,basics,strikes,traits,traitText,counterBonus,comboWindow,protectionFraction,gravity,jump,backstepAt,pullReach,inPullRange,locked,canCleanse,canSub,canJump,needsTarget,hasTarget,facing,canAim,aimPoint,assistEligible,assistPoint,resolveAim};
})(typeof window==='object'?window:globalThis);

// Horizontal reach is in arena units, independent of pixel density, roster
// size or network role. Both depth lanes fit in the fixed-height viewport.
(function(root){
 'use strict';
 const halfWidth=560;
 function follows(s,i){
  if(s.p[i].hp>0||s.win!==-1)return i;
  // An eliminated player can watch a living teammate, never the other team.
  for(let j=i%2;j<s.p.length;j+=2)if(s.p[j].hp>0)return j;
  return i
 }
 function camera(s,i){
  const seat=follows(s,i),p=s.p[seat];
  return {seat,x:p.x,z:p.z*.58,left:p.x-halfWidth,right:p.x+halfWidth,halfWidth}
 }
 function inView(s,i,point){
  if(!point||!s.p[i])return false;
  return Math.abs(point.x-s.p[follows(s,i)].x)<=halfWidth
 }
 Object.assign(root.Fight,{camera,inView})
})(typeof window==='object'?window:globalThis);
