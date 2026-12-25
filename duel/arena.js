/* Two-player arena. Everything is drawn from the current snapshot, without changing it. */
(function(){
  'use strict';
  const TAU=Math.PI*2, ground=462, ink='#0b1028', white='#fffefa', lemon='#ffde4d';
  const cyan='#74f7ff', hot='#ff6745', violet='#ce8cff', teams=[cyan,'#ff7957'];
  const clamp=(n,l=0,h=1)=>Math.max(l,Math.min(h,n));
  const atlas=[
    [[28,6,333,431,197,431],[452,21,391,415,658,428],[939,13,305,423,1081,429],[1290,17,484,421,1502,430]],
    [[81,446,256,441,208,880],[444,456,410,429,642,880],[974,447,256,440,1108,880],[1297,455,446,432,1546,880]]
  ];
  const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loaded=pic=>pic&&pic.width&&pic.height&&pic.complete!==false;
  window.paintArena=function(c,s,images,me,now){
    const t=Number.isFinite(now)?now:s.t||0, fx=s.fx||[], canvas=c.canvas;
    const rw=canvas.clientWidth||canvas.width||1280, rh=canvas.clientHeight||canvas.height||720;
    const ratio=clamp(1280*rh/(720*rw),.68,1.72), hi=ratio>1.15;
    // In portrait, keep both players framed without squeezing them together in melee.
    const spread=Math.abs(s.p[0].x-s.p[1].x);
    const zoom=hi?(calm?1:clamp(1280/(spread+454),1,Math.min(1.62,ratio))):.735;
    const focus=hi?clamp((s.p[0].x+s.p[1].x)*.5,640/zoom,1280-640/zoom):732;
    const stretch=ratio/zoom, size=hi?186:199;
    const delta=(p)=>p.swing>0&&p.dur?clamp(1-p.swing/p.dur):1;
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
    function rooftop(){
      const bg=images.stages;
      if(loaded(bg)){
        const bx=(bg.naturalWidth||bg.width), by=(bg.naturalHeight||bg.height)/1619;
        c.drawImage(bg,0,1080*by,bx,351*by,-10,-10,1300,368);
        c.drawImage(bg,0,1431*by,bx,186*by,-10,357,1300,375)
      }else{
        const g=c.createLinearGradient(0,0,0,720);
        g.addColorStop(0,'#161951');g.addColorStop(.49,'#dc739f');g.addColorStop(.5,'#504777');g.addColorStop(1,'#100f36');
        c.fillStyle=g;c.fillRect(-10,-10,1300,740);
        for(let i=0;i<34;i++){
          const h=43+(i*79)%92;c.fillStyle=i%2?'#242755':'#353366';c.fillRect(i*40-20,360-h,42,h);
          for(let j=0;j<4;j++){c.fillStyle='#ffdba2';c.fillRect(i*40-12+j*7,372-h,3,5)}
        }
      }
      const shade=c.createLinearGradient(0,0,0,720);
      shade.addColorStop(0,'#050827a6');shade.addColorStop(.24,'#15173910');shade.addColorStop(.63,'#1d104000');shade.addColorStop(1,'#050923b3');
      c.fillStyle=shade;c.fillRect(-10,-10,1300,740);
      if(calm)return;
      for(let i=0;i<29;i++){
        const xx=(i*349+t*(8+i%13))%1320-20, yy=478-(t*(9+i%20)+i*91)%385;
        c.globalAlpha=.23+.41*Math.pow(Math.sin(i*7+t*1.8),2);
        if(i%4)oval(xx,yy,1.5,1.4,i%2?'#fdb9e6':'#95e2fe');
        else star(xx,yy,5.6,4,'#ffe7fa',.14)
      }
      c.globalAlpha=1;
    }
    function shadow(p,i){
      const y=ground+p.z, r=76*stretch;
      oval(p.x,y+4,r*1.1,15,'#040b2557');
      oval(p.x,y+1,r*.83,9,'#06092280');
      if(p.hp<=0)return;
      oval(p.x,y+1,r*1.14,16,teams[i]+'20',teams[i]+'b0',2);
      for(let j=0;j<2;j++){
        const a=j*Math.PI+(calm?0:t*2.3);
        oval(p.x,y+1,r*1.14,16,null,teams[i],3.5,a,a+1.18)
      }
    }
    function avatar(p,x,y,pose,lean,alpha){
      if(p.hero===2){
        if(!window.Gym||!loaded(images.gym))return;
        c.save();c.translate(x,y);c.scale(stretch,1);
        window.Gym.draw(c,images.gym,pose,0,0,size,p.face,lean,alpha);
        c.restore();return
      }
      const pic=images.sprites;
      if(!loaded(pic))return;
      const [sx,sy,w,h,cx,cy]=atlas[+p.hero][pose], scale=size/(p.hero?432:420);
      const a=(pic.naturalWidth||pic.width)/1774,b=(pic.naturalHeight||pic.height)/887;
      c.save();c.translate(x,y);c.scale(stretch,1);c.rotate(lean);
      c.scale(scale*p.face*(p.hero?-1:1),scale);c.globalAlpha*=alpha;
      c.drawImage(pic,sx*a,sy*b,w*a,h*b,sx-cx,sy-cy,w,h);c.restore()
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
    function fighter(p,i){
      const a=delta(p),act=p.act,dir=p.face,y=ground+p.z;
      const charge=(act==='rush'||act==='drive')&&a<.91, attack=act&&act!=='hurt'&&p.swing>0;
      let lean=0, pose=0, dx=0,dy=0;
      if(p.hp<=0){lean=-dir*1.21;dy=-8}
      else if(p.stun>0||act==='hurt'){lean=-dir*.115;dx=-6*dir}
      else if(attack){
        const force=Math.sin(clamp((a-.08)*1.35)*Math.PI);
        pose=a<.075||a>.92?0:3;
        lean=(force*.065-.023)*dir;dx=(force*15-4)*dir;
        if(charge){pose=act==='drive'?3:1;lean=dir*.22;dy=-6}
        if(act==='dumbbell'){
          const phase=p.dur-p.swing;
          const raised=phase<.30-1e-6;
          pose=raised?4:phase<.73?5:0;
          lean=dir*(raised?-.08:.035);
          dx=dir*(raised?-8:11);
          dy=raised?-6*Math.sin(phase*10):0
        }
        if(act==='vortex'){pose=3;lean=dir*.07;dx=0;dy=-8*Math.abs(Math.sin(5*TAU*a))}
      }else if(p.moving){
        const stride=t*5;pose=Math.floor(stride*2)%2+1;
        dy=-Math.abs(Math.sin(stride*TAU))*5
      }else if(!calm)dy=-2-2*Math.sin(t*4.5+i*3);
      const x=p.x+dx*stretch;
      if(charge||p.speed>0&&p.moving){
        for(let j=2;j>=1;j--)avatar(p,x-38*dir*j,y+dy,pose,lean,.26/j);
        c.save();c.translate(x,y-90);c.scale(dir,1);
        for(let j=0;j<8;j++){
          const y1=16*j-60;
          poly([-120-(j*41+t*890)%118,y1,44,y1-4,68,y1,27,y1+3],j%2?(act==='drive'?'#cc60ffbd':'#44e8f5b0'):'#faffff9e')
        }
        c.restore()
      }
      if(p.armor>0){
        halo(x,y-90,148,'#ffb42c');
        for(let j=0;j<11;j++){
          const q=(t*1.46+j*.276)%1;
          star(x+stretch*(72*Math.sin(j*9+q)),y-188*q,9*(1-q*.66),4,'#ffe477',q*4)
        }
      }
      if(act==='vortex'){
        cyclone(x,y,a,false);
        const spin=Math.cos(5*TAU*a);
        c.save();c.translate(x,y+dy);c.scale((spin<0?-1:1)*(.76+.24*Math.abs(spin)),1);
        avatar(p,0,0,pose,lean,p.inv>0?.72:1);c.restore();
        cyclone(x,y,a,true)
      }else avatar(p,x,y+dy,pose,lean,p.inv>0?.72:1);
      if(p.armor>0||p.inv>0||p.safe>0){
        const glow=p.armor>0?'#ffcf48':p.safe>0?'#c7a6ff':cyan;
        for(let j=0;j<3;j++){
          const angle=j*2.094+t*5;
          oval(x,y-86,101*stretch,103,null,glow+'d0',4,angle,angle+1.35)
        }
      }
      if(attack&&a>.09&&a<.83){
        c.save();c.translate(x,y-112);c.scale(dir*stretch,1);
        if(act==='punch'){
          const col=p.combo===3?lemon:p.hero===2?violet:p.hero?hot:cyan;
          c.rotate((a-.42)*(p.combo===2?-2:2));
          c.globalAlpha=clamp((.83-a)*3);
          poly([3,-76,107,-42,154,-7,102,43,26,58,97,19,122,-6,86,-40],col+'cb');
          poly([47,-58,121,-30,158,-7,96,36,127,-6,106,-26],white)
        }else if(charge){
          poly([27,-97,106,-42,153,16,44,106,98,14],act==='drive'?'#ce8cffd5':'#28f3e8ca');
          poly([46,-77,139,12,47,93,111,14],white)
          if(act==='drive')star(126,5,52,7,lemon,t*6)
        }else if(act==='bolt'||act==='pot'){
          halo(95,-15,69,p.hero?'#fe5721':'#67ebff');
          star(95,-15,28,7,white,t*6)
        }
        c.restore()
      }
    }
    function tag(p,i){
      if(p.hp<=0)return;
      const foe=s.p[1-i], prox=Math.abs(foe.x-p.x)<105*stretch&&Math.abs(p.z-foe.z)<60;
      const status=p.armor>0?'霸体':p.safe>p.stun?'保护':p.speed>0?'疾风':p.stun>.25?'眩晕':'';
      const self=i===me, half=self?47:30;
      const bias=p.x<foe.x||p.x===foe.x&&i===0?-1:1;
      const lifting=p.act==='dumbbell'&&p.dur-p.swing<.30-1e-6;
      const x=clamp(p.x+(lifting?-p.face*127*stretch:prox?bias*46*stretch:0),half*stretch+10,1270-half*stretch);
      c.save();c.translate(x,ground+p.z-size-37+(calm?0:2*Math.sin(t*4+i)));c.scale(stretch,1);
      poly([-half+3,-16,half+4,-16,half-3,13,7,13,-1,23,-9,13,-half-4,13],teams[i],ink,3);
      type((i+1)+'P'+(self?' 我':''),0,0,21,ink,0);
      if(status)type(status,0,-36,22,p.armor>0?lemon:p.safe>0?'#e5cbff':cyan,5);
      c.restore()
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
    function missile(b){
      const x=b.x,y=ground+b.z-96,owner=s.p[b.owner];
      if(b.type==='hook')noodle(owner.x+owner.face*78*stretch,ground+owner.z-114,x,y,t*21);
      c.save();c.translate(x,y);c.scale(b.face*stretch,1);
      if(b.type==='paper'){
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
      }else{
        const col=v.type==='warnBell'?violet:v.type==='warnPot'?'#ff6939':'#65eaff';
        oval(0,0,r,h,'#ec342c54',white,3);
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
    function bell(x,y,angle,scale){
      c.save();c.translate(x,y);c.scale(stretch*scale,scale);c.rotate(angle);
      halo(0,0,124,'#a35aff');
      poly([-57,-9,57,-9,57,9,-57,9],'#dbbdff',white,4);
      poly([-41,-6,41,-6,41,-2,-41,-2],white);
      for(const sign of [-1,1]){
        c.save();c.scale(sign,1);
        poly([29,-27,37,-36,51,-36,57,-26,57,26,51,36,37,36,29,27],'#9e40ffdc',white,4);
        poly([34,-22,38,-32,49,-32,53,-22,53,18,34,18],violet);
        poly([36,-25,39,-31,49,-31,50,-26],white);
        poly([54,-22,61,-27,71,-27,75,-22,75,22,71,27,61,27,54,22],'#7d34eddd',white,4);
        poly([58,-19,63,-24,69,-24,73,-19,73,-14,58,-14],violet);
        poly([37,20,52,20,48,29,40,29],'#c28efa');
        c.restore()
      }
      c.restore()
    }
    function bellTrail(v){
      // The sprite slams its own weight down. Its glowing echo arcs to the marked spot.
      const u=clamp(1-v.life/v.flight),start=v.sx+v.face*65*stretch;
      const arc=u=>[start+(v.x-start)*u,ground+v.sz+(v.z-v.sz)*u-26-550*u*(1-u)];
      if(u<.48){
        const k=1-u/.48;
        oval(start,ground+v.sz,124*(1-k),43*(1-k),null,violet,2+10*k);
        star(start,ground+v.sz-9,84*k,8,white,u);
      }
      for(const d of [-1,0,1]){
        const tail=[];
        for(let j=0;j<=12;j++){
          const [x,y]=arc(Math.max(0,u-.25+j/48));tail.push(x,y+d*17)
        }
        poly(tail,null,d?'#ba6dffad':'#ffe9ffbc',d?6:12,false)
      }
      const [x,y]=arc(u);
      bell(x,y,(u*1.25-.25)*TAU*v.face,.67+.3*u)
    }
    function effect(v){
      const r=v.r||130,a=clamp(v.life/v.max),q=1-a,owner=s.p[v.owner];
      c.save();c.translate(v.x,ground+v.z);c.globalAlpha=clamp(a*2.6);
      if(v.type==='bellImpact'){
        const spread=1-a*a;
        oval(0,0,r*spread,r*.47*spread,'#9d4bfe55',violet,11*a+2);
        oval(0,0,r*spread*.85,r*.37*spread,null,white,5*a+2);
        for(let j=0;j<11;j++){
          const angle=j*TAU/11,dx=Math.cos(angle),dy=.46*Math.sin(angle),l=r*spread;
          poly([dx*l*.34,dy*l*.34,dx*l*.68-7*dy,dy*l*.68+5*dx,dx*l,dy*l],ink);
          const x=dx*l*.96,y=dy*l-(30+16*(j%4))*Math.sin(q*Math.PI);
          poly([x-6,y+5,x-4,y-6,x+8,y-3,x+6,y+6],j%2?violet:'#f1dffe',ink,2)
        }
        bell(0,-28-30*Math.sin(q*Math.PI),q*.26*v.face,1-.42*q);
        star(0,-9,74*a,8,lemon,q);star(0,-9,49*a,7,white,q+.26)
      }else if(v.type==='bolt'){
        const line=[0,0],jig=Math.floor(q*6);
        for(let j=1;j<=14;j++)line.push(37*Math.sin(j*36+jig*9)+(j%3===0?32:-9),-43*j);
        poly(line,null,'#537bff74',76*a+10,false);poly(line,null,cyan,33*a+8,false);poly(line,null,white,15*a+2,false);
        for(let j=0;j<5;j++)star(Math.cos(j*11)*r*.67,-23-18*(j%3),58*a,6,'#eeffff',j+q);
        oval(0,0,r*(1-a*a),r*.42*(1-a*a),null,cyan,13*a+3)
      }else if(v.type==='burst'){
        for(let j=-5;j<=5;j++){
          const x=j*r*.18,h=(74+34*Math.cos(j*4))*Math.sin(Math.PI*q);
          poly([x-26,0,x*1.4,-h,x+24,0],j%2?'#ff4221':'#ff9610');
          poly([x-15,0,x*1.28,-h*.62,x+18,0],lemon);
          oval(x*1.48,-h*1.4,5,9,'#fff8ad')
        }
      }else if(v.type==='hit'){
        c.translate(0,-105);c.scale(stretch,1);
        const range=clamp((v.n||10)*1.3+43,47,101),impact=clamp(1-q*2);
        if(impact>0){
          star(0,0,range*impact,10,hot,q);
          star(0,0,range*.82*impact,8,lemon,-q);
          star(0,0,range*.65*impact,6,white,.22);
          for(let j=0;j<7;j++){
            const angle=j*.898+v.x,dx=Math.cos(angle),dy=Math.sin(angle),l=range*(1+q);
            poly([dx*l,dy*l,dx*l*.65+4*dy,dy*l*.65-4*dx,dx*l*.65-4*dy,dy*l*.65+4*dx],white)
          }
        }
      }else if(v.type==='scatter'){
        for(let j=0;j<3;j++){
          const rad=(r+24)*(1-Math.pow(a,3));
          oval(0,-j*41,rad,rad*.44,null,j?cyan:white,Math.max(1,a*11),t*5+j*2,t*5+j*2+4.9)
        }
        type('散',0,-92-45*q,68,white,8)
      }else if(v.type==='sub'){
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
        const victim=s.p[1-v.owner];
        noodle(owner.x-v.x+owner.face*60*stretch,owner.z-v.z-112,victim.x-v.x,victim.z-v.z-92,t*26);
        oval(victim.x-v.x,victim.z-v.z-92,79*stretch,18,null,lemon,6,0,TAU,-.24)
      }
      c.restore()
    }
    function damage(v){
      const a=clamp(v.life/v.max),q=1-a;
      c.save();c.translate(clamp(v.x+(v.face||1)*(45+44*q)*stretch,57,1223),ground+v.z-149-92*q);
      c.scale(stretch,1);c.transform(1,0,-.16,1,0,0);c.globalAlpha=clamp(a*3);
      type(String(v.n),0,0,(v.n>=28?45:35)+19*clamp(1-q*4),v.n>=28?lemon:white,6);
      c.restore()
    }
    function combo(p,i){
      if(!(p.hits>=2&&p.link>0))return;
      const side=i?-1:1;
      let x=640-side*(622-101*ratio);
      const near=s.p.some(o=>Math.abs((o.x-focus)*zoom+640-x)<135*ratio&&o.z<36);
      if(near)x+=side*185*ratio;
      c.save();c.translate(x,165);c.scale(ratio,1);c.transform(1,-.06,-.13,1,0,0);
      c.globalAlpha=clamp(p.link*4);
      const bump=calm?0:13*clamp((p.link-.90)/.15);
      poly([-69,17,80,9,56,26,-73,30],teams[i]);
      poly([-64,17,40,14,62,19,-45,27],ink);
      type(String(p.hits),-26,0,51+bump,lemon,8);
      type('连击',35,1,24,white,5);
      c.restore()
    }
    c.save();c.lineJoin='round';c.lineCap='round';
    if(!calm){
      let shake=0;
      for(const v of fx)if(v.type==='hit'&&v.n>12||v.type==='bolt'||v.type==='bellImpact')shake=Math.max(shake,clamp(1-(v.max-v.life)*7));
      if(shake)c.translate(Math.sin(t*116)*shake*5,Math.cos(t*86)*shake*4)
    }
    c.save();
    if(!hi)rooftop();
    if(zoom!==1){c.translate(640,0);c.scale(zoom,1);c.translate(-focus,0)}
    if(hi)rooftop();
    for(const v of fx)if(v.type==='warnPot'||v.type==='warnBolt'||v.type==='warnBell'||v.type==='pot')field(v);
    for(let i=0;i<2;i++)shadow(s.p[i],i);
    const first=s.p[0].z>s.p[1].z?1:0;
    fighter(s.p[first],first);fighter(s.p[1-first],1-first);
    for(const shot of s.shots||[])missile(shot);
    for(const v of fx)if(v.type==='warnBell'&&v.released)bellTrail(v);else effect(v);
    for(let i=0;i<2;i++)tag(s.p[i],i);
    for(const v of fx)if(v.type==='hit'&&v.n)damage(v);
    c.restore();
    for(let i=0;i<2;i++)combo(s.p[i],i);
    c.restore()
  }
})();
