/* Draw duel and team battles from the current snapshot without changing it. */
(function(){
  'use strict';
  const TAU=Math.PI*2, ground=462, ink='#0b1028', white='#fffefa', lemon='#ffde4d';
  const cyan='#74f7ff', hot='#ff6745', violet='#ce8cff', teams=[cyan,'#ff7957'];
  const jade='#53ff9b', gold='#ffd45e';
  const invocations={houyi:'#45eaff',nezha:'#ff583d',wukong:'#ffc53a',bind:'#ff52c8'};
  // Weapon tips relative to the ankle pivot, measured in nominal actor heights.
  const ports={
    shot:[[.557,.767],[.62,.605],[.555,.686],[.534,.486],[.463,.927]],
    orb:[[.35,.665],[.47,.597],[.41,.655],[.255,.946],[.474,.582]]
  };
  // Crown pivots keep the cap attached while crouched, hit or airborne.
  const crowns=[
    [[.092,.992],[.05,.992],[.095,1.008],[.36,.859],[-.003,.995],[.113,.826],[.174,.902],[-.31,.779],[.204,.796]],
    [[.041,1.003],[.108,1.003],[.043,1.003],[-.174,.978],[-.115,.978],[.037,.954],[.168,.953],[-.375,.878],[.204,.789]],
    [[.051,.995],[.12,.995],[.129,.995],[-.015,.973],[.131,.871],[.047,.9],[.164,.953],[-.34,.75],[.171,.793]],
    [[-.045,.992],[.028,.834],[.063,.908],[.015,.729],[-.226,.95],[-.094,.995],[.213,.939],[-.435,.79],[.283,.698]],
    [[-.04,.992],[.05,1],[-.048,.994],[-.041,.959],[.173,.946],[-.011,1.003],[.191,.959],[-.342,.829],[.214,.844]],
    [[.004,.998],[.05,1],[-.019,.998],[.013,.985],[.052,.949],[-.044,.985],[.133,.944],[-.344,.756],[.154,.807]]
  ];
  const impactColors=[cyan,'#ff833a',violet,'#ffae29',jade,gold];
  const clamp=(n,l=0,h=1)=>Math.max(l,Math.min(h,n));
  const atlas=[
    [[28,6,333,431,197,431],[452,21,391,415,658,428],[939,13,305,423,1081,429],[1290,17,484,421,1502,430]],
    [[81,446,256,441,208,880],[444,456,410,429,642,880],[974,447,256,440,1108,880],[1297,455,446,432,1546,880]]
  ];
  const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Shared with the campaign. The collar, sleeves and hem of each pose have
  // individual cut lines in atlas coordinates. The boots and face stay put.
  const quilt=(()=>{
    const panels=[
      [201,155,'M40 68L119 85Q158 96 185 125Q215 155 241 152L249 134L267 125H331V254L267 267L257 274Q213 292 105 271L96 244H40Z'],
      [657,153,'M461 66L606 65Q651 90 681 131Q706 165 739 170L750 144L806 140V250L707 271Q658 253 565 257L555 242H461Z'],
      [1092,152,'M942 57L1024 69Q1081 94 1110 121Q1138 157 1169 156L1178 137H1239V247L1159 242Q1094 205 1017 249L1004 232H942Z'],
      [1533,158,'M1388 76L1492 84Q1549 125 1572 156Q1597 176 1614 175L1650 143L1679 118H1774V235L1595 243L1583 264L1516 290L1434 269L1426 253H1388Z']
    ];
    const clip=n=>Math.min(1,Math.max(0,n));
    function puff(left,still){
      if(still)return 1;
      const a=clip((4-left)/.25);
      return (.26+.74*(1-(1-a)**3)+.13*Math.sin(a*Math.PI))*clip(left/.18)
    }
    function jacket(c,pic,box,pose,left,still){
      if(!(left>0))return;
      const [x,y,w,h,px,py]=box, [cx,cy,outline]=panels[pose],k=puff(left,still);
      const a=pic.width/1774,b=pic.height/887;
      c.save();c.translate(-px,-py);
      if((pose===1||pose===2)&&typeof Path2D==='function'){
        // Running sleeves swing clear of the body, so leave out the small
        // original hands. Keep the head, collar, pants and shoes underneath.
        if(!panels[pose][4])panels[pose][4]=new Path2D(pose===1?
          'M450 0H847V136L743 149L728 174L699 190L750 250H847V438H451V242H558L571 171L450 142Z':
          'M936 0H1248V130L1174 136L1162 173L1145 191L1165 246H1248V438H936V239H1015L1025 172L936 145Z');
        c.save();c.clip(panels[pose][4]);c.drawImage(pic,x*a,y*b,w*a,h*b,x,y,w,h);c.restore()
      }else c.drawImage(pic,x*a,y*b,w*a,h*b,x,y,w,h);
      c.translate(cx,cy);c.scale(1+k*(pose===3?.38:.56),1+k*.32);c.translate(-cx,-cy);
      if(typeof Path2D==='function'){
        if(!panels[pose][3])panels[pose][3]=new Path2D(outline);
        c.clip(panels[pose][3])
      }else{
        c.beginPath();c.rect(x,166,w,81);c.clip()
      }
      c.drawImage(pic,x*a,y*b,w*a,h*b,x,y,w,h);c.restore()
    }
    function coatHalo(c,x,y,h,stretch,left,still){
      const k=puff(left,still),s=h/199,u=still?0:4-left;
      c.save();c.translate(x,y-h*.49);c.scale(s*stretch,s);c.lineJoin='round';
      const radius=84+42*k;
      const light=c.createRadialGradient(0,0,28,0,0,radius*1.33);
      light.addColorStop(0,'#fff9adcc');light.addColorStop(.53,'#ffb00085');light.addColorStop(1,'#ff880000');
      c.globalAlpha=.47+.5*k;
      c.fillStyle=light;c.fillRect(-180,-180,360,360);
      // Facets at each side frame the coat without tinting the fighter.
      for(const dir of [-1,1]){
        c.save();c.scale(dir,1);
        c.beginPath();c.moveTo(35,-98);c.lineTo(radius,-67);c.lineTo(radius-7,11);
        c.quadraticCurveTo(radius-13,64,33,89);c.quadraticCurveTo(radius-34,43,radius-29,5);
        c.lineTo(radius-21,-54);c.closePath();
        c.fillStyle='#ffb81261';c.fill();
        c.beginPath();c.moveTo(37,-100);c.lineTo(radius,-67);c.lineTo(radius-7,11);c.quadraticCurveTo(radius-13,64,37,89);
        c.strokeStyle='#db6803';c.lineWidth=6;c.stroke();c.strokeStyle='#ffed73';c.lineWidth=3.6;c.stroke();
        c.beginPath();c.moveTo(radius-36,-79);c.lineTo(radius,-67);c.lineTo(radius-3,-28);c.strokeStyle='#fffdeb';c.stroke();
        for(let j=0;j<4;j++){
          const t=(u*.86+j*.283+.62+dir*.21)%1;
          c.save();c.translate(radius-14+17*Math.sin(j*8+t*3),83-172*t);
          const r=(3+j*2)*Math.sin(Math.PI*t);
          c.scale(r,r);c.beginPath();c.moveTo(-1,0);c.lineTo(-.2,-.23);c.lineTo(0,-1.6);c.lineTo(.2,-.23);
          c.lineTo(1,0);c.lineTo(.2,.23);c.lineTo(0,1.6);c.lineTo(-.2,.23);c.closePath();c.fillStyle='#ffffde';c.fill();c.restore()
        }
        c.restore()
      }
      c.restore()
    }
    function mark(c,x,y,stretch,team,id,jump=false){
      c.save();c.translate(x,y);c.scale(stretch,1);c.lineJoin='round';
      c.beginPath();c.moveTo(-109,-17);c.lineTo(109,-17);c.lineTo(101,14);c.lineTo(8,14);
      c.lineTo(0,23);c.lineTo(-8,14);c.lineTo(-103,14);c.closePath();
      c.fillStyle='#17132a';c.fill();c.lineWidth=3;c.strokeStyle='#ffdc50';c.stroke();
      c.beginPath();c.moveTo(-108,-16);c.lineTo(-55,-16);c.lineTo(-62,13);c.lineTo(-102,13);c.closePath();
      c.fillStyle=team;c.fill();
      c.textAlign='center';c.textBaseline='middle';c.font='900 21px Arial,"Microsoft YaHei","PingFang SC",sans-serif';
      c.fillStyle='#15172b';c.fillText(id,-82,-.5);
      c.fillStyle='#ffe074';c.fillText(jump?'跳跃 · 减伤60%':'霸体 · 减伤60%',23,-.5,148);
      c.restore()
    }
    return {jacket,halo:coatHalo,mark}
  })();
  const loaded=pic=>pic&&pic.width&&pic.height&&pic.complete!==false;
  // Sole positions measured at an on-screen height of 220. The first entry
  // is the vertical offset, followed by the planted foot or feet (facing right).
  const soles=[
    [[-1,-67,54],[-1,51],[-2,-35]],
    [[-1,-40,40],[-2,61],[-2,-31]],
    [[2,-67,62],[2,61],[3,-29]],
    [[3,-65,53],[5,65],[3,-24]],
    [[4,-68,64],[3,71],[3,-29]],
    [[3,-54,45],[2,76],[2,-44]]
  ];
  // Heel strike / mid-stance / opposite heel / opposite mid-stance.
  // Values are sole x, baseline error, crown x and crown height at h=220.
  const stridePoints=[
    [[53,0,30,205],[-9,-1,22,205],[54,-2,28,198],[-8,-1,28,205]],
    [[55,-1,26,209],[-6,-1,15,211],[53,0,22,200],[-9,-1,25,208]],
    [[56,-1,29,208],[-7,0,20,208],[56,0,20,202],[-9,0,20,207]],
    [[55,0,23,201],[-6,0,31,202],[57,-1,31,197],[-4,-1,36,204]],
    [[56,0,23,203],[-5,0,31,205],[62,0,31,197],[-4,-1,36,204]],
    [[53,-1,22,209],[-10,-1,34,208],[53,0,30,204],[-9,-1,39,209]]
  ];
  // The attack art has its own foot positions, measured at a height of 220.
  const strikeFeet=[
    [[-58,69],[-64,75],[-4],[-78,47],[-30]],
    [[-69,67],[-72,76],[-76,79],[-62,82],[-62,92]],
    [[-63,68],[-65,77],[-9],[-71,72],[-30,57]],
    [[-51,47],[-28,59],[-85,98],[-44,43],[-79,89]],
    [[-63,74],[-36,74],[-89,87],[-67,82],[105]],
    [[-57,72],[-50,85],[-9],[-63,80],[-66,84],[-56,70]]
  ];
  const shadeCache=new WeakMap();
  window.paintArena=function(c,s,images,me,now,preview){
    const t=Number.isFinite(now)?now:s.t||0, canvas=c.canvas;
    const view=Fight.camera(s,me),focus=view.x,edgeL=view.left,edgeR=view.right;
    const visible=p=>!!p&&p.x>=edgeL&&p.x<=edgeR;
    // World hazards can still enter the frame after their caster leaves it.
    // Keep actor-bound feedback attached to visible actors only.
    const fx=(s.fx||[]).filter(v=>{
      switch(v.type){
        case 'aim':case 'trace':return Math.max(v.sx,v.x)>=edgeL&&Math.min(v.sx,v.x)<=edgeR;
        case 'warnBolt':case 'warnPot':case 'warnFormula':case 'formula':case 'pot':
        case 'bolt':case 'burst':case 'wukong':case 'nezha':case 'houyi':
          return v.x+(v.r||130)>=edgeL&&v.x-(v.r||130)<=edgeR;
        case 'cap':return visible(v);
        case 'cable':return visible(v)||visible(s.p[v.owner]);
        case 'cablePull':case 'pull':
          return !!s.p[v.target]&&visible(s.p[v.owner])&&visible(s.p[v.target]);
        case 'bind':return visible(s.p[v.owner])||visible(s.p[v.target]);
        case 'delay':return visible(s.p[v.target]);
        case 'warnBell':case 'bellImpact':return visible(s.p[v.owner]);
        default:return visible(v)
      }
    });
    // Only the rendered actor slides along the cable. Hit tests stay at the
    // destination and neither the simulation nor the remote snapshot is changed.
    for(const v of fx)if(v.type==='cablePull'&&!calm){
      const players=s.p.slice(),i=v.target;
      players[i]=cablePosition(players[i],v.x,v.z,1-v.life/v.max);
      s={...s,p:players}
    }
    const rw=canvas.clientWidth||canvas.width||1280, rh=canvas.clientHeight||canvas.height||720;
    const ratio=clamp(1280*rh/(720*rw),.68,1.72);
    // Camera and art scales never depend on opponents or distance between players.
    // Track the player's floor position, not their vertical knock-up animation.
    const zoom=640/view.halfWidth,stretch=ratio/zoom,size=196;
    const floorY=ground-view.z;
    const bounds=Fight.arena,group=s.p.length>2;
    const order=[];
    for(let i=0;i<s.p.length;i++)if(visible(s.p[i])&&(!group||s.p[i].hp>0))order.push(i);
    order.sort((i,j)=>s.p[i].z-s.p[j].z);
    const depth=bounds.depth||64,deck=ground-depth-33;
    const lock=-1;
    const inView=(x,pad)=>clamp(x,edgeL+pad*stretch,edgeR-pad*stretch);
    const delta=(p)=>p.swing>0&&p.dur?clamp(1-p.swing/p.dur):1;
    const flying=p=>p.air>0||p.vy>0;
    const jumping=p=>!!p.jumping&&p.hp>0&&flying(p);
    const lift=p=>Math.min(p.air||0,floorY+p.z-.8*size-90);
    const statusOf=p=>p.bind>0?'定身':jumping(p)?'跳跃':flying(p)?'浮空':p.blind>0?'僵直':p.stun>0?'硬直':p.armor>0?'霸体':p.safe>0?'保护':p.speed>0?'疾风':'';
    const contacts=fx.filter(v=>v.type==='hit').map(v=>v.age==null?{...v,age:v.max-v.life,style:v.style||(v.n>=28?'heavy':'tap')}:v);
    const landing=i=>fx.find(v=>v.type==='land'&&v.owner===i);
    function aboveHead(p,i){
      const land=landing(i);
      const h=jumping(p)?1:flying(p)?.79:land&&!land.jumping?.78:1;
      return ground+p.z-lift(p)-size*h
    }
    function poly(points,fill,line,width=2,close=true){
      c.beginPath();c.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
      if(close)c.closePath();
      if(fill){c.fillStyle=fill;c.fill()}
      if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
    }
    function oval(x,y,w,h,fill,line,width=2,a=0,b=TAU,rotation=0){
      c.beginPath();c.ellipse(x,y,Math.max(.1,w),Math.max(.1,h),rotation,a,b);
      if(fill){c.fillStyle=fill;c.fill()}
      if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
    }
    function star(x,y,r,n,color,angle=0){
      const ray=[];
      for(let i=0;i<n*2;i++){
        const a=angle+i*Math.PI/n, d=r*(i%2?.19:i%3?.75:1);
        ray.push(x+d*Math.cos(a),y+d*Math.sin(a))
      }
      poly(ray,color)
    }
    function halo(x,y,r,color){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color+'b0');g.addColorStop(.4,color+'50');g.addColorStop(1,color+'00');
      c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
    }
    function type(str,x,y,px,fill,border){
      c.font='900 '+px+'px "Arial Black","Microsoft YaHei","PingFang SC",sans-serif';
      c.textAlign='center';c.textBaseline='middle';
      if(border){c.strokeStyle=ink;c.lineWidth=border;c.strokeText(str,x,y)}
      c.fillStyle=fill;c.fillText(str,x,y)
    }
    // The skyline gets a little parallax. The roof below the fence is painted
    // in world coordinates, with exactly the same transform as the fighters.
    function rooftop(){
      const bg=images.stages;
      // Overscan covers both depth lanes. Translate the sky instead of
      // changing the source aspect ratio as the camera travels up and down.
      const offset=-(focus-640)*.215;
      if(loaded(bg)){
        const bx=(bg.naturalWidth||bg.width), by=(bg.naturalHeight||bg.height)/1619;
        c.drawImage(bg,0,1080*by,bx,362*by,offset-300,-80-view.z,1880,deck+83)
      }else{
        const g=c.createLinearGradient(0,0,0,720);
        g.addColorStop(0,'#161951');g.addColorStop(.49,'#dc739f');g.addColorStop(.5,'#504777');g.addColorStop(1,'#100f36');
        c.fillStyle=g;c.fillRect(-10,-10,1300,740);
        for(let i=0;i<49;i++){
          const x=i*40-320+offset,y=deck-view.z;
          const h=43+(i*79)%92;c.fillStyle=i%2?'#242755':'#353366';c.fillRect(x,y-h,42,h);
          for(let j=0;j<4;j++){c.fillStyle='#ffdba2';c.fillRect(x+8+j*7,y+12-h,3,5)}
        }
      }
      const shade=c.createLinearGradient(0,0,0,720);
      shade.addColorStop(0,'#050827a6');shade.addColorStop(.24,'#15173910');shade.addColorStop(.63,'#1d104000');shade.addColorStop(1,'#050923b3');
      c.fillStyle=shade;c.fillRect(-10,-10,1300,740);
      if(calm)return;
      for(let i=0;i<29;i++){
        const xx=(i*349+t*(8+i%13))%1320-20, yy=380-(t*(9+i%20)+i*91)%330;
        c.globalAlpha=.23+.41*Math.pow(Math.sin(i*7+t*1.8),2);
        if(i%4)oval(xx,yy,1.5,1.4,i%2?'#fdb9e6':'#95e2fe');
        else star(xx,yy,5.6,4,'#ffe7fa',.14)
      }
      c.globalAlpha=1;
    }
    function court(){
      const bg=images.stages,h=ground+382-deck;
      if(loaded(bg)){
        const w=bg.naturalWidth||bg.width,u=(bg.naturalHeight||bg.height)/1619;
        // One court with symmetric margins beyond the two end lines.
        c.drawImage(bg,0,1442*u,w,175*u,bounds.left-600,deck,bounds.right-bounds.left+1200,h)
      }
      const fade=c.createLinearGradient(0,deck,0,deck+h);
      fade.addColorStop(0,'#060f28a6');fade.addColorStop(.06,'#0c173623');
      fade.addColorStop(.26,'#0b184005');fade.addColorStop(.54,'#111a3818');fade.addColorStop(1,'#040d268a');
      c.fillStyle=fade;c.fillRect(edgeL-32,deck,edgeR-edgeL+64,h);
      // Faded midcourt paint gives players a landmark without pointing to a rival.
      c.save();c.translate(640,ground);c.scale(1,.47);
      oval(0,0,102,102,null,'#d2ebff3c',4);
      for(const d of [-1,1])poly([0,98*d,0,218*d],null,'#d2ebff42',4,false);
      type('433',0,3,62,'#d2ebff38',0);c.restore();
      for(const d of [-1,1]){
        const x=d<0?bounds.left:bounds.right;
        c.fillStyle='#0a14396b';c.fillRect(x,deck,d*600,h);
        c.save();c.translate(x,ground);c.scale(d,(depth+13)/87);c.translate(64,0);
        poly([-51,-91,-43,-91,-75,83,-85,83],'#dfe9ff80');
        for(let k=0;k<7;k++){
          const a=-52-4.8*k,y=-91+24*k;
          poly([a,y,a-17,y+8,a-20,y+24,a-3,y+16],'#efbb5848')
        }
        c.restore()
      }
      for(let x=bounds.left;x<=bounds.right;x+=175){
        for(const y of [-depth-12,depth+12])poly([x-19,ground+y,x+19,ground+y],null,'#dbfaff48',2.5,false)
      }
    }
    // Each half cycle is one step of 118 world pixels. Around contact, hold
    // the sole still, then release it smoothly before the next pose.
    function footwork(p,i){
      // Reuse the tucked-knee stride, then reach with the leading shoe on
      // descent. The simulation owns horizontal travel even when stride is 0.
      const jump=jumping(p);
      if(jump){
        const rise=clamp(p.air/148),up=clamp(p.vy/790,-1,1);
        const reach=!calm&&up<-.64;
        const k=reach?0:p.hero<3?1:3;
        const [heel,base,head,top]=stridePoints[p.hero][k];
        const tilt=calm?0:-p.face*(.069+.072*up)/Math.max(1,stretch);
        const height=size*(1-(calm?0:.035*rise)),dy=calm?0:-size*.042*rise;
        const pose=reach?1:2;
        return {jump,walk:false,x:p.x,z:p.z,k,pose,lean:tilt,dy,height,art:false,
          heel,tilt,liftHeel:dy-base*height/220,feet:[],head:[head*height/(220*size),top*height/(220*size)]}
      }
      const walk=p.hp>0&&p.moving&&!Fight.locked(p);
      const beat=walk?(p.stride||0)*4:0,k=Math.round(beat),offset=beat-k;
      const phase=k%4,pose=walk?(phase&1)+1:0;
      const vz=walk?p.walkZ||0:0,vx=p.face*Math.sqrt(Math.max(0,1-vz*vz));
      const length=offset*59,fade=clamp((Math.abs(offset)-.13)/.37);
      const planted=1-fade*fade*(3-2*fade);
      const x=p.x-length*vx*planted,z=p.z-length*vz*(179/345)*planted*.65;
      const lean=pose===2&&p.hero===3?.14*p.face:0;
      const [bottom,...feet]=soles[p.hero][pose];
      const land=!walk&&!calm&&!p.act&&!flying(p)&&landing(i);
      const absorb=land?.jumping?Math.sin(Math.PI*clamp(land.life/land.max)):0;
      const height=walk||calm||p.act?size:size*(1+.005*Math.sin(t*4.5+p.hero)-.075*absorb);
      const dy=-(bottom*Math.cos(lean)+feet[0]*p.face*Math.sin(lean))*height/220;
      const [heel,base,head,top]=stridePoints[p.hero][phase];
      // The torso keeps travelling over the supporting leg. Compensate a
      // rotation about the ankle rather than bouncing the entire sprite.
      const limit=phase===2&&p.hero<3?.026:.072;
      const tilt=calm?0:clamp((p.x-x)/(height*.71),-limit,limit)/Math.max(1,stretch);
      const liftHeel=-(base*Math.cos(tilt)+heel*p.face*stretch*Math.sin(tilt))*height/220;
      return {walk,x,z,k:phase,pose,lean,dy,height,absorb,feet,vz,vx,length,offset,
        art:false,heel,tilt,liftHeel,head:[head/220,top/220]}
    }
    const feet=s.p.map(footwork);
    function avatar(p,x,y,pose,lean,alpha,ctx=c,h0=size,sxScale=stretch){
      if(p.hero>=2){
        const model=p.hero===5?window.Axis:p.hero===4?window.Doctor:p.hero===3?window.Goat:window.Gym;
        const img=p.hero===5?images.axis:p.hero===4?images.doctor:p.hero===3?images.goat:images.gym;
        if(!model||!loaded(img))return false;
        ctx.save();ctx.translate(x,y);ctx.scale(sxScale,1);
        model.draw(ctx,img,pose,0,0,h0,p.face,lean,alpha);
        ctx.restore();return true
      }
      const pic=images.sprites;
      if(!loaded(pic))return false;
      const [sx,sy,w,h,cx,cy]=atlas[+p.hero][pose], scale=h0/(p.hero?432:420);
      const a=(pic.naturalWidth||pic.width)/1774,b=(pic.naturalHeight||pic.height)/887;
      ctx.save();ctx.translate(x,y);ctx.scale(sxScale,1);ctx.rotate(lean);
      ctx.scale(scale*p.face*(p.hero?-1:1),scale);ctx.globalAlpha*=alpha;
      if(p.coat>0&&p.hp>0&&!p.hero)quilt.jacket(ctx,pic,atlas[0][pose],pose,p.coat,calm);
      else ctx.drawImage(pic,sx*a,sy*b,w*a,h*b,sx-cx,sy-cy,w,h);
      ctx.restore();return true
    }
    // Cache compact alpha silhouettes once per hero and pose. Project along
    // the light direction, always away from the skyline, never from the camera.
    function silhouette(p,g,i){
      if(typeof document==='undefined')return null;
      let cache=shadeCache.get(images);
      if(!cache){cache=new Map();shadeCache.set(images,cache)}
      const stride=(g.walk||g.jump)&&!p.coat&&window.StrideArt;
      const land=landing(i);
      const frame=g.walk||g.jump?-1:flying(p)?7:p.blind>0||p.bind>0||p.stun>0?6:land&&!land.jumping?8:
        p.act==='card'&&p.swing>0?cardFrame(p.combo,p.dur-p.swing):
        p.combo>0&&p.swing>0?p.combo-1:-1;
      const source=stride||(frame>=0&&window.CombatArt);
      const key=p.hero*32+(stride?16+g.k:source?4+frame:g.pose);
      const cached=cache.get(key);
      if(cached){g.art=!!stride;return cached}
      let mask=cache.get(-1);
      if(!mask){
        mask=document.createElement('canvas');mask.width=164;mask.height=136;
        cache.set(-1,mask)
      }
      const dark=mask.getContext('2d');
      if(!dark)return null;
      const drawn=source?source.draw(dark,p.hero,stride?g.k:frame,82,128,120,1,0,1,1):
        avatar({hero:p.hero,face:1},82,128,g.pose,0,1,dark,120,1);
      if(!drawn)return null;
      g.art=!!stride;
      dark.globalCompositeOperation='source-in';dark.fillStyle='#090f29';
      dark.fillRect(0,0,164,136);cache.delete(-1);cache.set(key,mask);
      return mask
    }
    function shadow(p,i){
      const g=feet[i],mask=silhouette(p,g,i),air=lift(p),rise=clamp(air/155);
      const k=size/220,y=ground+g.z,x=g.x;
      c.save();c.translate(x,y);c.scale(stretch,1);
      if(mask){
        c.save();c.globalAlpha=g.jump?.32-.10*rise:.29-.15*rise;
        c.translate(-air*.47,air*.21);c.transform(p.face,0,.47,-.21,0,0);
        if(g.jump){c.translate(0,g.dy);c.rotate(g.tilt*p.face)}
        const h=g.jump?g.height:size;
        c.scale(h/120,h/120);c.drawImage(mask,-82,-128);c.restore()
      }
      c.save();c.scale(k*(1-.23*rise),k*.21);
      const pool=c.createRadialGradient(0,0,1,0,0,93);
      pool.addColorStop(0,'#09132b99');pool.addColorStop(.55,'#070f264c');pool.addColorStop(1,'#06092200');
      c.globalAlpha=1-(g.jump?.38:.62)*rise;c.fillStyle=pool;c.fillRect(-94,-94,188,188);c.restore();
      if(!air&&!g.jump&&p.hp>0){
        const hitFeet=p.swing>0&&!p.stun&&p.combo&&['punch','shot','orb','card'].includes(p.act)&&
          strikeFeet[p.hero][p.act==='card'?cardFrame(p.combo,p.dur-p.swing):p.combo-1];
        const contact=g.art?[g.heel]:hitFeet||g.feet;
        for(const foot of contact){
          const sole=foot*p.face*k;
          oval(sole,1,26*k,5*k,'#070c2949');oval(sole,0,18*k,2.8*k,'#05091f73');
          if(!calm&&g.walk&&g.k===2){
            const q=g.offset+.5;
            c.save();
            // Keep the dust where the shoe struck the tile.
            c.translate(sole+(p.x-x-g.length*g.vx)/stretch,p.z-g.z-g.length*g.vz*(179/345));
            c.globalAlpha=.25*Math.sin(Math.PI*q);
            for(let j=-1;j<=1;j++)oval(j*(7+14*q),-3-(j?6:14)*q,6+7*q,3+4*q,'#dbd8e2');
            c.restore()
          }
        }
      }
      c.restore()
    }
    function cyclone(x,y,q,front){
      c.save();c.translate(x,y);c.globalAlpha=clamp(Math.min(q*8,(1-q)*7));
      const theta=q*TAU*5;
      for(let j=0;j<4;j++){
        const r=207-j*14+10*Math.cos(theta+.6*j);
        const line=[],inner=[];
        for(let k=0;k<=28;k++){
          const u=k/28, angle=(front?0:Math.PI)+u*Math.PI;
          const dx=Math.cos(angle),dy=Math.sin(angle);
          const h=-45-33*j+dy*29+13*Math.sin(theta+angle*2+j*1.41);
          const width=Math.sin(u*Math.PI)*(13+7*Math.cos(theta+angle*3));
          line.push(dx*r,h);inner.unshift(dx*(r-6),h+width);
        }
        poly(line.concat(inner),j%2?'#a755ffc4':'#7741f7c4');
        poly(line,null,j%2?violet:'#f0e6ff',3.5,false);
      }
      if(front)for(let j=0;j<8;j++){
        const phi=j*2.37+theta;
        star(194*Math.cos(phi),-85+57*Math.sin(2*phi+j),6+j%3*4,4,j%2?lemon:white,phi)
      }
      c.restore()
    }
    // The same rounded white cap appears in flight, on a fighter and in close-up.
    function whiteCap(near=false){
      const fabric=c.createLinearGradient(-76,-10,76,7);
      fabric.addColorStop(0,'#b0c3de');fabric.addColorStop(.18,'#ecf6ff');
      fabric.addColorStop(.43,'#ffffff');fabric.addColorStop(.73,'#e7eef9');
      fabric.addColorStop(1,'#a5b9d8');
      c.save();c.beginPath();c.moveTo(-76,32);
      c.bezierCurveTo(-73,-28,-41,-46,0,-46);
      c.bezierCurveTo(41,-46,73,-28,76,32);
      c.quadraticCurveTo(0,48,-76,32);c.closePath();
      c.fillStyle=fabric;c.fill();c.lineWidth=near?1:6;c.strokeStyle='#213755';c.stroke();c.clip();
      const seam=(y,color,w)=>{
        c.beginPath();c.moveTo(-76,y);c.quadraticCurveTo(0,y+14,76,y);
        c.strokeStyle=color;c.lineWidth=w;c.stroke()
      };
      seam(-20,'#9bacc8',near?.7:2);seam(-17,'#ffffff',2);
      seam(19,'#9bacc8',near?.7:2.5);seam(24,'#ffffff',2);seam(28,'#b1c0d8',near?.5:1.6);
      for(let i=-3;i<=3;i++){
        const x=22*i,y=6-.00123*x*x;
        c.save();c.translate(x,y);c.rotate(-x*.0025);
        poly([-11,0,0,-15,11,0,0,15],'#bfccdd99','#acbbd3',near?.7:1.6);
        poly([-8,0,0,-11,8,0,0,11],null,white,near?1.6:3);
        poly([-4,0,0,-6,4,0,0,6],'#fff');
        if(near){
          for(const d of [-1,1])poly([8,11*d,11,6*d,14,11*d,11,15*d],'#c4d2e2');
          for(let k=0;k<3;k++)oval(-6+6*k,23,.53,.53,'#8ca4c0')
        }
        c.restore()
      }
      if(near)for(let j=-3;j<=3;j++){
        c.beginPath();c.moveTo(j*8,-45);c.quadraticCurveTo(j*15,-35,j*19,-19);
        c.strokeStyle='#b8cae482';c.lineWidth=.45;c.stroke()
      }
      c.restore()
    }
    function wornCap(p,x,y,pose,lean,head){
      const pop=calm?0:clamp((p.blind-2.82)/.18);
      const goat=p.hero===3;
      let offset=pose===1?29:pose===3?12:5,drop=pose===1?8:0;
      if(goat){
        offset=[0,32,-23,1,-10,5][pose];drop=[0,1,1,0,0,26][pose]
      }else if(p.hero===2){
        if(pose===5){offset=50;drop=32}
        if(pose===4){offset=-4;drop=3}
      }else if(p.hero===4){
        offset=[-3,31,23,1,-2,22][pose]
      }else if(p.hero===5){
        offset=[0,28,17,5,0,11][pose]
      }
      if(head){offset=head[0]*size;drop=(1-head[1])*size}
      c.save();c.translate(x,y);c.scale(stretch,1);c.rotate(lean);
      c.translate(offset*p.face,-size+8+drop-9*pop);
      const k=goat?.385:.47;
      c.scale(k,k);c.rotate(p.face*(-.06+.22*pop));
      whiteCap();c.restore()
    }
    // This overlay lives only on the aiming player's canvas, never in a snapshot.
    function drawAim(a,p){
      if(!a||!p||!p.hp||p.blind)return;
      const x=p.x,y=ground+p.z,u=a.x,v=ground+a.z,r=a.r;
      const color=['#62eaff','#ffb04d','#cd9bff','#ff7873','#67ffae','#ffd66d'][p.hero];
      c.save();c.lineJoin='round';
      if(a.kind==='area'){
        oval(u,v,r,r*.47,color+'32',color,3);
        oval(u,v,r*.84,r*.395,null,white,1.4);
        poly([u-13,v,u+13,v],null,white,3,false);
        poly([u,v-12,u,v+12],null,white,3,false)
      }else{
        poly([x,y-r,u,v-r,u,v+r,x,y+r],color+'28',color,2);
      }
      c.setLineDash([13,8]);
      poly([x,y,u,v],null,white,2.5,false);c.setLineDash([]);
      const px=clamp(u,edgeL+34,edgeR-34),py=y+(v-y)*(px-x)/(u-x||1);
      c.translate(px,py);c.rotate(Math.atan2(v-y,u-x));
      poly([-19,-11,3,0,-19,11,-12,0],white,ink,1.8);
      c.restore();
      if(a.kind==='area'&&!visible(a))type('屏外 '+Math.round(Math.abs(u-x)),px-a.face*52,py-23,18,color,ink)
    }
    function flyingCap(v){
      const u=clamp(1-v.life/v.max),end={x:v.tx,z:v.tz};
      const sx=v.sx+size*.42*stretch*v.face;
      const arc=q=>[sx+(end.x-sx)*q,ground+v.sz+(end.z-v.sz-(end.air||0))*q-size*(.63+.37*q)-414*q*(1-q)];
      const [x,y]=arc(u);
      for(const d of [-1,0,1]){
        const trail=[];
        for(let i=0;i<=10;i++){
          const [px,py]=arc(clamp(u-.23+.023*i));
          trail.push(px,py+12*d)
        }
        poly(trail,null,d?'#48ff91cf':'#d8ffabdb',d?4:9,false)
      }
      halo(x,y,77,'#00fb75');
      c.save();c.translate(x,y);c.scale(.52*stretch*v.face,.52);
      c.rotate(-.28+.36*u+.14*Math.sin(u*TAU*2));
      whiteCap();c.restore();star(x+36*stretch,y-11,13,4,white,u*4)
    }
    function coveredView(seconds){
      // Draw after the camera so only the local battlefield is obscured.
      // Touch controls and status bars live in the DOM, above this canvas.
      const left=clamp(seconds/3),fall=calm?0:Math.pow(clamp(1-(3-seconds)/.23),3);
      const shade=c.createLinearGradient(0,0,0,720);
      shade.addColorStop(0,'#051a2a87');shade.addColorStop(.18,'#091932');
      shade.addColorStop(.59,'#0a2840');shade.addColorStop(.78,'#08152b');shade.addColorStop(1,'#04122599');
      c.save();c.fillStyle=shade;c.fillRect(-10,-10,1300,740);
      c.translate(640,312);c.scale(Math.min(ratio,1.03),1);
      halo(0,0,399,'#08784c');
      c.save();c.translate(0,7-200*fall);c.rotate(-.05-.18*fall);c.scale(3.6,3.6);
      whiteCap(true);c.restore();
      const victim=s.p[me];
      const scatter=Fight.canCleanse(victim),sub=Fight.canSub(victim);
      const tip=scatter?(sub?'用「散」或「替身」解帽':'按「散」打掉白帽'):sub?'按「替身」脱身':'无法移动或出招';
      type(tip,0,280,28,gold,5);
      c.translate(0,210);
      const remaining=(Math.ceil(seconds*10-1e-6)/10).toFixed(1);
      c.save();c.transform(1,0,-.10,1,0,0);
      type('白帽僵直',-68,-8,35,white,4);
      type(remaining+'秒',83,-9,40,gold,4);c.restore();
      poly([-148,26,148,26],null,'#3b5165',9,false);
      poly([-148,26,-148+296*left,26],null,jade,7,false);
      star(-148+296*left,26,12,4,white);c.restore()
    }
    function bindRing(p){
      const f=invocations.bind,phase=calm?0:t*4;
      c.save();c.translate(p.x,ground+p.z+3);c.scale(stretch,1);
      c.globalAlpha*=clamp(p.bind*8);
      oval(0,0,108,29,'#510c34a3',f,3);
      // A stationary seal. The outer rim drains with the two-second lock.
      oval(0,0,116,34,null,ink,8);
      oval(0,0,116,34,null,gold,5,-Math.PI/2,TAU*clamp(p.bind/2)-Math.PI/2);
      poly([-96,0,0,-27,96,0,0,27],null,'#ffbdd6',3);
      for(const sign of [-1,1]){
        c.save();c.scale(sign,1);
        const h=33+3*Math.sin(phase);
        poly([60,-4,88,-h-27,104,4,84,13],'#e00a687d',f,3);
        poly([74,-7,88,-h,98,-7,88,7],'#a80d50',gold,2.5);
        star(88,-h,11,4,white);
        c.restore()
      }
      c.restore()
    }
    function bindFlash(v){
      const q=clamp(1-v.life/v.max),d=v.quest?{x:v.tx,z:v.tz}:s.p[v.target];
      if(!d)return;
      const gap=calm?0:67*(1-clamp(q*2.6))**2;
      c.save();c.translate(d.x,ground+d.z-(d.air||0)-84);c.scale(stretch,1);
      c.globalAlpha*=clamp((1-q)*2.6);
      halo(0,0,99,invocations.bind);
      for(const sign of [-1,1]){
        c.save();c.scale(sign,1);c.translate(gap,0);
        const band=[-72,-47,-55,-49,77,37,59,51];
        poly(band,'#b51c59',ink,4);poly(band,null,gold,2);
        poly([-56,-39,60,38],null,'#ff91aa',3,false);
        c.restore()
      }
      // Close the shackle when the bands meet.
      oval(0,-9-gap*.3,16,18,null,ink,12,Math.PI,TAU);
      oval(0,-9-gap*.3,16,18,null,white,7,Math.PI,TAU);
      poly([-23,-11,23,-11,23,14,0,27,-23,14],gold,ink,4);
      poly([0,-7,9,5,0,18,-9,5],'#a91148');
      if(!calm)star(21,-11,27*clamp(1-Math.abs(q-.41)*4),4,white,q);
      c.restore()
    }
    // A ground seal identifies the independent attacks even if the caster is hit.
    function seal(x,y,r,h,tint,q,alpha){
      c.save();c.translate(x,y);c.globalAlpha*=clamp(alpha);
      oval(0,0,r,h,'#0c18369c',tint,3);
      oval(0,0,r*.76,h*.76,tint+'33',white,1.5);
      for(let k=0;k<6;k++){
        const a=k*TAU/6+(calm?0:q);
        oval(0,0,r+6,h+4,null,tint,4,a,a+.64);
        const x=(r+7)*Math.cos(a),y=(h+4)*Math.sin(a);
        poly([x-5,y,x,y-5,x+5,y,x,y+5],white)
      }
      c.restore()
    }
    function spiritFloor(v){
      const tint=invocations[v.type],age=v.max-v.life,y=ground+v.z;
      if(v.type==='wukong'){
        const q=clamp(age/.75),r=v.r;
        seal(v.x,y,r,r*.47,tint,q*2,Math.min(age*14,v.life*5));
        if(q<1){
          oval(v.x,y,r*q,r*.47*q,'#ff422957','#fffbb1',4);
          for(const d of [-1,1]){
            const x=v.x+d*(r+18);
            poly([x,-11+y,x-15*d,y,x,11+y],null,white,4,false)
          }
        }else{
          const fall=v.life/.45,impact=1-fall*fall;
          for(let i=0;i<10;i++){
            const a=i*TAU/10,dx=Math.cos(a)*r*impact,dy=.47*Math.sin(a)*r*impact;
            const crack=[v.x,y,v.x+dx*.5+dy*.16,y+dy*.54,v.x+dx*.62,y+dy*.47,v.x+dx,y+dy];
            poly(crack,null,ink,6*fall+1,false);poly(crack,null,tint,3*fall+.5,false)
          }
          oval(v.x,y,1.35*r*impact,.58*r*impact,null,'#fff2ab',14*fall+1)
        }
      }else if(v.type==='nezha'&&age<.3){
        c.save();c.globalAlpha=clamp((.3-age)*8);
        const y=ground+v.tz,start=ground+v.sz;
        poly([v.sx,start-37,v.tx,y-37,v.tx,y+37,v.sx,start+37],'#ff422539');
        c.setLineDash([23,11]);
        for(const d of [-37,37])poly([v.sx,start+d,v.tx,y+d],null,'#ff9477',3,false);
        c.restore()
      }
    }
    function archerLift(v){
      const edge=clamp((173-Math.min(v.x-bounds.min,bounds.max-v.x))/89);
      return 36+85*edge
    }
    function summon(v){
      const age=v.max-v.life,d=v.face,color=invocations[v.type];
      const enter=clamp(age/.12),opacity=Math.min(enter,clamp(v.life/.15));
      const archer=v.type==='houyi',rider=v.type==='nezha';
      let x=v.x,y=ground+v.z,pose=0,lean=0,h=size*.91;
      c.save();c.globalAlpha=opacity;
      if(archer){
        const since=age-(.25+(v.n-1)*.3);
        pose=v.n>0&&since<.142?1:0;
        const recoil=pose&&!calm?Math.sin(Math.PI*clamp(since/.142)):0;
        lean=-.064*recoil*d;
        // Leave enough room above the summoner's shoulder at a wall.
        y-=archerLift(v);
        seal(x,y,84*stretch,16,color,age*2,1)
      }else if(rider){
        pose=age<.22?2:3;
        const prep=1-clamp((age-.15)/.085);
        x-=d*120*stretch*prep;
        y-=24+56*prep+8*Math.sin(Math.PI*clamp((age-.22)/.59));
        if(age<.22)seal(x,y,89*stretch,15,color,age*7,1);
        if(age>=.22){
          c.save();c.translate(x,y);c.scale(d*stretch,1);
          for(let j=0;j<7;j++){
            const py=-j*18-9,r=97+106*((age*5+j*.27)%1);
            poly([-r,py-6,26,py-10,64,py,-8,py+6],j%2?'#ff343994':'#ffae3abf');
            if(j<3)poly([-r*1.25,py-3,39,py,-102,py+3],'#fff6c6')
          }
          c.restore()
        }
      }else{
        const q=clamp((age-.10)/.65),u=q*q*(3-2*q);
        pose=q<.81?4:5;
        x=v.sx+(v.x-d*size*.96*.47*stretch-v.sx)*u;
        y=ground+v.sz+(v.z-v.sz)*u-107*4*q*(1-q);
        lean=d*(pose===4?-.11*q:.08*Math.sin(Math.PI*clamp((q-.81)/.19)));
        h=size*.96;
        if(q>.72&&v.life>.33){
          const arc=clamp((q-.72)/.28);
          c.save();c.translate(x,y-80);c.scale(d*stretch,1);
          oval(0,0,139,144,null,'#fe862b91',26,-2.36,-2.36+arc*2.86);
          oval(0,0,148,154,null,lemon,6,-2.36,-2.36+arc*2.86);
          c.restore()
        }
      }
      c.translate(x,y);c.scale(stretch,1);
      halo(0,-86,148,color);
      if(!calm)for(let i=0;i<8;i++){
        const u=(age*1.46+i*.37)%1;
        star((i%2?1:-1)*(55+38*Math.sin(i*7+u)), -12-u*165,3+7*Math.sin(u*Math.PI),4,i%3?color:white,i+u)
      }
      if(window.Spirit&&loaded(images.spirit)){
        const scale=1-(1-enter)*(1-enter)*.38;
        Spirit.draw(c,images.spirit,pose,0,0,h*scale,d,lean,1)
      }
      if(rider&&pose===3){
        c.save();c.scale(d,1);c.translate(h*.68,-h*.55);
        halo(0,0,48,'#ff6e14');star(0,0,20,4,lemon,t*5);
        poly([-32,-3,25,0,-32,3],white);c.restore()
      }
      if(archer||rider||age<.25||age>.72){
        const w=rider?34:archer?34:45;
        c.translate(0,17);
        poly([-w-8,0,-w,-14,w,-14,w+8,0,w,14,-w,14],'#0b0d2bdc',color,2);
        type(archer?'后羿':rider?'哪吒':'孙悟空',0,0,22,white,2)
      }
      c.restore()
    }
    function staffImpact(v){
      const fall=v.life/.45,r=v.r,impact=1-fall;
      c.save();c.translate(v.x,ground+v.z);
      c.globalAlpha=clamp(fall*2);
      for(let j=0;j<13;j++){
        const a=j*TAU/13,x=Math.cos(a)*r*(.42+.63*impact),y=r*.43*Math.sin(a);
        const y1=y-(39+j%4*29)*Math.sin(Math.PI*impact);
        if(fall>.43)poly([x*.57,y*.42,x*1.35,y1,x*.83,y*.56],j%2?'#ff8515ba':'#fff691c9');
        poly([x-8,y1,x-2,y1-9,x+8,y1-6,x+5,y1+5],j%2?gold:'#ff9a35',ink,2.4)
      }
      star(0,-15,74*fall,9,lemon,impact);star(0,-18,55*fall,6,white,impact+.15);
      c.restore()
    }
    // Read the combat clock directly, including short attacks that fit between
    // two network updates. These effects never advance or mutate that clock.
    function basicLight(p,move,x,y,lean,age,custom,charging){
      const h=p.hero,j=p.combo-1,rel=age-move.at,last=j===4,col=impactColors[h];
      const warm=clamp(1+rel/move.at),fade=clamp(1-Math.max(0,rel)/(last?.28:.18));
      if(!fade)return;
      c.save();c.translate(x,y);c.scale(stretch,1);c.rotate(lean);c.scale(p.face*size,size);
      if(h===3||h===4){
        const gun=h===3,tip=!custom?(gun?[.693,.65]:[.439,.625]):
          charging?(gun?[.415,1.02]:[.018,.535]):ports[p.act][j];
        c.translate(tip[0],-tip[1]);c.scale(.005,.005);
        const flash=clamp(1-rel/(last?.2:.125));
        c.globalAlpha*=warm*flash;
        if(!gun){
          const r=[25,30,35,30,46][j]+(1-fade)*14;
          halo(0,0,r*2.35,'#00f78a');
          c.save();c.scale(.51,1);emeraldRing(r,age*(j===1?-9:8));c.restore();
          if(j===2||last)oval(-10,0,r*.53,r*1.36,null,'#9bff82',3,-.6,4.75,-.36);
          if(rel<=0)star(0,0,r*warm,5,white,age*6);
          for(let k=0;k<4+j;k++){
            const f=(k*.41+age*3)%1;
            star(r*f,(k%2?-1:1)*r*(.37+f)-f*f*(j===3?45:11),9*(1-f),4,k%2?'#c5ff84':'#53ffaf',k)
          }
        }else if(rel>=0){
          if(last&&custom)c.rotate(-.39);
          const scale=flash*[.88,.79,1,.71,1.32][j];
          c.scale(scale,scale);halo(4,0,62,col);
          if(last)oval(5,0,15,62,null,white,5,0,TAU,-.19);
          poly([-8,0,14,-12,32,-41,29,-12,70,-23,47,-5,101,1,46,7,65,20,25,14,28,38,10,10],'#ff9417');
          poly([-6,0,16,-8,25,-23,23,-6,82,0,23,6,24,20,12,8],white);
          for(let k=0;k<j+2;k++){
            const z=(k%2?1:-1)*(14+k*4);
            poly([22,z,61+5*k,z*1.53],null,k%2?white:lemon,2,false)
          }
        }else if(last){
          halo(0,0,50*warm,col);star(0,0,23*warm,4,white,age*7)
        }
        c.restore();return
      }
      // A straight impact, a sweeping trail, a short knee, a follow-up,
      // and a finisher. The curved ribbons follow the joint or weapon tip.
      c.scale(.005,.005);
      const u=clamp((rel+.052)/.165),rise=move.lift>0,smash=move.slam;
      c.globalAlpha*=warm*fade;
      if(h===1&&(j===2||j===3)){
        const r=move.reach*.86*(.36+.64*warm)*(j===3?fade:1);
        for(let k=0;k<3;k++){
          const path=[];
          for(let n=0;n<=16;n++){
            const f=n/16;
            path.push(41+r*f,-104+Math.sin(f*8-6*u+k*.52)*(j===2?39:17)+k*5+(j===3?19:0))
          }
          poly(path,null,'#a63d15',6,false);poly(path,null,k===1?white:gold,3.6,false)
        }
      }
      if(!j||h===0&&j===3){
        const thick=j===3?62:h===1?9:21;
        for(const d of [-1,1]){
          const edge=d*thick;
          poly([0,-117+edge,93,-123+edge,102+51*u,-114+edge*.52,45,-111+edge],col+'c5');
          poly([29,-115+edge,102+51*u,-114+edge*.52,85,-119+edge],white)
        }
      }else if(h!==1||j!==2&&j!==3){
        const high=rise||j===2,sign=high?-1:1;
        const half=last?114:high?66:52;
        const base=smash?-115:high?-110:-103,radius=last?129:j===2?95:122;
        c.save();c.translate(0,base+sign*(u-.5)*half);c.scale(1,sign);
        c.beginPath();c.moveTo(21,-half);
        c.quadraticCurveTo(radius+78,-half*.47,radius-8,half);
        c.quadraticCurveTo(radius+14,-half*.22,21,-half);c.fillStyle=col+'c5';c.fill();
        c.beginPath();c.moveTo(46,-half*.84);c.quadraticCurveTo(radius+56,-half*.35,radius-9,half*.97);
        c.quadraticCurveTo(radius+34,-half*.33,46,-half*.84);c.fillStyle=white;c.fill();
        c.restore()
      }
      if(h===1&&(last||j===1)){
        for(let k=0;k<8;k++){
          const phase=(k/7-.5),a=phase*2+u*.37;
          oval(95+Math.sin(a)*(38+u*64),-90-(last?155:62)*u*Math.cos(a)+48*u*u,4+k%4,12,col,lemon,2,0,TAU,a)
        }
      }
      if(rel>=0){
        const x0=(j===2?90:126)+u*22,y0=-103+(smash?87:rise?-83:j===2?-25:0)*u;
        star(x0,y0,(last?40:25)*fade,5,white,j*.42);
        if(smash)oval(116,-5,110*u,24*u,null,violet,9*fade+1);
        if(!calm)for(let k=0;k<j+2;k++){
          const a=(k*.67+j)*2;
          star(x0+Math.sin(a)*63*u,y0+Math.cos(a)*63*u,8*fade,4,k%2?white:col,a)
        }
      }
      c.restore()
    }
    function reaction(p,x,y,land){
      if(land?.jumping){
        // A light scatter at the actual contact point, even if the fighter
        // has already moved or started another action.
        if(!calm){
          const q=clamp(1-land.life/land.max);
          c.save();c.translate(land.x,ground+land.z);c.scale(stretch,1);
          c.globalAlpha=.68*(1-q);
          for(const d of [-1,1])for(let j=0;j<3;j++){
            const dx=24+j*17+q*(22+j*8),dy=(8+j*4)*Math.sin(Math.PI*q);
            oval(d*dx,-dy,7+q*8,3+j*1.5,'#eaf5ffbd')
          }
          c.restore()
        }
        land=null
      }
      if(land){
        const q=clamp(1-land.life/land.max),r=land.slam?154:93;
        c.save();c.translate(land.x,ground+land.z);c.scale(stretch,1);c.globalAlpha*=1-q;
        oval(0,0,r*Math.sqrt(q),r*.21*Math.sqrt(q),null,land.slam?violet:white,8-6*q);
        for(let k=0;k<8;k++){
          const f=k/8,dx=Math.cos(f*TAU)*r,dy=Math.sin(f*TAU)*r*.2;
          oval(dx*(.39+.64*q),dy-29*Math.sin(q*2.9)-5*(k%3),9+q*19,10+q*10,'#e4ebff90')
        }
        c.restore()
      }
      if(!flying(p)||jumping(p)||calm)return;
      c.save();c.translate(x,y);c.scale(stretch,1);
      c.globalAlpha=clamp(Math.abs(p.vy)/640)*.77;
      for(let j=0;j<5;j++){
        const px=(j-2)*33,py=-48-15*Math.sin(t*17+j);
        const trail=clamp(p.vy*.13,-93,118);
        poly([px-3,py,px+1,py+trail,px+3,py],j%2?'#b4ecff':white)
      }
      c.restore()
    }
    // Retain the original timing for campaign and fallback frames.
    function rangedPose(act,age,d,moving,stage=1){
      if(act==='card'){
        const rel=age-Fight.strikes[5][stage-1].at;
        const wind=clamp(-rel*10),snap=calm?0:Math.sin(Math.PI*clamp(rel/.16));
        const pose=rel<-.045?4:rel>.23?0:5;
        return {pose,lean:calm?0:d*(snap*(stage===5?.083:.05)-wind*.04),dx:0,dy:0}
      }
      const shot=act==='shot',fire=shot?.17:.13,rest=age>(shot?.55:.35);
      const kick=calm?0:Math.sin(Math.PI*clamp((age-fire)/.145));
      const pose=rest?(moving?(shot?1:1+Math.floor(t*10)%2):0):
        shot?(age<.076||age>.405?4:5):(age<.05?0:5);
      return {pose,lean:-d*(shot?.046:.026)*kick,
        dx:-d*kick*(shot?8:3)*stretch,dy:!calm&&moving?-Math.abs(Math.sin(t*31.4))*4:0}
    }
    // The suit atlas has separate draw, raised-card and open-hand poses.
    // Both the shadow and the throwing hand follow the same release clock.
    function cardFrame(stage,age){
      const rel=age-Fight.strikes[5][stage-1].at;
      if(rel>=-1e-6)return stage%2?0:1;
      if(stage%2&&rel>-.057)return 3;
      return stage===5?4:5
    }
    function cardPort(stage){
      return stage%2?[.51,.76]:[.525,.59]
    }
    function gildedCard(angle,last){
      c.save();c.rotate(angle);
      if(last)c.scale(1.25,1.25);
      const edge=[-14,-23,14,-23,17,-20,17,20,14,23,-14,23,-17,20,-17,-20];
      poly(edge,last?'#ffcc3d':'#b5103e',ink,6);
      poly(edge,null,last?white:gold,3);
      poly([-13,-18,13,-18,13,18,-13,18],null,last?'#bc5217':'#ffbd73',1.5);
      poly([0,-13,10,0,0,13,-10,0],last?'#cb1142':gold,white,1.6);
      poly([0,-10,0,9,-7,0],last?'#ff4242':'#fff7ba');
      for(const d of [-1,1])oval(9*d,14*d,2,2,last?'#be2137':white);
      c.restore()
    }
    function emeraldRing(r,phase){
      c.save();c.rotate(phase);
      oval(0,0,r,r,'#0163404a','#0a573f',6);
      oval(0,0,r,r,null,'#68ffae',3);
      oval(0,0,r*.79,r*.79,null,'#c4ff87',1.8);
      for(let j=0;j<6;j++){
        c.rotate(TAU/6);
        const w=r*.11;
        poly([r-w*2,0,r,-w,r+w*2,0,r,w],white,'#07bb68',1.8);
        oval(0,0,r*.91,r*.91,null,white,2,.24,.55)
      }
      c.restore()
    }
    function rangedHand(act,age,d,x,y,h,lean,pose,stage=1,custom=false){
      if(act==='card'){
        const rel=age-Fight.strikes[5][stage-1].at,last=stage===5;
        if(rel>.13)return;
        const frame=custom?cardFrame(stage,age):-1;
        const tip=!custom?(pose===4?[-.30,.963]:[.45,.71]):frame===5?[.035,.59]:
          frame===4?[-.155,1.027]:frame===3?[.46,.748]:cardPort(stage);
        c.save();c.translate(x,y);c.scale(stretch,1);c.rotate(lean);c.scale(d*h/196,h/196);
        c.translate(196*tip[0],-196*tip[1]);
        const fade=clamp(1-rel/.13);
        c.globalAlpha*=fade;
        halo(0,0,last?68:44,last?'#ffb223':'#ff3358');
        if(rel<0)star(10,-11,10+6*clamp(1+rel*10),4,white,age*8);
        else{
          const k=1-fade,dy=(stage%2?-1:1)*18;
          poly([-53,dy,3,-6*fade,41*k,0,0,7*fade],gold);
          star(3,0,(last?37:25)*fade,4,white,-.4+k);
          if(last)oval(2,0,13+12*k,25+36*k,null,white,3,0,TAU,.32)
        }
        c.restore();return
      }
      if(pose!==5)return;
      const shot=act==='shot',q=age-(shot?.17:.13);
      c.save();c.translate(x,y);c.scale(stretch,1);c.rotate(lean);c.scale(d,1);
      c.translate(h*(shot?.693:.439),-h*(shot?.65:.625));
      if(shot&&q>=0&&q<.152){
        const k=1-q/.152;
        c.scale(k,k);halo(4,0,66,'#ffae13');
        poly([-5,0,14,-12,32,-41,29,-12,70,-23,47,-5,101,1,46,7,65,20,25,14,28,38,10,10],'#ff9417');
        poly([-5,0,16,-8,25,-23,23,-6,82,0,23,6,24,20,12,8],white);
        star(0,0,25,6,'#ffffa7',.2)
      }else if(!shot&&q<.214){
        const k=clamp(1-q/.214);
        c.globalAlpha*=k;
        halo(0,0,69,'#00f78a');
        c.save();c.scale(.48,1);emeraldRing(33+14*(1-k),age*7);c.restore();
        if(q<=0)star(0,0,18+q*100,4,white,age*3);
        for(let j=0;j<6;j++){
          const u=(j*.41+age*3)%1;
          star(8+29*u,(j%2?-1:1)*(10+u*(14+j)),6*(1-u),4,'#bcff6a',j)
        }
      }
      c.restore()
    }
    function rangedMissile(b,port){
      const shot=b.type==='shot',card=b.type==='card',d=b.face,spd=Math.abs(b.vx)||1;
      if(card)port=cardPort(b.combo);
      const actor=s.p[b.owner];
      const start=b.quest?actor.x:(Number.isFinite(b.sx)?b.sx:actor.x);
      const travel=Math.abs(b.x-start)/stretch;
      // Collision starts near the body for point-blank hits. Keep the tracer
      // behind the muzzle flash until the projectile clears the sprite.
      if(travel<size*(port?port[0]-.055:shot?.649:.405))return;
      const lift=b.lift||0;
      const base=card?.67:shot?.65:.625;
      const offset=port?base+(port[1]-base)*clamp(1-(travel/size-port[0])/1.9):base;
      c.save();c.translate(b.x,ground+b.z-lift-size*offset);c.scale(d*stretch,1);
      c.rotate(Math.atan2(b.vz||0,spd/stretch));
      if(card){
        const last=b.combo===5,l=clamp(travel-size*.38,22,last?178:136);
        const phase=calm?-.32:(travel-size*port[0])*(b.combo%2?1:-1)*(b.combo===3?.029:.019);
        halo(0,0,last?76:52,last?'#ffbd29':'#ff1c4c');
        poly([-l,0,-23,-16,4,0,-23,16],'#ed114ec9');
        poly([-l*.82,0,-19,-7,7,0,-19,7],last?white:gold);
        for(const side of [-1,1]){
          const w=side*(16+Math.sin(phase)*4);
          poly([-l*.7,w*1.6,-16,w*.5,-7,w],last?lemon:'#ffb23d');
          if(l>60)star(-l*(side>0?.43:.72),w,7,4,white,phase)
        }
        gildedCard(phase,last);
        if(last)star(19,-21,16,4,white,phase*.5);
        c.restore();return
      }
      if(port&&b.combo===5){
        c.scale(1.25,1.25);
        oval(-4,0,shot?15:28,40,null,shot?lemon:jade,3,0,TAU,.25)
      }
      if(shot){
        const l=clamp(travel-size*.68,27,242);
        halo(0,0,42,'#ffaf05');
        poly([-l,0,-19,-8,19,0,-19,8],'#ff671bde');
        poly([-l*.89,0,-11,-4,19,0,-11,4],'#fff383');
        poly([-l*.61,0,14,0],null,white,3,false);
        poly([-16,-6,6,-6,22,0,6,6,-16,6],'#ffbd0b','#7a3211',1.7);
        poly([-13,-2,5,-2,13,0,-13,1],white);
        if(!calm)for(let j=1;j<=4;j++){
          const f=(j*.244+t*3)%1,y=(j%2?1:-1)*(6+f*9);
          poly([-f*l*.82,y,-f*l*.82-15,y+1],null,j%2?white:lemon,2,false)
        }
      }else{
        const l=clamp(travel-size*.38,27,121),phase=calm?0:t*10;
        halo(0,0,68,'#02ff88');
        for(const side of [-1,1]){
          const q=7*Math.sin(phase*1.5+side);
          poly([6,0,-l,side*(14+q),-l*.48,side*(17+q),-l*.65,side*(31+q),-4,side*21],'#00df73cc');
          poly([6,0,-l*.78,side*(14+q),-12,side*15],'#bbff70');
          if(!calm)for(let j=0;j<4;j++){
            const a=(j*.256+t*2.4+.1*side)%1;
            star(-l*a,side*(17+17*a+Math.sin(a*25)*6),7-5*a,4,j%2?'#adff5c':'#54ffae',phase+j)
          }
        }
        oval(0,0,23,23,'#00684c','#084d3c',3);
        oval(0,0,20,20,'#02dc7c','#89ffb2',3);
        oval(0,0,13,13,'#caff74');
        star(0,0,21,4,white,phase*.5);
        oval(0,0,32,13,null,white,2.8,.2,5.8,-.97+.16*Math.sin(phase))
      }
      c.restore()
    }
    function cablePosition(o,x,z,u){
      const a=calm?0:(1-clamp(u))**2;
      return {...o,x:o.x+(x-o.x)*a,z:o.z+(z-o.z)*a}
    }
    function pullPose(age,d){
      return {pose:age<.06||age>=.38?0:3,
        lean:calm?0:d*(age<.38?.07:-.16*Math.sin(Math.PI*clamp((age-.38)/.24)))}
    }
    function cableLine(owner,target,d,age,retract){
      const progress=retract?1:clamp(age/.34),a=retract?clamp(age/.28):0;
      const x=owner.x+d*stretch*size*(retract?.18:.46),y=(owner.y||ground)+owner.z-size*(retract?.55:.64);
      const point=ground+target.z-(target.air||0)-100;
      const px=x+(target.x-x)*.39,py=Math.min(y,point-3)-96;
      const tx=px+(target.x-px)*progress,ty=py+(point-py)*progress*progress;
      const cable=[x,y,px,py,tx,ty];
      c.save();c.globalAlpha=retract?clamp((1-a)*4):clamp(age*22);
      poly(cable,null,'#27103d',11,false);poly(cable,null,'#ae64ff',6.5,false);
      poly(cable,null,'#fff7ff',2.2,false);
      c.save();c.translate(px,py);c.scale(stretch,1);
      halo(0,0,52,'#a648ff');oval(0,0,18,18,'#5924b8',ink,4);
      oval(0,0,14,14,null,white,3);oval(0,0,5,5,'#ffe376',ink,2);
      c.rotate((retract?-1:1)*age*14);
      for(let j=0;j<3;j++){
        c.rotate(TAU/3);poly([8,0,14,0],null,'#d79cff',5,false)
      }
      c.restore();c.translate(tx,ty);c.scale(stretch,1);
      halo(0,1,75,'#ab4aff');
      if(retract){
        oval(0,0,64,22,'#be88ff36',violet,7);oval(0,0,61,19,null,white,3);
        for(let j=0;j<4;j++){
          const yy=-28+j*18;
          poly([d*53,yy,d*(115+j*18),yy-5,d*61,yy+4],j%2?white:violet)
        }
      }
      const bar=[-53,11,-29,-3,29,-3,53,11];
      poly(bar,null,ink,15,false);poly(bar,null,'#d4c8ff',9,false);
      for(const side of [-1,1]){
        poly([side*31,-2,side*53,11],null,'#523690',9,false);
        star(side*53,10,11,4,white,t)
      }
      oval(0,-3,10,10,'#8b4bc4',ink,3);oval(0,-3,5,5,white);
      c.restore()
    }
    function fighter(p,i){
      const gait=feet[i];
      const a=delta(p),act=gait.walk||gait.jump?'':p.act,dir=p.face,y=ground+gait.z-lift(p);
      const charge=(act==='rush'||act==='drive'||act==='dashPalm')&&a<.91, attack=act&&act!=='hurt'&&p.swing>0;
      const move=attack&&(act==='punch'||act==='shot'||act==='orb'||act==='card')&&Fight.strikes?.[p.hero]?.[p.combo-1];
      const land=landing(i);
      let age=p.dur-p.swing;
      // Hold the strike pose for a few visual frames only. Input and collision time keep flowing.
      if(!calm&&(act==='punch'&&move||charge)){
        const strike=contacts.find(v=>v.m&&v.owner===i&&v.age<.125);
        const start=move?move.at:0;
        if(strike&&age>=start){
          const hold=strike.style==='tap'?.033:.052;
          age-=Math.min(age-start,hold,strike.age)*clamp((.125-strike.age)/(.125-hold))
        }
      }
      let lean=0, pose=0, dx=0,dy=0,frame=-1;
      if(p.hp<=0){lean=-dir*1.21;dy=-8}
      else if(gait.jump){
        pose=gait.pose;lean=gait.lean;dy=gait.dy
      }
      else if(flying(p)){
        frame=7;lean=calm?0:-dir*clamp(p.vy/3100,-.12,.19)
      }else if((Fight.locked?Fight.locked(p):p.stun>0)||act==='hurt'){
        frame=land&&!land.jumping?8:6;lean=calm?0:-dir*.07;dx=-6*dir
      }else if(move){
        const pre=clamp(1-age/move.at),rel=age-move.at,final=p.combo===5;
        const windup=final&&pre>.34;
        frame=windup?5:p.combo-1;
        const kick=calm?0:Math.sin(Math.PI*clamp(rel/.14));
        if(act==='card'){
          const cast=rangedPose(act,age,dir,p.moving,p.combo);
          frame=cardFrame(p.combo,age);pose=cast.pose;lean=cast.lean
        }else if(act==='punch'){
          pose=pre>.6?0:3;
          lean=calm?0:dir*(.055*kick-.046*pre);
          dx=dir*(kick*8-pre*6);
          if(move.lift)dy=-kick*(final?19:9)
        }else{
          pose=5;lean=-dir*kick*(act==='shot'?.044:.027);
          dx=-dir*kick*(act==='shot'?(final?13:7):3)
        }
      }
      else if(attack){
        const force=Math.sin(clamp((a-.08)*1.35)*Math.PI);
        pose=a<.075||a>.92?0:3;
        lean=(force*.065-.023)*dir;dx=(force*15-4)*dir;
        if(charge){pose=act==='dashPalm'?5:act==='drive'?3:1;lean=dir*.22;dy=-6}
        if(act==='cap'){
          const raised=p.dur-p.swing<.15-1e-7;
          pose=raised?4:a<.90?5:0;lean=0;dx=0
        }
        if(act==='formula'){
          pose=a<.3?0:5;lean=dir*(a<.3?-.075:.065);
          halo(p.x+(dx+91*dir)*stretch,y-112,85,'#26f579')
        }
        if(act==='pulldown'){
          const frame=pullPose(p.dur-p.swing,dir);
          pose=frame.pose;lean=frame.lean;dx=0
        }
        if(act==='dumbbell'){
          const phase=p.dur-p.swing;
          const raised=phase<.52;
          pose=raised?4:5;
          lean=dir*(raised?-.025:.025);dx=0;dy=0;
          if(raised){
            halo(p.x,y-size*1.1,92,'#bd6cff');
            for(let j=0;j<6;j++){
              const phi=phase*6+TAU*j/6;
              star(p.x+stretch*81*Math.cos(phi),y-size*1.1+37*Math.sin(phi),12,4,'#f5d9ff',phi)
            }
          }
        }
        if(act==='vortex'){pose=3;lean=dir*.07;dx=0;dy=-8*Math.abs(Math.sin(5*TAU*a))}
        if(act==='snipe'||act==='triple'){
          const elapsed=p.dur-p.swing, last=act==='triple'?p.mark*.40:.55;
          const kick=p.mark&&!calm?Math.sin(Math.PI*clamp((elapsed-last)/.16)):0;
          pose=elapsed<.12||p.swing<.08?4:5;
          lean=-dir*kick*.057;dx=-dir*kick*9;
          if(elapsed<.12)dy=-4*Math.sin(elapsed*Math.PI/.12)
        }
        if(act==='shot'||act==='orb'){
          const frame=rangedPose(act,p.dur-p.swing,dir,p.moving);
          pose=frame.pose;lean=frame.lean;dx=frame.dx;dy=frame.dy
        }
        if(act==='backstep'){
          pose=2;lean=-dir*.075*Math.sin(Math.PI*a);dx=0;
          dy=calm?0:-23*Math.sin(Math.PI*a)
        }
        if(p.hero===5&&invocations[act]){
          const raised=a<.38;
          pose=raised?4:5;lean=dir*(raised?-.042:force*.032);
          dx=dir*(raised?-4:9*force);
        }
      }else if(land&&!land.jumping&&!gait.walk){frame=8}
      else if(p.hero===5&&!p.moving&&fx.some(v=>v.type==='bind'&&v.owner===i&&v.life>.13)){
        pose=5
      }else{
        pose=gait.pose;lean=gait.lean;dy=gait.dy
      }
      if(!calm&&p.hp>0&&!gait.jump&&!p.inv&&!p.safe&&!p.armor&&!p.coat&&(frame===7||frame===6)){
        const blow=contacts.find(v=>v.target===i&&v.age<.15&&v.style!=='armor');
        if(blow){
          const dirHit=blow.face*(blow.style==='pull'?-1:1),light=blow.style==='tap';
          const u=clamp(1-blow.age/.15),power=(light?.6:1)*u;
          if(blow.age<(light?.029:.048))frame=6;
          lean=lean*(1-u)+dirHit*power*.172;
          dx=dx*(1-u)+dirHit*power*6;
          if(blow.style==='slam')dy+=power*8
        }
      }
      const x=gait.x+dx*stretch;
      if(land||flying(p))reaction(p,x,y,land);
      if(act==='backstep'&&!calm){
        const trail=clamp(Math.min(a*6,(1-a)*4));
        for(let j=3;j>0;j--)avatar(p,x+dir*j*48*trail,y+dy,pose,lean,trail*.38/j);
        c.save();c.translate(x,y+dy);c.scale(dir,1);c.globalAlpha=trail;
        for(let j=0;j<5;j++){
          const top=-27-j*26,edge=144+60*Math.sin(j*17+a*8);
          poly([9,top,edge,top-5,edge+30,top-3,48,top+2],j%2?white:'#56fbf9')
        }
        c.restore()
      }
      if(charge||p.speed>0&&p.moving&&!gait.jump){
        for(let j=2;j>=1;j--)avatar(p,x-38*dir*j,y+dy,pose,lean,.26/j);
        c.save();c.translate(x,y-90);c.scale(dir,1);
        for(let j=0;j<8;j++){
          const y1=16*j-60;
          poly([-120-(j*41+t*890)%118,y1,44,y1-4,68,y1,27,y1+3],j%2?(act==='drive'?'#cc60ffbd':act==='dashPalm'?'#4dff97cf':'#44e8f5b0'):'#faffff9e')
        }
        c.restore()
      }
      if(p.coat>0&&p.hp>0)quilt.halo(c,x,y+dy,size,stretch,p.coat,calm);
      else if(p.armor>0){
        halo(x,y-90,148,'#ffb42c');
        for(let j=0;j<11;j++){
          const q=(t*1.46+j*.276)%1;
          star(x+stretch*(72*Math.sin(j*9+q)),y-188*q,9*(1-q*.66),4,'#ffe477',q*4)
        }
      }
      const alpha=p.inv>0?.72:1;
      const run=(gait.walk||gait.jump)&&!p.coat&&window.StrideArt?.draw(c,p.hero,gait.k,x,y+gait.liftHeel,gait.height,p.face,gait.tilt,alpha,stretch);
      let key=-1;
      if(!run&&p.hp>0&&!flying(p)&&!Fight.locked(p)){
        if(attack)key=Motion27.select(p.hero,act,age,p.dur,p.combo,move?.at);
        else if(p.hero===5&&!p.moving){
          const seal=fx.find(v=>v.type==='bind'&&v.owner===i);
          if(seal)key=Motion27.select(5,'bind',seal.max-seal.life,seal.max)
        }
      }
      const active=key>=0&&Motion27.draw(c,p.hero,key,x,y+dy,size,p.face,lean,alpha,stretch);
      const art=active||frame>=0&&window.CombatArt?.draw(c,p.hero,frame,x,y+dy,size,p.face,lean,alpha,stretch);
      if(act==='vortex'){
        cyclone(x,y,a,false);
        const spin=Math.cos(5*TAU*a);
        c.save();c.translate(x,y+dy);c.scale((spin<0?-1:1)*(.76+.24*Math.abs(spin)),1);
        avatar(p,0,0,pose,lean,p.inv>0?.72:1);c.restore();
        cyclone(x,y,a,true)
      }else if(!art&&!run)avatar(p,x,y+dy,pose,lean,alpha,c,gait.height,
        gait.absorb?stretch*(1+.024*gait.absorb)*size/gait.height:stretch);
      if(p.blind>0&&p.hp>0)wornCap(p,x,run?y+gait.liftHeel:y+dy+(gait.absorb?size-gait.height:0),pose,run?gait.tilt:lean,
        run?gait.head:art&&frame>=0?crowns[p.hero][frame]:null);
      if(move&&act==='card')rangedHand(act,age,dir,x,y+dy,size,lean,pose,p.combo,art);
      else if(move&&frame>=0&&frame<=5)basicLight(p,move,x,y+dy,lean,age,art,frame===5);
      else if(attack&&(act==='shot'||act==='orb'))rangedHand(act,age,dir,x,y+dy,size,lean,pose);
      if(p.hero===5&&attack&&invocations[act]){
        const tint=invocations[act],raised=pose===4;
        c.save();c.translate(x,y+dy);c.scale(dir*stretch,1);
        c.translate(raised?-size*.30:size*.45,raised?-size*.963:-size*.71);
        c.globalAlpha=clamp(Math.min(a*9,(1-a)*5));
        const r=raised?33:53-18*a;
        halo(0,0,r*1.6,tint);
        for(let j=0;j<4;j++){
          const theta=j*Math.PI/2+2.7*a;
          oval(0,0,r,r,null,tint,3,theta,theta+1.2);
          star(Math.cos(theta)*r,Math.sin(theta)*r,8,4,white,theta)
        }
        c.restore()
      }
      if(!(p.coat>0)&&(p.armor>0||p.inv>0||p.safe>0)){
        const glow=p.armor>0?'#ffcf48':p.safe>0?'#c7a6ff':cyan;
        for(let j=0;j<3;j++){
          const angle=j*2.094+t*5;
          oval(x,y-86,101*stretch,103,null,glow+'d0',4,angle,angle+1.35)
        }
      }
      if(attack&&!move&&a>.09&&a<.83){
        c.save();c.translate(x,y-112);c.scale(dir*stretch,1);
        if(act==='punch'){
          const col=p.combo===3?lemon:p.hero===5?gold:p.hero===4?jade:p.hero===3?'#ffb520':p.hero===2?violet:p.hero?hot:cyan;
          c.rotate((a-.42)*(p.combo===2?-2:2));
          c.globalAlpha=clamp((.83-a)*3);
          poly([3,-76,107,-42,154,-7,102,43,26,58,97,19,122,-6,86,-40],col+'cb');
          poly([47,-58,121,-30,158,-7,96,36,127,-6,106,-26],white)
        }else if(charge){
          poly([27,-97,106,-42,153,16,44,106,98,14],act==='drive'?'#ce8cffd5':act==='dashPalm'?'#11ed79df':'#28f3e8ca');
          poly([46,-77,139,12,47,93,111,14],white)
          if(act==='drive')star(126,5,52,7,lemon,t*6);
          if(act==='dashPalm'){
            oval(114,6,23,62,'#31ff81b3','#cbff8c',6,0,TAU,.15);
            star(114,7,64,8,white,t*4)
          }
        }else if(act==='formula'){
          type('Σ',99,-10,57,'#cbff8c',7);
          oval(99,-10,46,46,null,jade,4,t*4,t*4+5.2)
        }else if(act==='bolt'||act==='pot'){
          halo(95,-15,69,p.hero?'#fe5721':'#67ebff');
          star(95,-15,28,7,white,t*6)
        }
        c.restore()
      }
    }
    function tag(p,i){
      if(p.hp<=0)return;
      const foe=s.p[i^1], prox=visible(foe)&&Math.abs(foe.x-p.x)<105*stretch&&Math.abs(p.z-foe.z)<60;
      const status=statusOf(p);
      const top=aboveHead(p,i)-(p.blind>0?60:37);
      const self=i===me, half=self?47:30;
      const bias=visible(foe)?(p.x<foe.x||p.x===foe.x&&i===0?-1:1):-p.face;
      if(p.coat>0){
        const close=visible(foe)&&Math.abs(p.x-foe.x)<225*stretch&&Math.abs(foe.z-p.z)<49;
        const high=jumping(p)&&top-view.z<155;
        const px=inView(p.x+bias*(high?171:close?95:0)*stretch,113);
        quilt.mark(c,px,high?145+view.z:top,stretch,teams[i],(i+1)+'P',jumping(p));
        return
      }
      const lifting=p.act==='dumbbell'&&p.dur-p.swing<.52;
      const x=inView(p.x+(lifting?-p.face*127*stretch:prox?bias*46*stretch:0),half+10);
      const low=top-view.z<155;
      const tx=low?inView(x+bias*85*stretch,half+14):x;
      c.save();c.translate(tx,Math.max(145+view.z,top)+(calm?0:2*Math.sin(t*4+i)));c.scale(stretch,1);
      poly([-half+3,-16,half+4,-16,half-3,13,7,13,-1,23,-9,13,-half-4,13],teams[i],ink,3);
      type((i+1)+'P'+(self?' 我':''),0,0,21,ink,0);
      if(status)type(status,0,low?38:-36,22,p.bind>0?'#ffb7d4':p.armor>0||p.stun>0?lemon:p.safe>0?'#e5cbff':cyan,5);
      c.restore()
    }
    // Team badges share the same camera projection as the characters.
    // Prefer to move a badge sideways over covering a face or another health bar.
    function teamTags(){
      const heads=order.map(i=>{
        const p=s.p[i],mine=i===me,aim=i===lock;
        const status=p.coat&&!jumping(p)?'减伤60%':statusOf(p);
        const x=(p.x-focus)*zoom+640,y=aboveHead(p,i)-view.z;
        return {i,p,x,y,mine,aim,status,half:(mine?62:49)*ratio}
      });
      const placed=[];
      heads.sort((a,b)=>Number(b.mine)-Number(a.mine)||Number(b.aim)-Number(a.aim)||a.x-b.x);
      for(const h of heads){
        const extra=h.p.blind?27:h.p.act==='dumbbell'&&h.p.dur-h.p.swing<.52?67:0;
        const top=h.y-31-extra,sign=h.x<640?-1:1;
        let best=Infinity;
        for(const dy of [0,43,86,129]){
          for(const n of [0,1,-1,2,-2,3,-3,4,-4]){
            const x=clamp(h.x+sign*n*60*ratio,h.half+14,1266-h.half);
            const y=Math.max(h.status?182:151,top-dy);
            let cost=Math.abs(x-h.x)/ratio+Math.abs(y-top)*1.6;
            // Reserve the top corners for sound and exit on a phone.
            if(y<181&&(x-h.half<114*ratio||x+h.half>1280-114*ratio))cost+=320;
            if(cost>=best)continue;
            for(const b of placed)if(Math.abs(b.cx-x)<b.half+h.half+12*ratio&&
              Math.abs(b.cy-y)<41+((b.cy>y?b:h).status?25:0))cost+=1000;
            for(const b of heads)if(Math.abs(b.x-x)<h.half+36*ratio&&Math.abs(b.y+35-y)<54)cost+=220;
            if(cost<best){best=cost;h.cx=x;h.cy=y}
          }
          if(best===0)break
        }
        placed.push(h)
      }
      for(const h of placed){
        h.shifted=Math.abs(h.cx-h.x)>=18||h.y-h.cy>=50;
        if(!h.shifted)continue;
        const line=[h.cx,h.cy,h.x,h.y-7];
        poly(line,null,ink,5,false);poly(line,null,h.mine||h.aim?lemon:teams[h.i%2],2,false);
        if(h.mine||h.aim)poly([h.x-9,h.y-15,h.x+9,h.y-15,h.x,h.y-3],lemon,ink,2)
      }
      for(const h of placed){
        const {mine,aim,p,i,status}=h,team=teams[i%2],w=h.half/ratio;
        c.save();c.translate(h.cx,h.cy);c.scale(ratio,1);
        poly([-w+4,-16,w+4,-16,w-4,15,-w-4,15],ink,mine?lemon:team,mine?4:2);
        const split=w-59;
        poly([-w+5,-13,split+2,-13,split-4,12,-w-1,12],mine?lemon:team);
        type((i+1)+'P'+(mine?'我':''),-29,0,21,ink,0);
        c.fillStyle='#43516a';c.fillRect(split+5,-7,46,14);
        c.fillStyle=team;c.fillRect(split+5,-7,46*clamp(p.hp/p.max),14);
        if(mine&&!h.shifted)poly([-12,16,12,16,0,28],lemon,ink,2);
        if(aim){
          for(const d of [-1,1]){
            const notch=[d*(w-5),-23,d*(w+13),-23,d*(w+13),-6];
            poly(notch,null,ink,9,false);poly(notch,null,lemon,5,false)
          }
          if(!h.shifted)poly([0,15,9,23,0,31,-9,23],lemon,ink,2)
        }
        if(status)type(status,0,-34,22,jumping(p)?cyan:p.bind>0?'#ffb7d4':lemon,6);
        c.restore()
      }
    }
    function noodle(x,y,tx,ty,phase){
      const dx=tx-x;
      for(let k=0;k<3;k++){
        const line=[];
        for(let j=0;j<=24;j++){
          const u=j/24;
          line.push(x+dx*u,y+(ty-y)*u+Math.sin(Math.PI*u)*(8*Math.sin(22*u+phase+k*1.45)+k*11-7))
        }
        poly(line,null,'#933116',8,false);poly(line,null,k%2?'#fff2ad':'#ffbf24',4.8,false)
      }
    }
    function missile(b,port,drawLine=true){
      if(b.type==='shot'||b.type==='orb'||b.type==='card'){rangedMissile(b,port);return}
      const x=b.x,y=ground+b.z-96,owner=s.p[b.owner];
      if(drawLine&&b.type==='hook')noodle(owner.x+owner.face*78*stretch,ground+owner.z-114,x,y,t*21);
      c.save();c.translate(x,y);c.scale(b.face*stretch,1);
      if(b.type==='arrow'){
        const source=fx.find(v=>v.type==='houyi'&&v.owner===b.owner);
        const q=source?clamp(1-(Math.max(1.02,(b.flight||0)+.15)-b.life)/.25):0;
        const lift=source?archerLift(source)+size*.91*.755-96:0;
        c.translate(q*q*(size*.91*.41-34/stretch),-q*q*lift);
        c.rotate(Math.atan2(b.vz+q*lift*8,Math.abs(b.vx)/stretch));
        halo(0,0,40,'#1cceff');
        poly([-167,0,-10,-9,4,0,-10,9],'#10c6ffc0');
        poly([-148,0,-7,-3,5,0,-7,3],white);
        poly([-53,0,-76,-13,-54,-12,-36,0,-54,12,-76,13],cyan,'#034873',2);
        poly([-52,0,14,0],null,'#054175',8,false);poly([-52,0,14,0],null,white,4,false);
        poly([-7,-14,27,0,-7,14,0,0],lemon,'#102b66',3);
        star(9,0,10,4,white)
      }else if(b.type==='paper'){
        c.rotate(Math.atan2(b.vz||0,Math.abs(b.vx)||1));
        poly([-144,9,-10,-10,25,0,-5,11],'#10ddff9c');
        poly([-95,-5,13,-4,-120,6],'#dcffff');
        poly([-37,-17,46,-1,-27,23,-15,3],white,ink,3);
        poly([-16,3,46,-1,-21,12,-27,21],'#5aadf8',ink,1.7)
      }else if(b.type==='hook'){
        c.rotate(Math.sin(t*17)*.12);
        for(let j=-1;j<=1;j+=2)poly([-42,j*6,33,j*16],null,'#ffda53',7,false);
        oval(22,0,26,19,null,'#ffc337',6);
        star(40,0,16,4,'#fff6cc',t*6)
      }else{
        halo(0,0,67,'#ff5414');
        poly([-137,-9,-60,-17,-92,-32,5,-26,26,0,7,28,-88,23,-51,7],'#f14218');
        poly([-91,-12,-14,-18,14,0,-15,16,-81,13,-53,1],lemon);
        oval(0,0,28,28,'#ff6015','#ffed84',4);
        star(0,0,22,6,'#fff492',t*8);oval(9,-12,8,4,white)
      }
      c.restore()
    }
    function field(v){
      const r=v.r||145, h=r*.47, a=clamp(v.life/v.max),q=1-a;
      c.save();c.translate(v.x,ground+v.z);
      if(v.type==='pot'){
        c.globalAlpha=clamp(a*6);
        oval(0,0,r+5,h+4,'#4a103ed1','#ff3727',4);
        oval(0,0,r,h,'#ed360edb','#ffb72a',4);
        for(let j=0;j<24;j++){
          const u=(j*.213+t*1.8)%1, theta=j*13.59+t*.46, dist=(.16+.72*(j*3.84%1));
          oval(r*dist*Math.cos(theta),h*dist*Math.sin(theta)-u*9,4+8*u,3+6*u,'#ffa222','#ffdb63',2)
        }
        for(let j=0;j<10;j++){
          const theta=j*.63+t*.25,x=r*.91*Math.cos(theta),y=h*.91*Math.sin(theta);
          const h1=15+28*Math.pow(Math.sin(j*17+t*7),2);
          poly([x-12,y,x+6,y-h1,x+17,y],'#ff7521');poly([x-9,y,x+7,y-h1*.55,x+12,y],lemon)
        }
      }else if(v.type==='formula'){
        oval(0,0,r,h,'#02472bbc','#baff78',4);oval(0,0,r*.87,h*.87,null,jade,3);
        for(let j=0;j<3;j++){
          const angle=t*2+j*TAU/3;
          oval(0,0,r*.94,h*.94,null,white,4,angle,angle+1.16)
        }
        oval(0,0,r*.46,h*.46,null,white,2)
      }else{
        const col=v.type==='warnBell'?violet:v.type==='warnFormula'?jade:v.type==='warnPot'?'#ff6939':'#65eaff';
        oval(0,0,r,h,v.type==='warnFormula'?'#0ae9675a':'#ec342c54',white,3);
        oval(0,0,r*q,h*q,col+'66',col,4);
        for(let j=0;j<8;j++){
          const angle=j*Math.PI/4+q*1.4;
          oval(0,0,r+6,h+6,null,col,5,angle,angle+.44)
        }
        for(const d of [-1,1]){
          poly([d*(r+24),-12,d*(r+5),0,d*(r+24),12],null,white,4,false)
        }
      }
      c.restore()
    }
    function slamTrail(v){
      const u=clamp((v.max-v.life-.33)/.22),p=s.p[v.owner];
      if(!u)return;
      c.save();c.translate(p.x,ground+p.z);c.scale(stretch*v.face,1);
      c.globalAlpha=Math.sin(Math.PI*u);
      for(let j=0;j<3;j++){
        const trail=[];
        for(let k=0;k<=12;k++){
          const f=clamp(u-(12-k)*.049),angle=f*Math.PI*.64;
          trail.push((122+10*j)*Math.sin(angle),-101-(125+9*j)*Math.cos(angle))
        }
        poly(trail,null,j===1?'#fbf1ff':'#c882ffc2',j===1?8:12,false)
      }
      c.restore()
    }
    function slamFloor(v){
      const p=s.p[v.owner];
      const a=clamp(v.life/v.max),u=1-a*a,spot=p.x+105*stretch*v.face;
      c.save();c.translate(spot,ground+p.z);c.globalAlpha=clamp(a*3);
      const dist=v.r;
      for(const k of [1,.74]){
        const r=dist*k*u;
        oval(0,0,r,86*u*k,null,'#8839e1ad',32*a+1);
        oval(0,0,r,86*u*k,null,k===1?'#f8ebff':violet,9*a+1);
        for(const d of [-1,1]){
          poly([d*(r-120*u),5,d*(r-63*u),-95*a,d*r,10,d*(r+24),-43*a,d*(r+5),22],'#c793ff99')
        }
      }
      for(let j=0;j<10;j++){
        const theta=j*TAU/10,dx=Math.cos(theta),dy=.31*Math.sin(theta),r=u*(181+j%4*44);
        const line=[0,0,dx*r*.43,dy*r*.43,dx*r*.64+dy*53,dy*r*.64-dx*15,dx*r,dy*r];
        poly(line,null,ink,8*a+1,false);poly(line,null,violet,4*a+1,false);
        star(dx*r,dy*r-48*Math.sin(u*Math.PI),14*a,4,white,u)
      }
      star(0,-15,83*a,9,violet,u);star(0,-15,54*a,6,white,u*.45);c.restore();
    }
    // The marked strip is the locked depth, even when the defender moves away.
    function sightLane(v,end=v.face>0?bounds.max:bounds.min){
      const y=ground+v.sz, x=v.sx, r=v.rz||v.r;
      end=v.x??end;
      const yy=ground+v.z;
      c.save();c.globalAlpha=.48+.41*clamp(1-v.life/v.max);
      const g=c.createLinearGradient(x,0,end,0);
      g.addColorStop(0,'#ff3d3100');g.addColorStop(.23,'#ff321d3b');g.addColorStop(1,'#ff263a57');
      poly([x,y-r,end,yy-r,end,yy+r,x,y+r],g);
      c.setLineDash([15,12]);
      for(const sign of [-1,1])poly([x,y+r*sign,end,yy+r*sign],null,'#ff9892',2,false);
      c.restore()
    }
    function rifle(v){
      const aim=v.type==='aim',q=clamp(1-v.life/v.max),d=v.face;
      const tx=v.x;
      const x=v.sx+size*stretch*.693*d,y=ground+v.sz-size*.650,ty=ground+v.z-size*.60;
      const gold='#ffae29', red='#ff2b36';
      c.save();
      if(aim){
        const drawing=v.n===1&&v.max-v.life<.14;
        c.globalAlpha=drawing?.55:1;
        if(!drawing&&(tx-x)*d>0){
          const beam=[x,y,tx,ty];
          poly(beam,null,'#ff171865',8,false);
          poly(beam,null,red,4,false);
          poly(beam,null,'#ffe9d4',1.5,false);
          halo(x,y,24,red);oval(x,y,4,4,white)
        }
        c.translate(tx,ty);c.scale(stretch,1);
        const r=calm?42:39+41*(1-q)*(1-q);
        oval(0,0,r,r,'#ff2d281e','#2c081bce',6);
        oval(0,0,r,r,null,red,4);
        oval(0,0,r+7,r+7,null,gold,4,-Math.PI/2,-Math.PI/2+TAU*q);
        for(let j=0;j<4;j++){
          c.rotate(Math.PI/2);
          const tick=[r-16,0,r+14,0];
          poly(tick,null,ink,6,false);poly(tick,null,white,3,false);
          poly([r-4,-6,r-16,0,r-4,6],lemon)
        }
        oval(0,0,6,6,red,white,2);
        if(v.triple)for(let j=0;j<3;j++){
          const u=(j-1)*15;
          poly([u-5,56,u+5,56,u+2,66,u-8,66],j<v.n-1?ink:lemon,ink,2.5)
        }
      }else{
        const fall=1-q, r=v.triple?48:64;
        c.globalAlpha=clamp(fall*1.65);
        if((tx-x)*d>0){
          const trail=[x,y,tx,ty];
          poly(trail,null,'#ff511685',27*fall+3,false);
          poly(trail,null,gold,12*fall+2,false);
          poly(trail,null,white,6*fall+1,false);
          if(!calm)for(let j=0;j<8;j++){
            const f=(j+.43+.32*q)/8,dx=x+(tx-x)*f,dy=y+(ty-y)*f;
            poly([dx,dy,dx-23*d,dy+(j%2?-1:1)*(10+18*q),dx-9*d,dy],j%2?lemon:white)
          }
        }
        c.translate(x,y);c.scale(d*stretch,1);
        const fire=fall*fall;
        halo(0,0,r*1.6*fall,gold);
        c.scale(fire,fire);
        poly([-6,0,18,-15,43,-55,37,-18,99,-33,63,-7,136,0,55,8,89,32,40,19,43,51,14,14],gold);
        poly([-6,0,44,-26,31,-6,99,0,38,8,44,29],white);
        star(2,0,r*.72,7,white,.17)
      }
      c.restore()
    }
    function formulaStorm(r,age){
      const pulse=clamp(1-age%.28/.28);
      for(let i=0;i<3;i++){
        const u=(age*2+i/3)%1,rad=r*(.96-.36*Math.sin(u*Math.PI)),arc=age*7+i*2;
        oval(0,-u*271,rad,rad*.31,null,jade,5+2*pulse,arc,arc+4.53,-.15);
        oval(0,-u*271,rad,rad*.31,null,white,2,arc+.2,arc+3.5,-.15)
      }
      for(let i=0;i<9;i++){
        const u=(age*1.14+i*.37)%1,theta=age*7+i*2.4;
        const x=Math.cos(theta)*r*.85,y=Math.sin(theta)*r*.38-u*211;
        c.save();c.translate(x,y);c.scale(stretch,1);c.rotate(Math.sin(theta)*.42);
        type(['π','√','Σ','×','∫','Δ','∞','÷','+'][i],0,0,31+10*pulse,i%2?'#beff8a':white,5);c.restore()
      }
      for(const side of [-1,1]){
        const x=r*side;
        poly([x,-7,x*.72,-128,x*1.22,-324,x*.88,-246,x*.99,-278,x*.67,-125],'#64ff998d');
        star(x*.76,-111,39*pulse,6,white,age*5)
      }
    }
    function effect(v){
      if(v.type==='land'||v.type==='hit'||v.type==='shotHit'||v.type==='orbHit'||v.type==='cardHit')return;
      const r=v.r||130,a=clamp(v.life/v.max),q=1-a,owner=s.p[v.owner];
      c.save();c.translate(v.x,ground+v.z);c.globalAlpha=clamp(a*2.6);
      if(v.type==='formula'){
        formulaStorm(r,v.max-v.life)
      }else if(v.type==='bellImpact'){
        c.restore();slamFloor(v);return
      }else if(v.type==='bolt'){
        const line=[0,0],jig=calm?0:Math.floor(q*6);
        for(let j=1;j<=14;j++)line.push(37*Math.sin(j*36+jig*9)+(j%3===0?32:-9),-43*j);
        c.globalAlpha*=calm?.4:.86;
        poly(line,null,'#537bff74',54*a+6,false);poly(line,null,cyan,20*a+4,false);poly(line,null,white,7*a+1,false);
        if(!calm)for(let j=0;j<4;j++)star(Math.cos(j*11)*r*.67,-22-14*(j%3),26*a,4,'#eeffff',j+q);
        oval(0,0,r*(1-a*a),r*.42*(1-a*a),null,cyan,13*a+3)
      }else if(v.type==='burst'){
        for(let j=-5;j<=5;j++){
          const x=j*r*.18,h=(74+34*Math.cos(j*4))*Math.sin(Math.PI*q);
          poly([x-26,0,x*1.4,-h,x+24,0],j%2?'#ff4221':'#ff9610');
          poly([x-15,0,x*1.28,-h*.62,x+18,0],lemon);
          oval(x*1.48,-h*1.4,5,9,'#fff8ad')
        }
      }else if(v.type==='scatter'){
        for(let j=0;j<3;j++){
          const rad=(r+24)*(1-Math.pow(a,3));
          oval(0,-j*41,rad,rad*.44,null,j?cyan:white,Math.max(1,a*11),t*5+j*2,t*5+j*2+4.9)
        }
        type('散',0,-92-45*q,68,white,8);
        if(v.dispelled&&!calm){
          c.save();
          c.translate(v.face*155*q*stretch,8-size-328*q+269*q*q);
          c.scale(.46*stretch,.46);c.rotate(v.face*q*4.4);
          whiteCap();c.restore()
        }
      }else if(v.type==='sub'){
        c.translate(0,-lift(v));
        if(!calm&&q<.39){
          const opacity=(.39-q)*1.65;
          const ghost=v.air>0?7:6;
          if(!window.CombatArt?.draw(c,owner.hero,ghost,0,0,size,v.face,0,opacity,stretch))
            avatar(owner,0,0,0,0,opacity);
          const bx=owner.x-v.x,by=owner.z-v.z+lift(v);
          for(let k=0;k<3;k++){
            const sy=by-26-57*k;
            oval(bx,sy,(71+q*83)*stretch,19,null,cyan,5-6*q,k*.8+t*5,k*.8+t*5+4)
          }
        }
        c.scale(stretch,1);
        // A chalk eraser tumbles out as the substitute vanishes in chalk dust.
        for(let j=0;j<12;j++){
          const theta=j*2.4,rad=(32+q*104)*(j%3?.82:1.1);
          const x=Math.cos(theta)*rad, y=-95+Math.sin(theta)*rad*.72-56*q;
          const d=(j%3*6+26)*(.34+Math.sin(Math.sqrt(q)*Math.PI));
          oval(x,y,d,d*.88,j%2?'#f3f9ffdb':'#cadbf7e0','#8297b6a6',2);
          oval(x-d*.14,y-d*.32,d*.68,d*.47,'#ffffffcb')
        }
        c.save();c.translate(44*(v.face||1)*q,-14-90*a-88*Math.sin(q*Math.PI));
        c.rotate(-.4+q*6.62);
        poly([-45,-17,43,-17,43,17,-45,17],'#213e7f',ink,5);
        poly([-46,-22,44,-22,44,-6,-46,-6],'#ee9c4f',ink,3);
        poly([-44,-21,42,-21,42,-17,-44,-17],'#ffd29a');
        poly([-43,9,42,9,42,15,-43,15],'#93afcf');
        c.restore();
        for(let j=0;j<6;j++)star(Math.cos(j*17)*(72+q*65),-118+Math.sin(j*17)*(66+q*54),12*a+3,4,lemon,q)
      }else if(v.type==='wind'&&owner){
        avatar(owner,0,0,1,0,.42*a);
        for(let j=0;j<6;j++)poly([-129,-j*21-9,61,-j*21-6,115,-j*21-1,-55,-j*21],cyan+'cb')
      }else if(v.type==='pull'&&owner){
        const victim=s.p[v.target]||s.p[v.owner^1];
        noodle(owner.x-v.x+owner.face*60*stretch,owner.z-v.z-112,victim.x-v.x,victim.z-v.z-92,t*26);
        oval(victim.x-v.x,victim.z-v.z-92,79*stretch,18,null,lemon,6,0,TAU,-.24)
      }
      c.restore()
    }
    function delayed(v){
      const p=s.p[v.target],a=clamp(v.life/v.max);
      c.save();c.globalAlpha=clamp(a*4);
      c.translate(inView(p.x,103),ground+p.z+34);
      c.scale(stretch,1);
      poly([-99,-16,100,-16,91,16,-104,16],'#3a1420ee','#ffa25b',3);
      oval(-77,0,11,11,'#ffda61',ink,1);
      poly([-77,-7,-77,0,-71,3],null,ink,3,false);
      type('技能冷却 +2秒',13,0,21,'#fff0a0',3);
      c.restore()
    }
    function contact(v){
      const flat=v.style==='slam',height=flat?68:103;
      Impact31.draw(c,{x:v.x-(v.face||1)*(flat?0:v.style==='armor'?48:23)*stretch,
        y:ground+v.z-lift(v)-height,stretch,face:v.face,hero:s.p[v.owner].hero,age:v.age,
        style:v.style,dmg:v.n,floor:height/1.25},calm)
    }
    function damage(v){
      if(!visible(s.p[v.target])||group&&v.target!==me&&v.owner!==me)return;
      const q=clamp(v.age/v.max),shield=v.style==='armor',heavy=!shield&&v.style!=='tap';
      const drift=calm?0:1-(1-q)**2;
      let sign=v.face||1;
      if((sign>0?edgeR-v.x:v.x-edgeL)<170*stretch)sign=-sign;
      const shift=(heavy?117:94)+44*drift;
      const x=inView(v.x+sign*shift*stretch,64);
      const y=Math.max(125+view.z,ground+v.z-lift(v)-166-103*drift+24*q*q);
      c.save();c.translate(x,y);
      c.scale(stretch,1);c.transform(1,0,-.14,1,0,0);c.globalAlpha=clamp((1-q)*3.6);
      const pop=calm?0:clamp(1-Math.abs(q-.09)*5.1);
      type(String(v.n),0,0,(heavy?45:34)+pop*(heavy?17:10),shield?'#b1efff':heavy?lemon:white,6);
      c.restore()
    }
    function combo(p,i){
      if(!(p.hits>=2&&p.link>0))return;
      const side=i%2?-1:1;
      let x=640-side*(622-101*ratio);
      const near=!group&&order.some(j=>Math.abs((s.p[j].x-focus)*zoom+640-x)<135*ratio&&s.p[j].z<36);
      if(near)x+=side*185*ratio;
      c.save();c.translate(x,group?215:211);c.scale(ratio,1);c.transform(1,-.06,-.13,1,0,0);
      c.globalAlpha=clamp(p.link*4);
      const bump=calm?0:13*clamp((p.link-.90)/.15);
      poly([-69,17,80,9,56,26,-73,30],teams[i%2]);
      poly([-64,17,40,14,62,19,-45,27],ink);
      type(String(p.hits),-26,0,51+bump,lemon,8);
      type('连击',35,1,24,white,5);
      c.restore()
    }
    c.save();c.lineJoin='round';c.lineCap='round';
    if(!calm){
      // Never kick the camera on a telegraph, a whiff or a distant team fight.
      let dx=0,dy=0;
      for(const v of contacts){
        if(v.age>=.135||v.style==='tap'||v.style==='armor'||group&&v.owner!==me&&v.target!==me)continue;
        const u=v.age/.135,weight=(1-u)**2*Math.cos(9*u);
        const x=weight*v.face*(v.style==='pull'?-4:v.style==='slam'?1.8:5);
        const y=weight*(v.style==='slam'?7:v.style==='launch'?-4:-1.8);
        if(Math.abs(x)+Math.abs(y)>Math.abs(dx)+Math.abs(dy)){dx=x;dy=y}
      }
      if(dx||dy)c.translate(dx*ratio,dy)
    }
    c.save();
    rooftop();
    c.translate(640,floorY);c.scale(zoom,1);c.translate(-focus,-ground);
    court();
    for(const v of fx)if(v.type==='aim')sightLane(v);else if(v.type==='warnPot'||v.type==='warnBolt'||v.type==='warnBell'||v.type==='pot'||v.type==='warnFormula'||v.type==='formula')field(v);
    for(const v of fx)if(v.type==='nezha'||v.type==='wukong')spiritFloor(v);
    for(const i of order)shadow(s.p[i],i);
    drawAim(preview,s.p[me]);
    for(const v of fx)if(v.type==='houyi'||v.type==='nezha'||v.type==='wukong')summon(v);
    for(const i of order)if(s.p[i].bind>0&&s.p[i].hp>0)bindRing(s.p[i]);
    for(const i of order)fighter(s.p[i],i);
    // A very light dusk wash unifies the floor and sprites, leaving HUD
    // labels, projectile colours and the attack flashes above it untouched.
    const dusk=c.createLinearGradient(0,ground-depth-245,0,ground+depth+30);
    dusk.addColorStop(0,'#ffc18f06');dusk.addColorStop(.7,'#776bd709');dusk.addColorStop(1,'#2b498e15');
    c.fillStyle=dusk;c.fillRect(edgeL-24,ground-depth-245,edgeR-edgeL+48,2*depth+275);
    for(const shot of s.shots||[])if(visible(shot))missile(shot,ports[shot.type]?.[shot.combo-1],visible(s.p[shot.owner]));
    for(const v of fx){
      if(v.type==='warnBell')slamTrail(v);
      else if(v.type==='cable'||v.type==='cablePull'){
        cableLine(s.p[v.owner],v.type==='cable'?v:s.p[v.target]||s.p[v.owner^1],v.face,v.max-v.life,v.type==='cablePull')
      }
      else if(v.type==='aim'||v.type==='trace'){
        const x=visible(s.p[v.owner])&&v.type==='aim'?clamp(v.x,edgeL+60,edgeR-60):v.x;
        rifle({...v,x,z:v.sz+(x-v.sx)*v.face*v.slope})
      }
      else if(v.type==='cap')flyingCap(v);
      else if(v.type==='bind'){
        const to=s.p[v.target]||v;
        c.save();c.globalAlpha=clamp(v.life/v.max*2);
        poly([v.sx,ground+v.sz-100,to.x,ground+to.z-100],null,'#ff55c5af',5,false);
        c.restore();
        if(to.bind&&visible(to))bindFlash(v)
      }
      else if(v.type==='wukong'&&v.n)staffImpact(v);
      else effect(v)
    }
    for(const v of contacts)contact(v);
    if(!group)for(const i of order)tag(s.p[i],i);
    for(const v of contacts)if(v.n)damage(v);
    for(const v of fx)if(v.type==='delay')delayed(v);
    c.restore();
    if(group){teamTags();if(s.p[me]?.hp>0)combo(s.p[me],me)}
    else for(const i of order)combo(s.p[i],i);
    c.restore();
    if(s.p[me]?.hp>0&&s.p[me].blind>0&&s.win===-1){
      coveredView(s.p[me].blind);return []
    }
    // Expose only visible silhouettes for keeping controls clear of rivals.
    const rivals=[];
    for(const i of order)if(i%2!==me%2&&s.p[i].hp>0){
      const p=s.p[i],bottom=floorY+p.z-lift(p);
      rivals.push({x:rw*(.5+(p.x-focus)*zoom/1280),top:rh*(bottom-size)/720,
        bottom:rh*bottom/720,half:rh*size*.22/720})
    }
    return rivals
  }
})();
