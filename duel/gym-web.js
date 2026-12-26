// Network priority belongs to invitations and input. Keep low-resolution
// portraits available, then only fetch the full sheets used in this room.
window.MatchArt=(()=>{
 const wanted=new Set(),jobs=new Map();
 function request(k){
  wanted.add(k);
  const start=jobs.get(k);
  if(start){jobs.delete(k);start()}
 }
 function queue(image,url,small){
  const k=url.split('/').pop().split('-')[0];
  jobs.set(k,()=>{image.fetchPriority='low';image.src=url});
  if(wanted.has(k))request(k);
  if(small)small.addEventListener('error',()=>request(k),{once:true})
 }
 return {queue,use(id){
  if(id>=2)request(['','','gym','goat','doctor','axis'][id]);
  if(id===5)request('spirit')
 }}
})();

// Poses in original atlas pixels: source bounds, foot pivot and reference height.
(function(){
 'use strict';
 const frames=[
  [59,2,385,501,250,493,486],
  [533,4,432,495,751,489,487],
  [1121,3,301,500,1252,491,486],
  [28,543,464,480,233,1012,479],
  [553,505,408,517,755,1012,408],
  [1042,602,460,422,1203,1012,481]
 ];
 let pending,full;
 function load(prefix){
  if(pending)return pending;
  pending=new Promise((resolve,reject)=>{
   const hd=new Image();let small=null,timer;
   const fallback=()=>{
    if(small||full)return;
    small=new Image();small.onload=()=>resolve(small);small.onerror=()=>reject(new Error('健身房怪人动作图加载失败'));
    small.src='./p-ffb51da89923cd.png'
   };
   hd.onload=()=>{
    full=hd;clearTimeout(timer);resolve(hd);
    if(small)window.dispatchEvent(new Event('gymart'))
   };
   hd.onerror=fallback;fallback();
   window.MatchArt.queue(hd,prefix+'gym-9.webp',small)
  });
  return pending
 }
 function draw(c,img,pose,x,y,h,facing=1,tilt=0,alpha=1){
  img=full||img;
  if(!img||!img.width)return;
  const [sx,sy,w,hh,ax,ay,base]=frames[pose]||frames[0],k=h/base;
  const u=(img.naturalWidth||img.width)/1536,v=(img.naturalHeight||img.height)/1024;
  c.save();c.translate(x,y);c.rotate(tilt);c.scale((facing<0?-1:1)*k,k);
  c.globalAlpha*=Math.max(0,Math.min(alpha,1));
  c.drawImage(img,sx*u,sy*v,w*u,hh*v,sx-ax,sy-ay,w,hh);c.restore()
 }
 function portrait(c,img,w,h,offset=0){
  img=full||img;if(!img||!img.width)return;
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
  const bg=c.createLinearGradient(0,h,w,0);
  bg.addColorStop(0,'#302569');bg.addColorStop(.6,'#a56cf7');bg.addColorStop(1,'#48229a');
  c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle='#edd3ff7d';
  for(let i=0;i<14;i++){
   c.beginPath();c.moveTo(w*.49,h*.45);c.lineTo(w*(i%2),h*(i%7-1)/4);c.lineTo(w*(i%2),h*((i%7-1)/4+.054));c.fill()
  }
  const k=Math.max(w/212,h/224);
  draw(c,img,0,w*.49-12*k,495*k+h*offset,486*k,1);
  c.restore()
 }
 window.Gym={load,draw,portrait};
})();
