/* Deterministic two-player combat. The entire simulation is JSON serializable. */
(function (root) {
  'use strict';
  function move(name, desc, cd) { return { name, desc, cd } }
  const coat=Object.freeze({duration:4,cd:16,speed:.5,damage:.4});
  // Keep spawn points and depth. Extend the old 115..1165 lane at both ends.
  const arena=Object.freeze({left:-410,right:1690,min:-525,max:1805});
  const span=arena.right-arena.left;
  const heroes = [
    { name:'朱品', extra:move('羽绒膨胀','羽绒服变大，4 秒内获得霸体、减伤 60%，移速减半',coat.cd), skills:[
      move('普攻','按住打出三拳，末拳击退',.32),
      move('延时纸机','连射三架纸飞机，首次命中使对手所有角色技能冷却延长 2 秒',3.8),
      move('铁山靠','向前突进，撞飞沿途对手',5.4),
      move('天雷','锁定脚下位置，稍后落雷重击',11)
    ]},
    { name:'泡面王', skills:[
      move('普攻','按住连续出拳，末拳击退',.32),
      move('辣汤弹','泼出热汤，落地溅射伤害',3.5),
      move('拉面钩','甩出长面条，将对手拉至身前',5.4),
      move('沸腾锅','在对手脚下煮出一锅持续灼伤的辣汤',10)
    ]},
    { name:'健身房怪人', skills:[
      move('普攻','按住打出三拳，末拳击退',.32),
      move('高位下拉','从上方抓住对手，拉到身前接招',6),
      move('猛冲拳','向前短冲，一拳将对手打出硬直',4.9),
      {...move('拿哑铃砸！','把哑铃重重砸向地面，冲击波震伤全场并清除敌方飞弹',10.8),short:'哑铃砸'}
    ]},
    { name:'草山羊', skills:[
      {...move('狙击普攻','按住狙击枪连续点射，每 0.88 秒一发，单发伤害 30',.88),short:'普攻'},
      move('狙击','架枪瞄准 0.55 秒，直线射击。上下走位可躲避',7),
      move('后撤步','向后疾退，短暂无敌，拉开射击距离',5),
      move('三连狙','连续射击三次，每发重新瞄准，末发击退',12)
    ]},
    { name:'回民博士', skills:[
      {...move('翠焰法球','按住连续发射绿色法球，每 0.56 秒一发，单发伤害 19',.56),short:'普攻'},
      move('白帽遮眼','投出白色圆帽，命中后遮挡对手视野 3 秒',12),
      move('闪身掌','向前闪身出掌，震退面前的对手',5),
      move('公式风暴','锁定对手脚下区域，连续轰击四次',10.5)
    ]},
    { name:'轴系偏差', extra:move('方向颠倒','立即反转对手的上下左右移动方向，持续 2 秒',15), skills:[
      move('普攻','按住打出三拳，末拳击退',.32),
      move('后羿','召唤后羿连射三箭，每箭重新瞄准对手',4.8),
      move('哪吒','召唤哪吒踏风火轮冲锋，长枪击退沿途对手',6.2),
      move('孙悟空','召唤孙悟空跃至对手上方，金箍棒重砸一片区域',11.5)
    ]}
  ];
  const seals = [
    move('霸体','2.4 秒免受控制，减伤 30%',16),
    move('散','打掉白帽并解控，震退近敌、清除附近飞弹',14),
    move('疾风','向摇杆方向闪移，短暂无敌并加速 3 秒',13)
  ];
  const sub=move('替身','受击时闪至对手身后，短暂无敌',15);
  const actions=[['punch','paper','rush','bolt'],['punch','soup','hook','pot'],['punch','pulldown','drive','dumbbell'],['shot','snipe','backstep','triple'],['orb','cap','dashPalm','formula'],['punch','houyi','nezha','wukong']];
  const duration={paper:.47,rush:.45,bolt:.51,soup:.35,hook:.39,pot:.46,dumbbell:.81,drive:.42,pulldown:.63,
    snipe:.86,backstep:.36,triple:1.46,cap:.55,dashPalm:.47,formula:.72,
    houyi:.50,nezha:.47,wukong:.66};
  const clip=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const bounded=x=>clip(x,arena.left,arena.right);
  const lane=z=>clip(z,-64,64);
  const dec=(v,dt)=>v<=dt+1e-7?0:v-dt;
  const gap=(a,b)=>Math.hypot(a.x-b.x,(a.z-b.z)/.47);
  function player(pick,i){
    const hero=pick&&Number.isInteger(pick.hero)&&heroes[pick.hero]?pick.hero:0;
    const seal=pick&&(pick.seal===1||pick.seal===2)?pick.seal:0;
    return {hero,seal,x:i?962:318,z:0,face:i?-1:1,hp:400,max:400,
      cd:[0,0,0,0,0,0,0],act:'',swing:0,dur:0,moving:false,stun:0,armor:0,coat:0,inv:0,escape:0,blind:0,reverse:0,
      speed:0,flash:0,combo:0,chain:0,hits:0,link:0,safe:0,cc:0,v:0,mark:0,buf:0,wait:0};
  }
  function create(picks=[]){
    return {p:[player(picks[0],0),player(picks[1],1)],shots:[],fx:[],time:60,count:3,win:-1,t:0};
  }
  function effect(s,type,owner,at,life,r=0,n=0){
    const e={type,x:at.x,z:at.z,owner,life,max:life,r,n,face:s.p[owner].face};
    s.fx.push(e);return e;
  }
  function projectile(s,i,type,speed,range){
    const p=s.p[i],q=s.p[1-i],face=p.face;
    const vx=speed*face,dx=Math.max(64,(q.x-p.x)*face);
    const vz=clip((q.z-p.z)*speed/dx,-360,360);
    const life=(type==='soup'?Math.min(range,dx-15):range)/speed;
    s.shots.push({type,owner:i,x:p.x+face*28,z:p.z,face,vx,vz,volley:type==='paper'?p.volley:0,
      sx:p.x,sz:p.z,life,max:life});
  }
  function resetAct(p){
    p.act='';p.swing=p.dur=p.mark=0;
  }
  function substitute(s,i){
    const p=s.p[i],q=s.p[1-i];
    effect(s,'sub',i,p,.52);
    const behind=q.x-q.face*145;
    p.x=behind<arena.left||behind>arena.right?q.x+q.face*145:behind;
    p.z=q.z;p.face=Math.sign(q.x-p.x);
    p.cd[5]=sub.cd;p.inv=.8;
    p.stun=p.v=p.flash=p.cc=p.escape=p.wait=p.buf=p.combo=p.chain=0;
    q.hits=q.link=0;
    resetAct(p);
  }
  function useSeal(s,i,x,y,hits){
    const p=s.p[i],q=s.p[1-i];
    if(p.cd[4]||(p.stun&&p.seal!==1))return;
    p.cd[4]=seals[p.seal].cd;
    if(p.seal===0){
      p.armor=2.4;p.v=0;
    } else if(p.seal===1){
      p.stun=p.v=0;p.inv=.45;
      if(p.act==='hurt')resetAct(p);
      const wave=effect(s,'scatter',i,p,.38,228);
      if(p.blind>0){
        p.blind=0;
        wave.dispelled=true;
      }
      // A homing cap is an effect, separate from regular projectiles.
      // Remove only incoming caps, including one due to land this tick.
      s.fx=s.fx.filter(e=>e.type!=='cap'||e.owner===i);
      if(gap(p,q)<228)hits.push({i,dmg:0,stun:.32,force:1450,breaks:true});
      s.shots=s.shots.filter(a=>a.owner===i||gap(p,a)>228);
    } else {
      effect(s,'wind',i,p,.32,0);
      p.inv=.34;p.speed=3;p.v=0;
      if(Math.hypot(x,y)<.1){x=p.face;y=0}
      const m=Math.hypot(x,y);
      p.x=bounded(p.x+225*x/m);p.z=lane(p.z+116*y/m);
      p.face=Math.sign(q.x-p.x)||p.face;
    }
  }
  function aim(s,i){
    const p=s.p[i],q=s.p[1-i],triple=p.act==='triple';
    p.face=Math.sign(q.x-p.x)||p.face;
    // Freeze the targeted lane for each shot. Reacquire only between rounds.
    const e=effect(s,'aim',i,q,triple?.40:.55,28,p.mark+1);
    e.triple=triple;e.sx=p.x;e.sz=p.z;
  }
  // A summoned ally owns its position, facing and lifetime independently of the caster.
  function summon(s,i,kind){
    const p=s.p[i],q=s.p[1-i],f=p.face;
    let e;
    if(kind==='houyi'){
      e=effect(s,kind,i,p,1.12);
      e.x=clip(p.x-f*137,arena.min+84,arena.max-84);
      e.z=lane(p.z+(p.z>0?-36:36));
    }else if(kind==='nezha'){
      e=effect(s,kind,i,p,.98);
      e.tx=f>0?arena.max-70:arena.min+70;e.tz=q.z;
    }else{
      // The telegraph fits inside the lane, so even from the center either edge is safe.
      e=effect(s,kind,i,q,1.20,132);
    }
    e.sx=kind==='wukong'?bounded(p.x+f*110):e.x;
    e.sz=kind==='wukong'?p.z:e.z;
  }
  function shootArrow(s,e,q){
    const x=e.x+clip((q.x-e.x)*.25,-34,34);
    const dx=q.x-x,dz=q.z-e.z;
    const flight=Math.max(.07,Math.abs(dx)/1320,Math.abs(dz)/420);
    e.face=Math.sign(dx)||e.face;e.n++;
    s.shots.push({type:'arrow',owner:e.owner,x,z:e.z,face:e.face,
      vx:dx/flight,vz:dz/flight,life:Math.max(1.02,flight+.15),flight});
  }
  function begin(s,i,k){
    const p=s.p[i],q=s.p[1-i];
    const a=p.act=actions[p.hero][k];
    p.mark=0;
    if(a==='punch'){
      p.combo=p.chain?p.combo%3+1:1;
      p.chain=.83;p.swing=p.dur=p.combo===3?.49:.32;
    } else {
      p.chain=p.combo=0;p.swing=p.dur=k?duration[a]:heroes[p.hero].skills[0].cd;
    }
    p.cd[k]=k?heroes[p.hero].skills[k].cd:p.dur;
    if(a==='paper')p.volley=(p.volley||0)+1;
    if(a==='bolt')effect(s,'warnBolt',i,q,.65,142);
    if(a==='pot')effect(s,'warnPot',i,q,.49,182);
    if(a==='dumbbell')effect(s,'warnBell',i,p,.55,190);
    if(a==='pulldown'){
      const line=effect(s,'cable',i,q,.38);
      line.sx=p.x;line.sz=p.z;
    }
    if(a==='snipe'||a==='triple')aim(s,i);
    if(a==='backstep'){p.v=0;p.inv=Math.max(p.inv,.28)}
    if(a==='formula')effect(s,'warnFormula',i,q,.55,164);
    if(a==='houyi'||a==='nezha'||a==='wukong')summon(s,i,a);
  }
  // Resolve instant skills before either player moves or takes damage this tick.
  function instantSkills(s,inputs,dt){
    for(const p of s.p){
      p.reverse=dec(p.reverse||0,dt);
      p.coat=dec(p.coat||0,dt);
    }
    for(let i=0;i<2;i++){
      const p=s.p[i],extra=heroes[p.hero].extra;
      if(!extra)continue;
      p.cd[6]=dec(p.cd[6]||0,dt);
      if(!p.cd[6]&&inputs[i]&&inputs[i].hit&&inputs[i].hit[6]){
        p.cd[6]=extra.cd;
        if(p.hero===0){
          p.coat=coat.duration;
          p.stun=p.v=p.cc=0;
          if(p.act==='hurt')resetAct(p);
        }else if(p.hero===5){
          s.p[1-i].reverse=2;
          effect(s,'reverse',i,p,.48);
        }
      }
    }
  }
  function drive(s,i,input,dt,hits){
    const p=s.p[i],q=s.p[1-i],keys=input.hit||[];
    const rawX=Number.isFinite(input.x)?clip(input.x,-1,1):0;
    const rawY=Number.isFinite(input.y)?clip(input.y,-1,1):0;
    const len=Math.max(1,Math.hypot(rawX,rawY));
    const sign=p.reverse>0?-1:1;
    const x=sign*rawX/len,y=sign*rawY/len;
    const escape=keys[5]&&(p.stun>0||p.escape>0);
    for(let k=0;k<6;k++)p.cd[k]=dec(p.cd[k],dt);
    for(const k of ['stun','swing','flash','armor','inv','speed','chain','wait','link','safe','escape','blind'])p[k]=dec(p[k],dt);
    if(!p.link){p.hits=0;q.cc=0}
    if(!p.swing)resetAct(p);
    if(!p.chain)p.combo=0;
    if(!p.wait)p.buf=0;
    p.moving=false;
    if(escape&&!p.cd[5]){substitute(s,i);return}
    p.x=bounded(p.x+p.v*dt);
    p.v=Math.abs(p.v)<1?0:p.v*Math.exp(-10*dt);
    if(keys[4])useSeal(s,i,x,y,hits);
    for(let k=1;k<=3;k++)if(keys[k]&&p.cd[k]<.20){p.buf=k;p.wait=.25}
    if(p.stun)return;
    const canLink=(p.act==='punch'&&p.mark===2&&p.combo<3)||((p.act==='shot'||p.act==='orb')&&p.mark);
    const cancel=canLink&&p.buf&&!p.cd[p.buf];
    if(!p.swing||cancel){
      p.face=Math.sign(q.x-p.x)||p.face;
      if(p.buf&&!p.cd[p.buf]){begin(s,i,p.buf);p.buf=p.wait=0}
      else if(keys[0]&&!p.cd[0])begin(s,i,0);
    }
    const a=p.act,t=p.dur-p.swing;
    const mobility=!a?1:a==='punch'||a==='shot'||a==='orb'?.60:a==='paper'||a==='soup'?.38:.0;
    if(mobility&&Math.hypot(x,y)>.075){
      const step=dt*mobility*(p.speed?1.45:1)*(p.coat?coat.speed:1);
      p.x=bounded(p.x+x*step*345);
      p.z=lane(p.z+y*step*179);
      p.moving=true;
    }
    if(a==='punch'&&!p.mark&&t>=.066){
      p.mark=1;
      p.x=bounded(p.x+p.face*clip(Math.abs(q.x-p.x)-102,0,29));
      if((q.x-p.x)*p.face>=-20&&Math.abs(p.x-q.x)<=174&&Math.abs(p.z-q.z)<=48){
        hits.push({i,dmg:[0,14,16,25][p.combo],stun:p.combo===3?.24:.105,force:p.combo===3?1030:160,melee:true});
      }
    }
    if((a==='shot'||a==='orb')&&!p.mark&&t>=(a==='shot'?.17:.13)){
      p.mark=1;p.face=Math.sign(q.x-p.x)||p.face;
      projectile(s,i,a,a==='shot'?1700:800,span+80);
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
      p.x=bounded(p.x+p.face*dt*1550);
      if(Math.abs(p.x-q.x)<=130&&Math.abs(p.z-q.z)<=52&&(q.x-p.x)*p.face>-29){
        p.mark=1;hits.push({i,dmg:46,stun:.36,force:1320});
      }
    }
    if(a==='drive'&&!p.mark&&t>=.066&&t<.29){
      p.x=bounded(p.x+p.face*dt*1320);
      if(Math.abs(p.x-q.x)<=135&&Math.abs(p.z-q.z)<=48&&(q.x-p.x)*p.face>-20){
        p.mark=1;hits.push({i,dmg:39,stun:.35,force:260});
      }
    }
    if(a==='backstep'&&t<.24){
      p.x=bounded(p.x-p.face*260*Math.min(dt,.24-t)/.24);
    }
    if(a==='cap'&&!p.mark&&t>=.15-1e-7){
      p.mark=1;
      const hat=effect(s,'cap',i,p,.4);
      hat.sx=p.x;hat.sz=p.z;
    }
    if(a==='dashPalm'&&!p.mark&&t>=.08&&t<.30-1e-7){
      p.x=bounded(p.x+p.face*dt*1520);
      if(Math.abs(p.x-q.x)<=151&&Math.abs(p.z-q.z)<=51&&(q.x-p.x)*p.face>-20){
        p.mark=1;hits.push({i,dmg:42,stun:.28,force:790});
      }
    }
  }
  function fly(s,dt,hits){
    s.shots=s.shots.filter(a=>{
      const q=s.p[1-a.owner];
      a.x+=a.vx*dt;a.z=lane(a.z+a.vz*dt);
      a.life=dec(a.life,dt);
      const contact=Math.abs(q.x-a.x)<51&&Math.abs(q.z-a.z)<(a.type==='hook'?37:32);
      if(!contact&&a.life&&a.x>arena.min+44&&a.x<arena.max-44)return true;
      const i=a.owner;
      if(a.type==='soup'){
        effect(s,'burst',i,a,.37,108);
        if(contact||gap(a,q)<=108)hits.push({i,dmg:contact?41:30,stun:.16,force:360});
      } else if(contact&&(a.type==='shot'||a.type==='orb')){
        const bullet=a.type==='shot';
        hits.push({i,dmg:bullet?30:19,stun:bullet?.075:.05,force:bullet?155:65,direction:a.face,burst:a.type+'Hit'});
      } else if(contact&&a.type==='hook'){
        hits.push({i,dmg:31,stun:.53,force:0,pull:true});
      } else if(contact&&a.type==='arrow'){
        hits.push({i,dmg:16,stun:.075,force:115,direction:a.face});
      } else if(contact)hits.push({i,dmg:15,stun:.068,force:165,volley:a.volley});
      return false;
    });
  }
  function fields(s,dt,hits){
    // An aim created by a shot starts counting down on the next simulation tick.
    for(let j=0,n=s.fx.length;j<n;j++){
      const e=s.fx[j];
      e.life=dec(e.life,dt);
      const i=e.owner,q=s.p[1-i];
      const age=e.max-e.life;
      if(e.type==='houyi'&&e.n<3&&age>=.25+.30*e.n-1e-7)shootArrow(s,e,q);
      if(e.type==='nezha'){
        e.z=e.sz+(e.tz-e.sz)*Math.min(1,age/.22);
        e.x=e.sx+(e.tx-e.sx)*clip((age-.22)/.59,0,1);
        const ahead=(q.x-e.x)*e.face;
        if(!e.n&&age>=.22&&age<=.81&&ahead<=104&&ahead>=-30&&Math.abs(q.z-e.z)<=37){
          e.n=1;hits.push({i,dmg:50,stun:.31,force:980,direction:e.face});
        }
      }
      if(e.type==='wukong'&&!e.n&&age>=.75-1e-7){
        e.n=1;
        if(gap(q,e)<=e.r)hits.push({i,dmg:88,stun:.41,force:860,direction:e.face});
      }
      if(e.type==='aim'){
        const p=s.p[i];
        if(p.act!==(e.triple?'triple':'snipe')){e.life=0;continue}
        e.sx=p.x;e.sz=p.z;
        if(!e.life){
          e.type='trace';e.life=e.max=.22;
          e.hit=!q.inv&&(q.x-p.x)*e.face>=0&&Math.abs(q.z-e.z)<=e.r;
          e.x=e.hit?q.x:e.face>0?arena.max:arena.min;
          p.mark=e.n;
          const more=e.triple&&e.n<3;
          if(e.hit)hits.push({i,dmg:more?30:e.triple?36:72,stun:more?.10:.32,force:more?65:700});
          if(more)aim(s,i);
        }
      }
      if(e.type==='cap'){
        const t=1-e.life/e.max;
        e.x=e.sx+(q.x-e.sx)*t;e.z=e.sz+(q.z-e.sz)*t;
        if(!e.life)hits.push({i,dmg:18,blind:3});
      }
      if(e.type==='warnFormula'&&!e.life){
        e.type='formula';e.life=e.max=1.05;e.tick=0;
      }
      if(e.type==='formula'&&e.tick<4&&e.max-e.life>=e.tick*.28-1e-7){
        const last=e.tick===3;
        if(gap(q,e)<=e.r)hits.push({i,dmg:last?28:20,stun:last?.19:.075,force:last?765:0});
        e.tick++;
      }
      if(e.type==='cable'){
        const p=s.p[i];
        if(p.act!=='pulldown'){e.life=0;continue}
        e.x=q.x;e.z=q.z;e.sx=p.x;e.sz=p.z;
        if(!e.life)hits.push({i,dmg:32,stun:.54,cable:true,pull:true});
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
          s.shots=s.shots.filter(a=>a.owner===i);
          hits.push({i,dmg:91,stun:.36,force:650});
        }
      }
      if(!e.life&&e.type==='warnBolt'){
        e.type='bolt';e.life=e.max=.39;
        if(gap(q,e)<e.r)hits.push({i,dmg:82,stun:.44,force:520});
      }
      if(!e.life&&e.type==='warnPot'){
        e.type='pot';e.life=e.max=1.65;e.tick=0;
      }
      if(e.type==='pot'&&e.tick<6&&e.max-e.life>=e.tick*.3-1e-6){
        if(gap(q,e)<e.r)hits.push({i,dmg:17,stun:e.tick?0:.18,force:0});
        e.tick++;
      }
    }
  }
  // Resolve both players' hits only after gathering both commands, allowing trades.
  function resolve(s,hits){
    for(const h of hits){
      const i=h.i,p=s.p[i],q=s.p[1-i];
      if(q.inv)continue;
      if(h.burst)effect(s,h.burst,i,q,.32).face=h.direction;
      // Only the first non-evaded plane of a volley delays the target. A ready
      // skill becomes unavailable for 2s. Normal attacks, seals and sub are exempt.
      if(h.volley&&p.delayedVolley!==h.volley){
        p.delayedVolley=h.volley;
        for(let k=1;k<=3;k++)q.cd[k]+=2;
        if(heroes[q.hero].extra)q.cd[6]+=2;
        effect(s,'delay',i,q,1.45);
      }
      // The cap affects the victim's view only. The match clock drives its duration.
      if(h.blind)q.blind=h.blind;
      if(h.breaks)q.armor=0;
      if(h.dmg){
        p.hits++;p.link=1.05;
        if(h.melee&&p.act==='punch')p.mark=2;
      }
      const scale=clip(1-.1*(p.hits-4),.5,1);
      // Defenses do not stack. Preserve tenths of HP when scaling the usual hit.
      const dmg=q.coat?Math.round(h.dmg*scale)*coat.damage:Math.round(h.dmg*scale*(q.armor?.7:1));
      if(dmg){
        q.hp=Math.max(0,Math.round((q.hp-dmg)*10)/10);q.flash=.12;q.escape=.55;
        effect(s,'hit',i,q,.48,0,Math.round(dmg*10)/10);
      }
      if(q.coat||q.armor||q.safe)continue;
      if(h.pull){
        const cable=effect(s,h.cable?'cablePull':'pull',i,q,.22);
        const side=Math.sign(q.x-p.x)||p.face;
        q.x=bounded(p.x+side*112);
        q.z=p.z;q.v=0;
        if(h.cable){p.face=side;cable.tx=q.x;cable.tz=q.z}
      }else if(h.force)q.v=(h.direction||Math.sign(q.x-p.x)||p.face)*h.force;
      if(h.stun){
        // Only new stagger time counts, so overlapping hits cannot prolong a lock indefinitely.
        const stun=p.hits>4?Math.min(.12,h.stun):h.stun;
        const extra=Math.min(.78-q.cc,Math.max(0,stun-q.stun));
        q.stun+=extra;q.cc+=extra;q.escape=Math.max(q.escape,q.stun);
        if(q.cc>=.78-1e-7){q.safe=q.stun+.85;q.cc=0}
        q.swing=q.dur=q.stun;q.act='hurt';q.moving=false;
        q.mark=q.combo=q.chain=0;
      }
    }
  }
  function separate(p,q){
    if(Math.abs(p.z-q.z)>46||Math.abs(q.x-p.x)>=103)return;
    const left=p.x<q.x?p:q,right=left===p?q:p;
    left.x=clip((left.x+right.x-103)/2,arena.left,arena.right-103);
    right.x=left.x+103;
  }
  function step(s,inputs,dt=1/60){
    if(s.win!==-1)return s;
    dt=Number.isFinite(dt)?clip(dt,0,.05):1/60;
    s.t+=dt;
    if(s.count){s.count=dec(s.count,dt);return s}
    s.time=dec(s.time,dt);
    const hits=[];
    instantSkills(s,inputs,dt);
    drive(s,0,inputs[0]||{},dt,hits);
    drive(s,1,inputs[1]||{},dt,hits);
    separate(s.p[0],s.p[1]);
    fields(s,dt,hits);
    fly(s,dt,hits);
    resolve(s,hits);
    s.fx=s.fx.filter(e=>e.life&&(e.type!=='aim'||s.p[e.owner].act!=='hurt'));
    separate(s.p[0],s.p[1]);
    const a=s.p[0].hp,b=s.p[1].hp;
    if(!a||!b||!s.time)s.win=a===b?2:a>b?0:1;
    return s;
  }
  root.Fight={heroes,seals,coat,arena,sub,create,step};
})(typeof window==='object'?window:globalThis);
