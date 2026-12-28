// Each pose carries a foot pivot, so cropped frames don't slide on the floor.
(function(){
 'use strict';
 const frames=[
  [59,2,366,499,245,492,484],
  [513,2,445,501,735,491,480],
  [1104,5,293,504,1245,494,481],
  [23,522,480,497,244,1005,470],
  [587,503,382,517,737,1007,499],
  [1025,581,500,435,1198,1004,460]
 ];
 function load(paint){
  return new Promise(resolve=>{
   const hd=new Image(),tiny=new Image();let ready=false;
   const display=pic=>{paint(pic);resolve(pic)};
   tiny.onload=()=>{if(!ready)display(tiny)};
   hd.onload=()=>{ready=true;display(hd)};
   tiny.onerror=()=>{if(hd.complete&&!hd.naturalWidth)resolve(null)};
   hd.onerror=()=>{if(tiny.complete&&!tiny.naturalWidth)resolve(null)};
   tiny.src='./p-f4a0b70d9e7c5f.png';window.MatchArt.queue(hd,'./goat-11.webp',tiny)
  })
 }
 function draw(c,img,pose,x,y,h,facing=1,tilt=0,alpha=1){
  if(!img||!img.width)return;
  const [sx,sy,w,hh,ax,ay,base]=frames[pose]||frames[0],k=h/base;
  const u=(img.naturalWidth||img.width)/1536,v=(img.naturalHeight||img.height)/1024;
  c.save();c.translate(x,y);c.rotate(tilt);c.scale((facing<0?-1:1)*k,k);
  c.globalAlpha*=Math.max(0,Math.min(alpha,1));
  c.drawImage(img,sx*u,sy*v,w*u,hh*v,sx-ax,sy-ay,w,hh);c.restore()
 }
 const head=new Image();
 head.src='./p-767f8e0a3e2365.jpg';
 function portrait(c,img,w,h){
  if(head.naturalWidth){
   c.drawImage(head,(w-h)*.5,-h*.04,h,h);
   c.fillStyle='#291b11';c.fillRect(0,h*.96,w,h*.04);return
  }
  if(!head.complete)head.onload=()=>portrait(c,img,w,h);
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
  const g=c.createLinearGradient(0,h,w,0);g.addColorStop(0,'#492413');g.addColorStop(.64,'#ee851c');g.addColorStop(1,'#502713');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.save();c.translate(w*.43,h*.42);
  for(let i=0;i<18;i++){c.rotate(Math.PI/9);c.fillStyle='#ffeec55e';c.beginPath();c.moveTo(0,0);c.lineTo(w,-w*.05);c.lineTo(w,w*.02);c.fill()}
  c.restore();
  const k=w/139;draw(c,img,0,w*.47,(492-17)*k,480*k,-1);c.restore()
 }
 window.Goat={load,draw,portrait};
})();
// Each pose carries a foot pivot, so cropped frames don't slide on the floor.
(function(){
 'use strict';
 const frames=[
  [42,6,400,502,239,494,482],
  [493,6,470,493,734,483,470],
  [1035,7,375,504,1219,500,487],
  [7,521,468,500,235,1009,478],
  [539,523,440,497,764,1008,473],
  [1025,524,491,495,1296,1006,472]
 ];
 function load(paint){
  return new Promise(resolve=>{
   const hd=new Image(),tiny=new Image();let ready=false;
   const display=pic=>{paint(pic);resolve(pic)};
   tiny.onload=()=>{if(!ready)display(tiny)};
   hd.onload=()=>{ready=true;display(hd)};
   tiny.onerror=()=>{if(hd.complete&&!hd.naturalWidth)resolve(null)};
   hd.onerror=()=>{if(tiny.complete&&!tiny.naturalWidth)resolve(null)};
   tiny.src='./p-da3153bad2edd5.png';window.MatchArt.queue(hd,'./doctor-11.webp',tiny)
  })
 }
 function draw(c,img,pose,x,y,h,facing=1,tilt=0,alpha=1){
  if(!img||!img.width)return;
  const [sx,sy,w,hh,ax,ay,base]=frames[pose]||frames[0],k=h/base;
  const u=(img.naturalWidth||img.width)/1536,v=(img.naturalHeight||img.height)/1024;
  c.save();c.translate(x,y);c.rotate(tilt);c.scale((facing<0?-1:1)*k,k);
  c.globalAlpha*=Math.max(0,Math.min(alpha,1));
  c.drawImage(img,sx*u,sy*v,w*u,hh*v,sx-ax,sy-ay,w,hh);c.restore()
 }
 function portrait(c,img,w,h){
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
  const g=c.createLinearGradient(0,h,w,0);g.addColorStop(0,'#062834');g.addColorStop(.64,'#0abe8d');g.addColorStop(1,'#085746');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.save();c.translate(w*.43,h*.42);
  for(let i=0;i<18;i++){c.rotate(Math.PI/9);c.fillStyle='#ffeec55e';c.beginPath();c.moveTo(0,0);c.lineTo(w,-w*.05);c.lineTo(w,w*.02);c.fill()}
  c.restore();
  const k=w/148;draw(c,img,0,w*.49,(494-26)*k,482*k,-1);c.restore()
 }
 window.Doctor={load,draw,portrait};
})();
// Format: source crop, foot anchor and nominal height. Dimensions are in atlas pixels.
(function(){
'use strict';
function sheet(file,preview,poses,spirits){
 function load(paint){
  return new Promise(resolve=>{
   const small=new Image(),hd=new Image();let ready=false;
   function show(pic){paint(pic);resolve(pic)}
   small.onload=()=>{if(!ready)show(small)};
   hd.onload=()=>{ready=true;show(hd)};
   small.onerror=()=>{if(hd.complete&&!hd.naturalWidth)resolve(null)};
   hd.onerror=()=>{if(small.complete&&!small.naturalWidth)resolve(null)};
   small.src=preview;window.MatchArt.queue(hd,file,small)
  })
 }
 function draw(c,img,pose,x,y,h,facing=1,tilt=0,alpha=1){
  if(!img||!img.width||!h)return;
  const [sx,sy,w,hh,px,py,base]=poses[pose]||poses[0],k=h/base;
  const u=(img.naturalWidth||img.width)/1536,v=(img.naturalHeight||img.height)/1024;
  c.save();c.translate(x,y);c.rotate(tilt);c.scale(facing<0?-k:k,k);
  c.globalAlpha*=Math.min(1,Math.max(0,alpha));
  if(spirits&&(pose===3||pose===5)){
   // The spear tip sits above the next sprite's trailing boot.
   c.beginPath();c.moveTo(1038-px,580-py);c.lineTo(1038-px,800-py);
   c.lineTo(1002-px,920-py);c.lineTo(1002-px,1024-py);
   const edge=(pose===3?450:1536)-px;c.lineTo(edge,1024-py);c.lineTo(edge,580-py);c.closePath();c.clip()
  }
  c.drawImage(img,sx*u,sy*v,w*u,hh*v,sx-px,sy-py,w,hh);c.restore()
 }
 return {draw,load}
}
window.Axis=sheet('./axis-12.webp','./p-6f756b9bd72625.png',[
 [69,2,321,508,230,501,492],[495,8,482,489,737,484,469],[1067,13,330,498,1229,502,481],
 [20,517,446,503,233,1009,482],[552,504,438,515,765,1008,478],[1032,516,468,503,1271,1008,483]
]);
window.Spirit=sheet('./spirit-12.webp','./p-b8ed76605145a1.png',[
 [3,1,470,501,211,489,437],[5,515,434,503,220,1006,445],
 [493,14,511,496,725,481,430],[451,606,587,376,716,966,430],
 [1057,1,461,504,1276,489,421],[1008,642,491,376,1262,1001,423]
],true);
const face=new Image();face.src='./p-ad0fc808c489b5.jpg';
Axis.portrait=function(c,img,w,h){
 if(face.naturalWidth){c.drawImage(face,(w-h)*.5,0,h,h);return}
 if(!face.complete)face.onload=()=>Axis.portrait(c,img,w,h);
 c.fillStyle='#931e40';c.fillRect(0,0,w,h);
 const k=w/144;Axis.draw(c,img,0,w*.5,480*k,492*k,1)
}
})();
// Animation frames sit on a floor anchor even when the silhouette changes.
// Every sheet has its own original coordinate space and named version.
(function(){
 'use strict';
 const catalog=[{"w":1254,"h":1254,"height":394,"poses":[[52,12,343,398,186,405],[463,11,328,399,606,405],[911,8,248,406,1004,409],[25,474,379,347,195,816],[509,413,226,426,591,834],[886,482,325,338,1040,815],[78,877,261,367,187,1239],[411,884,412,326,607,1205],[866,925,345,318,1023,1238]],"file":"moves-16-0.webp","thumb":"./p-96c92d3dabfe7d.png"},{"w":1254,"h":1254,"height":390,"poses":[[8,6,401,405,163,403],[418,9,401,402,579,403],[835,9,414,402,1003,403],[31,428,353,401,185,821],[431,420,372,409,580,821],[851,437,350,392,1034,821],[45,861,279,388,171,1241],[380,858,437,357,593,1207],[882,920,334,325,1036,1237]],"file":"moves-16-1.webp","thumb":"./p-d37fcbcf0f0ec6.png"},{"w":1254,"h":1254,"height":395,"poses":[[51,9,346,401,195,405],[456,8,329,402,600,405],[909,7,227,403,1000,405],[47,420,337,404,204,819],[462,472,332,350,605,817],[879,430,342,394,1042,819],[64,864,313,382,193,1241],[415,876,395,309,612,1180],[888,897,342,348,1036,1240]],"file":"moves-16-2.webp","thumb":"./p-d5aa2bf9e280ca.png"},{"w":1254,"h":1254,"height":395,"poses":[[62,11,348,400,185,406],[454,74,371,337,574,406],[833,42,406,367,1014,404],[51,532,336,296,171,823],[429,443,397,384,603,822],[896,416,310,412,1045,823],[50,858,259,380,174,1233],[374,878,445,323,597,1196],[868,952,315,289,1011,1236]],"file":"moves-16-3.webp","thumb":"./p-ea31e01a978262.png"},{"w":1254,"h":1254,"height":380,"poses":[[3,10,406,397,173,396],[418,12,392,398,602,399],[834,10,418,398,1038,397],[3,411,371,423,178,823],[389,447,450,382,572,818],[848,432,399,402,1055,823],[14,857,321,388,183,1234],[393,865,432,340,603,1194],[875,898,353,346,1058,1233]],"file":"moves-16-4.webp","thumb":"./p-b49d539e923481.png"},{"w":1254,"h":1254,"height":397,"poses":[[51,10,335,403,180,408],[455,12,346,402,594,409],[863,10,379,403,963,408],[28,432,348,401,167,828],[477,414,342,419,622,828],[891,428,339,405,1059,828],[72,868,252,379,179,1242],[395,887,441,309,600,1191],[889,921,332,324,1052,1240]],"file":"moves-16-5.webp","thumb":"./p-d1b3ecda55779d.png"}];
 const entries=catalog.map(()=>({}));
 function load(id){
  const entry=entries[id],item=catalog[id];
  if(!entry||entry.loading)return;
  entry.loading=true;
  function request(src,small){
   const im=new Image();
   im.onload=()=>{if(!entry.pic||!small)entry.pic=im};
   im.onerror=()=>{if(!small)entry.full=null};
   if(!small){im.fetchPriority='low';im.decoding='async'}
   im.src=src;
   return im
  }
  if(item.thumb&&!entry.tiny)entry.tiny=request(item.thumb,true);
  if(!entry.full)entry.full=request('./'+item.file,false);
 }
 function draw(c,id,k,x,y,h,face,tilt=0,alpha=1,stretch=1){
  const item=catalog[id],entry=entries[id];
  if(!item||!item.poses[k])return false;
  if(!entry.loading)load(id);
  const pic=entry.pic;
  if(!pic||!pic.naturalWidth)return false;
  const [left,top,w,d,px,py]=item.poses[k];
  const f=pic.naturalWidth/item.w,g=pic.naturalHeight/item.h;
  const scale=h/item.height;
  c.save();c.translate(x,y);c.rotate(tilt);c.globalAlpha*=alpha;
  c.scale((face<0?-1:1)*stretch*scale,scale);
  c.imageSmoothingQuality='high';
  c.drawImage(pic,left*f,top*g,w*f,d*g,left-px,top-py,w,d);
  c.restore();return true
 }
 window.CombatArt={load,draw};
})();

// Animation frames sit on a floor anchor even when the silhouette changes.
// Every sheet has its own original coordinate space and named version.
(function(){
 'use strict';
 const catalog=[{"w":736,"h":848,"height":404,"poses":[[0,0,368,424,164,385],[368,0,368,424,442,384],[0,424,368,424,168,796],[368,424,368,424,431,809]],"file":"stride-17-0.webp","thumb":"./p-785bc9fdcfe50a.png"},{"w":736,"h":848,"height":410,"poses":[[0,0,368,424,168,398],[368,0,368,424,441,401],[0,424,368,424,168,805],[368,424,368,424,432,820]],"file":"stride-17-1.webp","thumb":"./p-d33863f01038cb.png"},{"w":736,"h":848,"height":418,"poses":[[0,0,368,424,163,403],[368,0,368,424,439,404],[0,424,368,424,178,816],[368,424,368,424,443,826]],"file":"stride-17-2.webp","thumb":"./p-6cb8ce244b67ec.png"},{"w":736,"h":848,"height":401,"poses":[[0,0,368,424,164,375],[368,0,368,424,447,377],[0,424,368,424,170,791],[368,424,368,424,435,804]],"file":"stride-17-3.webp","thumb":"./p-3a8d0af6d8720c.png"},{"w":736,"h":848,"height":408,"poses":[[0,0,368,424,175,385],[368,0,368,424,510,388],[0,424,368,424,181,797],[368,424,368,424,489,811]],"file":"stride-17-4.webp","thumb":"./p-3b41249d4f9bde.png"},{"w":736,"h":848,"height":417,"poses":[[0,0,368,424,161,405],[368,0,368,424,458,403],[0,424,368,424,179,819],[368,424,368,424,438,827]],"file":"stride-17-5.webp","thumb":"./p-678d4d7b6a47ce.png"}];
 const entries=catalog.map(()=>({}));
 function load(id){
  const entry=entries[id],item=catalog[id];
  if(!entry||entry.loading)return;
  entry.loading=true;
  function request(src,small){
   const im=new Image();
   im.onload=()=>{if(!entry.pic||!small)entry.pic=im};
   im.onerror=()=>{if(!small)entry.full=null};
   if(!small){im.fetchPriority='low';im.decoding='async'}
   im.src=src;
   return im
  }
  if(item.thumb&&!entry.tiny)entry.tiny=request(item.thumb,true);
  if(!entry.full)entry.full=request('./'+item.file,false);
 }
 function draw(c,id,k,x,y,h,face,tilt=0,alpha=1,stretch=1){
  const item=catalog[id],entry=entries[id];
  if(!item||!item.poses[k])return false;
  if(!entry.loading)load(id);
  const pic=entry.pic;
  if(!pic||!pic.naturalWidth)return false;
  const [left,top,w,d,px,py]=item.poses[k];
  const f=pic.naturalWidth/item.w,g=pic.naturalHeight/item.h;
  const scale=h/item.height;
  c.save();c.translate(x,y);c.rotate(tilt);c.globalAlpha*=alpha;
  c.scale((face<0?-1:1)*stretch*scale,scale);
  c.imageSmoothingQuality='high';
  c.drawImage(pic,left*f,top*g,w*f,d*g,left-px,top-py,w,d);
  c.restore();return true
 }
 window.StrideArt={load,draw};
})();

// Animation frames sit on a floor anchor even when the silhouette changes.
// Every sheet has its own original coordinate space and named version.
(function(){
 'use strict';
 const catalog=[{"w":1254,"h":1254,"height":382,"poses":[[0,0,414,411,190,403],[414,0,422,411,610,403],[836,0,418,411,1031,403],[0,411,414,425,187,821],[414,411,422,425,608,820],[836,411,418,425,1030,821],[0,836,414,418,187,1239],[414,836,422,418,584,1239],[836,836,418,418,1025,1239]],"file":"motion-27-0.webp"},{"w":1254,"h":1254,"height":380,"poses":[[0,0,394,419,184,407],[394,0,461,419,597,407],[855,0,399,419,1012,407],[0,419,394,401,180,811],[394,419,461,401,594,812],[855,419,399,401,1015,811],[0,820,394,434,178,1234],[394,820,461,434,544,1234],[855,820,399,434,1005,1234]],"file":"motion-27-1.webp"},{"w":1254,"h":1254,"height":390,"poses":[[0,0,416,419,192,408],[416,0,420,419,603,408],[836,0,418,419,1022,408],[0,419,416,409,192,824],[416,419,420,409,603,824],[836,419,418,409,1022,823],[0,828,416,426,192,1244],[416,828,420,426,603,1245],[836,828,418,426,1022,1245]],"file":"motion-27-2.webp"},{"w":1254,"h":1254,"height":398,"poses":[[0,0,409,446,174,423],[409,0,427,446,585,423],[836,0,418,446,1016,422],[0,446,409,377,162,807],[409,446,427,377,579,804],[836,446,418,377,1004,807],[0,823,409,431,171,1236],[409,823,427,431,583,1237],[836,823,418,431,1017,1236]],"file":"motion-27-3.webp"},{"w":1254,"h":1254,"height":389,"poses":[[0,0,397,415,202,405],[397,0,446,415,632,405],[843,0,411,415,1040,406],[0,415,397,408,197,821],[397,415,446,408,620,819],[843,415,411,408,1045,819],[0,823,397,431,197,1241],[397,823,446,431,595,1239],[843,823,411,431,1049,1242]],"file":"motion-27-4.webp"},{"w":1254,"h":1254,"height":394,"poses":[[0,0,408,420,191,408],[408,0,422,420,606,409],[830,0,424,420,1036,409],[0,420,408,413,193,827],[408,420,422,413,602,827],[830,420,424,413,1040,827],[0,833,408,421,191,1242],[408,833,422,421,575,1242],[830,833,424,421,1034,1242]],"file":"motion-27-5.webp"}];
 const entries=catalog.map(()=>({}));
 function load(id){
  const entry=entries[id],item=catalog[id];
  if(!entry||entry.loading)return;
  entry.loading=true;
  function request(src,small){
   const im=new Image();
   im.onload=()=>{if(!entry.pic||!small)entry.pic=im};
   im.onerror=()=>{if(!small)entry.full=null};
   if(!small){im.fetchPriority='low';im.decoding='async'}
   im.src=src;
   return im
  }
  if(item.thumb&&!entry.tiny)entry.tiny=request(item.thumb,true);
  if(!entry.full)entry.full=request('./'+item.file,false);
 }
 function draw(c,id,k,x,y,h,face,tilt=0,alpha=1,stretch=1){
  const item=catalog[id],entry=entries[id];
  if(!item||!item.poses[k])return false;
  if(!entry.loading)load(id);
  const pic=entry.pic;
  if(!pic||!pic.naturalWidth)return false;
  const [left,top,w,d,px,py]=item.poses[k];
  const f=pic.naturalWidth/item.w,g=pic.naturalHeight/item.h;
  const scale=h/item.height;
  c.save();c.translate(x,y);c.rotate(tilt);c.globalAlpha*=alpha;
  c.scale((face<0?-1:1)*stretch*scale,scale);
  c.imageSmoothingQuality='high';
  c.drawImage(pic,left*f,top*g,w*f,d*g,left-px,top-py,w,d);
  c.restore();return true
 }
 window.MotionArt={load,draw};
})();

// Impacts remain on their gameplay tick. Keys 0..8 are new in-betweens and
// special poses, 10..18 are the original strike, reaction and landing poses.
(function(){
 'use strict';
 const cards=[13,10,11,13,14];
 const branches=[
   [[1,2,0],[1,2,3],[4,1,0],[1,7,4],[4,5,3]],
   [[1,2,0],[3,6,0],[4,7,2],[1,7,3],[4,5,8]],
   [[1,2,0],[1,2,3],[4,1,0],[4,5,3],[15,8,4]],
   [[1,2,8],[4,5,4],[1,2,8],[4,6,3],[15,2,8]],
   [[1,2,0],[3,1,2],[1,2,0],[4,5,3],[15,7,2]],
   [[1,2,0],[3,1,2],[1,2,3],[3,6,2],[4,5,6]]
 ];
 const sequence={
   paper:[6,6,2,6,2,6,2,0],rush:[1,4,7,7,13,7,1,0],bolt:[4,5,8,8,8,5,2,0],
   soup:[1,6,6,11,11,3,0],hook:[1,2,7,12,13,3,0],pot:[4,5,8,8,14,6,0],
   pulldown:[1,5,6,6,6,15,3,1,0],drive:[1,4,7,10,10,2,0],
   dumbbell:[4,1,15,8,8,15,14,14,4,1,0],
   snipe:[0,1,2,2,2,2,2,8,8,1,0],backstep:[1,4,7,5,6,4,0],
   triple:[1,2,2,2,10,8,2,2,10,8,2,2,10,8,2,1,0],
   cap:[1,6,2,2,10,2,0,0],dashPalm:[1,4,7,7,7,10,2,0],
   formula:[3,15,5,8,8,8,8,5,2,0],houyi:[1,6,13,7,2,0],
   nezha:[4,6,7,10,2,0],wukong:[4,5,8,8,14,7,2,0],bind:[3,6,13,2,0]
 };
 function select(id,act,age,dur,stage,hit){
   if(!Number.isFinite(age)||!(dur>0))return -1;
   if(hit>0&&stage>0&&stage<=5){
     const [wind,lead,release]=branches[id][stage-1];
     if(age<hit-1e-6)return age<hit*.55?wind:lead;
     const q=(age-hit)/(dur-hit);
     if(q<.48)return id===5?cards[stage-1]:9+stage;
     return q<.8?release:0
   }
   const seq=sequence[act];
   return seq?seq[Math.max(0,Math.min(seq.length-1,Math.floor(age/dur*seq.length)))]:-1
 }
 function draw(c,id,key,x,y,h,d,lean,alpha,stretch){
   if(key<0||key==null)return false;
   const atlas=key>=10?window.CombatArt:window.MotionArt;
   return !!atlas?.draw(c,id,key%10,x,y,h,d,lean,alpha,stretch)
 }
 window.Motion27={select,draw};
})();

/* Active skills share the character's enamel colours. Attacks and utility keys
   have a translucent face so that the stage remains visible through them. */
window.padGlyph=(function(){
 const utility={
  jump:'M4 24 24 4 44 24 39 29 24 15 9 29ZM4 39 24 20 44 39 39 44 24 30 9 44Z',
  guard:'M24 2Q34 9 44 9Q44 36 24 46Q4 36 4 9Q14 9 24 2ZM24 9 11 14Q13 32 24 38Q35 32 37 14ZM24 14V33Q17 28 16 17Z',
  heal:'M17 4H31V17H44V31H31V44H17V31H4V17H17Z',
 };
 return function(name){
   if(utility[name])return '<svg class="sigil" viewBox="0 0 48 48" aria-hidden="true"><path d="'+utility[name]+'" fill="currentColor" fill-rule="evenodd" stroke="none"/></svg>';
   return duelIcon(name,skillRim(name)?'pad':'utility')
 };
})();
window.finishPad=function(button){
 const image=button.querySelector('.ability-art');
 button.classList.toggle('painted',!!image);
 if(image)button.style.setProperty('--tone',image.style.color);
 else button.style.removeProperty('--tone');
};

// Right thumb, shared by campaign, practice and network matches. Keep the
// origin under the finger even when the game is rotated inside a portrait tab.
window.AimPad={
 active:null,
 begin(layer,turned,id,k,x,y){
  this.clear();
  const b=layer.getBoundingClientRect();
  const w=turned?b.height:b.width,h=turned?b.width:b.height;
  const cx=turned?y-b.top:x-b.left,cy=turned?b.right-x:y-b.top;
  const r=Math.min(w*.13,h*.23),cancelR=Math.max(23,Math.min(w*.042,h*.092));
  const ring=document.createElement('div'),cancel=document.createElement('div');
  ring.className='aimPad';ring.setAttribute('aria-hidden','true');
  cancel.className='aimCancel';cancel.setAttribute('aria-hidden','true');cancel.textContent='取消';
  ring.innerHTML='<i></i>';
  Object.assign(ring.style,{left:cx+'px',top:cy+'px',width:2*r+'px',height:2*r+'px'});
  Object.assign(cancel.style,{width:2*cancelR+'px',height:2*cancelR+'px'});
  layer.append(ring,cancel);
  this.active={turned,id,k,x,y,w,h,cx,cy,r,cancelR,ring,cancel,vector:null,cancelled:false}
 },
 move(id,x,y){
  const a=this.active;
  if(!a||a.id!==id||!Number.isFinite(x)||!Number.isFinite(y))return;
  const dx=a.turned?y-a.y:x-a.x,dy=a.turned?a.x-x:y-a.y;
  const d=Math.hypot(dx,dy),dead=Math.min(10,Math.max(5,a.r*.09));
  a.cancelled=Math.hypot(a.cx+dx-a.w*.62,a.cy+dy-a.h*.24)<=a.cancelR;
  a.cancel.classList.toggle('hotspot',a.cancelled);
  a.ring.classList.toggle('cancelled',a.cancelled);
  if(d<=dead){
   a.vector=null;a.ring.firstChild.style.transform='';return
  }
  // A button close to the bottom or right edge still needs full reach.
  // Shorten travel only along rays which would otherwise exit the screen.
  const ux=dx/d,uy=dy/d;
  const edge=(v,c,max)=>v>0?(max-c-9)/v:v<0?(9-c)/v:Infinity;
  const reach=Math.max(dead+8,Math.min(a.r,edge(ux,a.cx,a.w),edge(uy,a.cy,a.h)));
  const force=Math.min(1,(d-dead)/(reach-dead));
  a.vector={x:ux*force,y:uy*force};
  const shift=Math.min(d,reach);
  a.ring.firstChild.style.transform='translate('+(ux*shift)+'px,'+(uy*shift)+'px)'
 },
 clear(){
  if(!this.active)return;
  this.active.ring.remove();this.active.cancel.remove();this.active=null
 }
};

// Local contact art for all modes. An authoritative hit can span many packets.
;(function(){
 'use strict';
 const clip=x=>Math.max(0,Math.min(1,x));
 const palettes=[
  ['#096cfe','#29eeff','#ecffff'],['#d92b10','#ff9218','#fff8b5'],
  ['#6524da','#dc70ff','#fff1ff'],['#c74213','#ffc338','#fffad3'],
  ['#008652','#46ff92','#e2ffb9'],['#be165c','#ff5987','#fff3b4']
 ];
 const guard=['#3478b8','#97eaff','#fbffff'],enemy=['#b11e36','#ff653f','#fff2bc'];
 const hits=new Map();
 let last,elapsed=0;
 function reset(){hits.clear();last=undefined;elapsed=0}
 function present(s,me,ctx,paused,now){
  // Use a local clock even on the final frame, where game time is frozen.
  if(last!==undefined&&!paused)elapsed+=Math.max(0,now-last)*.001;
  last=now;
  if(!s.fx.some(v=>v.type==='hit'))return s;
  const fx=[];
  let loudest=null;
  for(const v of s.fx){
   if(v.type!=='hit'){fx.push(v);continue}
   // A host on the preceding release may not supply serials.
   const id=v.id??(v.owner+'-'+v.target+'-'+Math.round((s.t+v.life-v.max)*60));
   const style=v.style||(v.n>=28?'heavy':'tap'),first=!hits.has(id);
   if(first){
    // Compensate for stale packets without losing the first few frames on normal links.
    hits.set(id,elapsed-Math.max(0,v.max-v.life-.15));
   }
   const age=elapsed-hits.get(id);
   if(age>=v.max)continue;
   fx.push({...v,age,style,life:v.max-age});
   if(first&&!paused&&age<.14&&ctx&&(!loudest||loudest.n<v.n)&&
      (v.target===me||Fight.inView(s,me,v)))loudest={...v,style};
  }
  if(loudest)sound(ctx,loudest.style,s.p[loudest.owner].hero,loudest.n);
  return {...s,fx}
 }

 // One filtered transient and one falling tone. Share a short noise buffer across hits.
 const mixer=new WeakMap();
 function sound(c,style,hero,dmg){
  if(!c||c.state!=='running')return;
  try{
   const t=c.currentTime;
   let bus=mixer.get(c);
   if(!bus){
    const buf=c.createBuffer(1,Math.ceil(c.sampleRate*.12),c.sampleRate);
    const data=buf.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    bus={buf,next:-1};mixer.set(c,bus)
   }
   if(t<bus.next)return;
   bus.next=t+.045;
   const shield=style==='armor',tap=style==='tap',slam=style==='slam',grab=style==='pull';
   const duration=shield?.115:tap?.079:slam?.2:.145;
   const power=(tap?.095:shield?.075:.15)*(.84+.22*clip(dmg/60));
   function envelope(input,peak,len){
    const gain=c.createGain(),g=gain.gain;
    g.setValueAtTime(.0001,t);g.linearRampToValueAtTime(peak,t+.003);
    g.exponentialRampToValueAtTime(.0001,t+len);
    input.connect(gain);gain.connect(c.destination)
   }
   const noise=c.createBufferSource(),filter=c.createBiquadFilter();
   noise.buffer=bus.buf;
   filter.type=shield?'bandpass':'lowpass';
   filter.frequency.setValueAtTime(shield?4100:hero===3?7800:hero===4?2300:5400,t);
   filter.frequency.exponentialRampToValueAtTime(shield?2300:430,t+.057);
   noise.connect(filter);envelope(filter,power*1.8,tap?.042:.1);noise.start(t);
   const o=c.createOscillator();
   o.type=shield||grab?'sine':'triangle';
   o.frequency.setValueAtTime(shield?1250:grab?420:tap?305:slam?162:232,t);
   o.frequency.exponentialRampToValueAtTime(shield?855:grab?95:tap?78:slam?39:53,t+duration*.72);
   envelope(o,power,duration);o.start(t);o.stop(t+duration+.005)
  }catch{/* A suspended or closing audio context must never interrupt play. */}
 }

 function draw(c,v,calm){
  const a=v.age,kind=v.style,block=kind==='armor',tap=kind==='tap',slam=kind==='slam';
  const pull=kind==='pull',lift=kind==='launch',life=calm?.155:tap?.209:.315;
  if(!(a>=0&&a<life))return;
  const f=a/life,ease=1-(1-f)**3,hero=v.hero;
  const [deep,glow,pale]=block?guard:palettes[hero]||enemy;
  const scale=(tap?.67:block?.82:slam?1.16:1)*(.94+.16*clip(v.dmg/65));
  const alpha=c.globalAlpha;
  function wedge(x,y,len,width,angle,fill){
   const u=Math.cos(angle),w=Math.sin(angle);
   c.beginPath();c.moveTo(x-u*len*.19,y-w*len*.19);
   c.lineTo(x-w*width,y+u*width);c.lineTo(x+u*len,y+w*len);
   c.lineTo(x+w*width*.52,y-u*width*.52);c.closePath();c.fillStyle=fill;c.fill()
  }
  function arc(x,y,rx,ry,from,to,line,col){
   c.beginPath();c.ellipse(x,y,rx,ry,0,from,to);c.lineWidth=line;c.strokeStyle=col;c.stroke()
  }
  c.save();c.translate(v.x,v.y);c.scale((v.face||1)*(v.stretch||1)*scale,scale);
  c.lineJoin='round';c.lineCap='round';
  if(calm){
   c.globalAlpha=alpha*(1-f);
   if(block)arc(26,0,33,44,2.1,4.18,6,glow);
   else{
    wedge(0,0,48,12,lift?-1.1:slam?1.1:-.2,deep);
    wedge(0,0,40,7,lift?-1.1:slam?1.1:-.2,pale)
   }
   c.restore();return
  }
  // Curved shield, collapsing hooks, or a low spreading shock front.
  c.globalAlpha=alpha*clip((1-f)*1.7);
  if(block){
   const r=26+ease*17;
   arc(31,0,r,48+ease*34,1.94,4.35,8*(1-f)+1,deep);
   arc(30,0,r,48+ease*34,2.12,4.17,5*(1-f)+1,pale);
   arc(28,0,r+11,62+ease*30,2.59,3.82,3,glow)
  }else if(pull){
   const d=56-47*ease;
   for(const sign of [-1,1]){
    c.save();c.scale(1,sign);
    c.beginPath();c.moveTo(-59,-d-24);c.quadraticCurveTo(96,-d-32,24,-d+8);
    c.quadraticCurveTo(55,-d-21,-59,-d-24);
    c.fillStyle=glow;c.fill();wedge(31,-d+2,29,6,2.76,pale);c.restore()
   }
  }else if(slam){
   const r=37+108*ease,base=v.floor??59;
   arc(0,base,r,r*.19,.14,3,7*(1-f)+.2,glow);
   arc(0,base,r*.86,r*.14,.37,2.82,4*(1-f)+.1,pale);
   for(let i=-3;i<=3;i++)if(i)wedge(i*r*.25,base+4,26+34*(1-f),7*(1-f),-1.57+i*.38,glow)
  }
  c.rotate(lift?-1.01:pull?Math.PI:slam?1.42:block?Math.PI:-.15);
  // The core snaps shut quickly, leaving a directional spray at the actual collision.
  const burst=clip(1-f*2.25);
  if(burst>0){
   c.save();c.scale(.55+.55*burst,.62+.42*burst);
   c.globalAlpha=alpha*clip(burst*2);
   for(const [angle,len,width] of [[.03,96,19],[-.62,64,13],[.95,53,12],[2.8,60,9],[-2.05,52,10],[1.94,41,8]]){
    wedge(0,0,len,width,angle,deep);
    wedge(0,0,len*.89,width*.76,angle,glow)
   }
   for(const [angle,len] of [[0,83],[-.64,42],[1,42],[-2,43],[2.87,58],[2,30]])wedge(0,0,len,10,angle,'#ffffff');
   c.restore()
  }
  const seed=v.x*.048+hero, count=tap?7:11;
  c.globalAlpha=alpha*clip(1.85*(1-f));
  if(hero===3&&!block)wedge(15,0,137*(1-f),3.6*(1-f),0,pale);
  if(hero===4&&!block)arc(0,0,16+ease*50,24+ease*61,1.4+2*f,6+2*f,4*(1-f)+.3,glow);
  for(let i=0;i<count;i++){
   const angle=(i%3===2?Math.PI:0)+Math.sin(seed+2.4*i)*1.42;
   const len=34+ease*(56+33*Math.sin(i*17+seed));
   const x=len*Math.cos(angle),y=len*Math.sin(angle)+f*f*17;
   const w=1.4+3*(1-f),col=i%2?glow:pale;
   if(!block&&hero===5&&i%3===0){
    c.save();c.translate(x,y);c.rotate(angle+f*3);
    c.fillStyle=deep;c.fillRect(-7,-10,14,20);c.fillStyle=pale;c.fillRect(-5,-8,10,16);
    c.fillStyle=glow;c.rotate(.78);c.fillRect(-3,-3,6,6);c.restore()
   }else if(!block&&hero===1&&i%3===1){
    c.beginPath();c.arc(x,y,w,0,Math.PI*2);c.fillStyle=col;c.fill()
   }else{
    wedge(x,y,(hero===3?48:31)*(1-f)+3,w,angle,col);
    if(!block&&(hero===2||hero===0)&&i%3===1)wedge(x,y,24*(1-f),w*.67,angle+2.49,pale)
   }
  }
  c.restore()
 }
 window.Impact31={reset,present,draw,sound}
})();

// A training partner sends the same stick and button inputs as a second player.
(function(root){
 'use strict';
 // Actions use the normal pad indices. Separate big moves with a chance to
 // counter, and show each character's signature attack in the opening seconds.
 const strings=[
  [2,0,1,0,6,0,3,0], [2,0,1,0,3,0], [1,0,2,0,3,0],
  [0,1,0,2,0,3,0],   [0,2,0,1,0,3], [1,0,2,0,6,0,3,0]
 ];
 function create(seek=-1,turn=0,next=48){
  const F=root.Fight;
  let stuck=0,follow=false,x=0,y=0,think=0;
  function input(k){
   const hit=Array(8).fill(false);
   if(k!==undefined)hit[k]=true;
   return {x,y,hit}
  }
  return function play(s){
   const [q,p]=s.p;
   if(s.count||s.win!==-1||!p.hp||!q.hp){x=y=0;return input()}
   if(F.locked(p)){
    // Leave time for a short string before attempting a legal escape.
    x=y=think=0;follow=false;next=30;
    if(++stuck>=54){
     if(F.canCleanse(p))return input(4);
     if(F.canSub(p))return input(5)
    }
    return input()
   }
   stuck=0;
   if(next>0)next--;
   if(p.swing||p.jumping){x=y=0;return input()}
   // Reconsider every 1/6 s rather than following every frame of a dodge.
   if(think>0){think--;return input()}
   think=9;x=y=0;
   if(!F.inView(s,1,q)){
    // Sweep towards the last known side. Never follow a hidden opponent's lane.
    if(p.x<F.arena.left+25)seek=1;
    if(p.x>F.arena.right-25)seek=-1;
    x=seek;y=Math.abs(p.z)>18?-Math.sign(p.z):0;
    follow=false;next=Math.max(next,16);
    return input()
   }
   const dx=q.x-p.x,dz=q.z-p.z,d=Math.abs(dx),lane=Math.abs(dz);
   seek=Math.sign(dx)||p.face;
   const id=p.hero,ranged=id===3||id===4||id===5;
   if(follow&&(!p.chain||p.combo!==1))follow=false;
   const pattern=strings[id],planned=follow?0:pattern[turn%pattern.length];
   const k=p.cd[planned]?0:planned;
   let reach=ranged?360:157;
   if(k===1)reach=id===2?295:460;
   if(k===2)reach=[490,460,360,165,415,460][id];
   if(k===3||k===6)reach=450;
   if(!next&&k===2&&id===3){
    const space=seek>0?p.x-F.arena.left:F.arena.right-p.x;
    if(space<145||d>180){turn++;return input()}
   }
   const inRange=d<=reach&&lane<=21;
   // Directional attacks are cast only after turning to face the player.
   const turnFirst=p.face!==seek;
   if(inRange&&!turnFirst&&!p.cd[k]&&!q.inv&&q.air<96&&(!next||follow)){
    if(!follow){
     turn++;
     next=k===3?174:k===0?96:120;
     // The trainee can practise removing a cap before the next attack.
     if(id===4&&k===1)next=230;
     if(id===3)next+=32;
     if(id===5&&k===6)next=30;
     follow=k===0
    }else follow=false;
    const keys=input(k);
    if(F.canAim(p,k)&&F.aimPoint(p,k).kind==='area'){
     keys.aim={k,x:dx/850,y:dz/180};
    }
    return keys
   }
   // Close the gap even with all special moves on cooldown. Sidestep briefly
   // after every other exchange, then give the trainee time to line up a hit.
   if(d>reach-22||turnFirst)x=seek;
   if(lane>16)y=Math.sign(dz);
   if(!follow&&next>68&&turn%2===0&&lane<42)y=(turn%4===0?1:-1)*.48;
   return input()
  }
 }
 root.TrainerBot={create};
})(typeof window==='object'?window:globalThis);

(function(){
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), clock=()=>performance.now();
const H=Fight.heroes,S=Fight.seals,icons=[['punch','steal','rush','bolt','coat'],['punch','soup','hook','pot'],['punch','pulldown','drive','dumbbell'],['shot','snipe','backstep','triple'],['orb','cap','dashPalm','formula'],['card','houyi','nezha','wukong','bind']],scrolls=['armor','scatter','wind'];
const validHero=id=>Number.isInteger(id)&&id>=0&&id<H.length;
const training=new URLSearchParams(location.search).get('mode')==='training';

// Slot 6 stays reserved for an extra ability, including on heroes without one.
const keyList=['KeyJ','KeyK','KeyL','KeyU','KeyI','KeyO','KeyP','Space'],JUMP=7;
const version=27; // Packet format stays compatible with older rooms.
const release=31;
function inputAim(k,v){
 if(!v||!Number.isFinite(v.x)||!Number.isFinite(v.y))return null;
 const len=Math.max(1,Math.hypot(v.x,v.y));
 return {k,x:v.x/len,y:v.y/len,face:v.face===1||v.face===-1?v.face:0,tap:v.tap===true}
}
function buttons(attack=false){const hit=Array(keyList.length).fill(false);hit[0]=attack;return hit}
const imgs={},zero=()=>({x:0,y:0,hit:buttons()});
let room=null,mode='lobby',game=null,hero=0,seal=0,slot=0,me=0,ready=false,round=0;
let lastView=0,lastPacket=0,frameNo=0,muted=false,started=0,loading=true;
let pulses=Array(keyList.length).fill(0),lastInput=0;
let pendingAims={},cancelledAt=null,urgentUntil=0;
let picked=false,paused=false,didEnd=false,sentAt=0,timerMsg=0,rtt=0,snd=null;
let alive=0,stepLeft=0;
const arena=$('#arena'),canvas=$('#field'),ctx=canvas.getContext('2d',{alpha:false});
const objKey=(h,k)=>k<4?icons[h][k]:k===4?scrolls[seal]:k===5?'sub':k===JUMP?'jump':icons[h][4];
const loadoutMoves=h=>H[h].extra?[...H[h].skills,H[h].extra]:H[h].skills;
let snapNoise;
const lastSnap=Array(6).fill(-10);
function shotSound(burst){
 if(muted||!snd||snd.state!=='running')return;
 const c=snd,t=c.currentTime;
 if(!snapNoise){
  snapNoise=c.createBuffer(1,Math.round(c.sampleRate*.19),c.sampleRate);
  const a=snapNoise.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=(2*Math.random()-1)*Math.exp(-i*6/a.length)
 }
 const src=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();
 src.buffer=snapNoise;src.playbackRate.value=burst?1.16:1;
 f.type='lowpass';f.frequency.setValueAtTime(6000,t);f.frequency.exponentialRampToValueAtTime(290,t+.115);
 g.gain.value=burst?.23:.31;src.connect(f);f.connect(g);g.connect(c.destination);src.start();
 const tone=c.createOscillator(),body=c.createGain();tone.frequency.setValueAtTime(205,t);
 tone.frequency.exponentialRampToValueAtTime(42,t+.125);body.gain.setValueAtTime(burst?.15:.22,t);
 body.gain.exponentialRampToValueAtTime(.0001,t+.21);tone.connect(body);body.connect(c.destination);tone.start();tone.stop(t+.22)
}
function sound(t){
 if(muted||!snd||snd.state!=='running')return;
 try{
 const [a,b,d,v]=({cast:[470,103,.145,.12],charge:[271,920,.17,.09],sub:[1340,210,.12,.09],ok:[390,880,.09,.08],ko:[495,83,.38,.15]})[t];
 const c=snd,r=c.currentTime,o=c.createOscillator(),g=c.createGain();
 o.type='sine';o.frequency.setValueAtTime(a,r);o.frequency.exponentialRampToValueAtTime(b,r+d);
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
 modal('<h3>连接设置</h3><p>默认与好友直连，房主和好友会互相共享网络地址。只把邀请发给熟人。对战时计时器下方会显示线路和延迟，多人房中房主看到最高值。</p><label id="line"><input id="relay" type="checkbox" '+(backup?'checked':'')+'>下次建房使用备用线路</label><p>连不上或持续高延迟时，房主可以试用备用线路。数据经加密后由公共测试服务中转，延迟可能更高。</p>'+action('close','完成',true));
 $('#relay').onchange=()=>{backup=$('#relay').checked;$('#create').textContent=backup?'创建备用房间':'创建房间'}
};
function openPicker(){
 if(ready)return toast('取消准备后可以更换角色和秘卷');
 if(room&&!game){slot=0;skills();CombatArt.load(hero);$('#picker').hidden=false}
}

$('#confirmPick').onclick=()=>{$('#picker').hidden=true};
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||e.repeat)return;
 if(AimPad.active){cancelAim();return}
 if(training){
  if(!$('#overlay').hidden)closeModal();
  else if(game)practiceSettings();
  else $('#trainingHeader a').click()
 }else if(mode==='lobby'){$('#picker').hidden=true;closeModal()}
});
$('#help').onclick=()=>modal('<h3>天台对决</h3>'+
 '<p>选择双人、四人或六人房。多人房分蓝红两队，点空位可换队。满员且全员准备后开战。每局 60 秒，击倒对方全队即获胜。时间到比剩余总血量，相同则平局。</p>'+
 '<p><b>普攻</b> 面朝左右沿直线出招，先上下走位对准对手。连续点按或按住可打出五段。选人时点普攻可查看连招和克制关系。</p>'+
 '<p><b>瞄准</b> 点按会瞄准前方同一路线上最近的可见对手，出手后方向或落点固定。突进沿朝向移动，只能小幅上下调整。</p>'+
 '<p><b>盲放</b> 没有合适目标时默认向前打。拖动技能键可自己选方向或落点，松手施放，移到「取消」松手收招。打空也会进入冷却。</p>'+
 '<p><b>位移</b> 左右推摇杆转身，松开后保持朝向。突进和疾风沿面朝方向移动，后撤步往身后退。</p>'+
 '<p><b>连击保护</b> 第五段后还能追击浮空的对手。一段连击中累计掉血达到最大生命的 '+(Fight.protectionFraction===1/3?'三分之一':Math.round(Fight.protectionFraction*100)+'%')+' 时，触发 1.05 秒保护，减伤 50%，免疫普通硬直和击飞。脱离受控且 '+Fight.comboWindow+' 秒没再受伤，累计值清零。</p>'+
 '<p><b>替身</b> 硬直、被击飞时无法行动，可点右侧亮起的替身键脱身，短暂无敌。冷却 15 秒。</p>'+
 '<p><b>跳跃</b> 配合方向越过对手和低空攻击。主动跳跃时仍可移动，落地后才能出招、用秘卷或替身。每次按下只跳一次。</p>'+
 '<p><b>英雄克制</b> 对克制的英雄普攻伤害增加 '+Fight.counterBonus+'%，按实际命中目标结算。技能、秘卷不享受克制加成。训练场使用相同规则。</p>'+
 '<p><b>白帽遮眼</b> 戴上后遮挡视野并僵直 3 秒，不能移动、普攻或放技能。替身可以解帽。若未同时受到普通硬直或击飞，也可以用「散」打掉白帽。</p>'+
 '<p><b>轴系偏差 · 定身封印</b> 命中后使对手僵直 2 秒，无法移动、跳跃、普攻或放技能。替身可解，霸体、无敌和受击保护可挡。冷却 15 秒。</p>'+
 '<p><b>朱品 · 延时纸机</b> 每次连射首次命中使对手的角色技能冷却延长 2 秒。双方的普攻、秘卷和替身不受影响。</p>'+
 '<p><b>朱品 · 羽绒膨胀</b> 4 秒内获得霸体，减伤 60%，移速减半。冷却 16 秒。与霸体秘卷同时生效时只取较高减伤。</p>'+
 '<p>手机横握游玩。电脑用 WASD 或方向键走位，空格跳跃，J 普攻，K / L / U 出招，I 秘卷，O 替身，P 发动额外技能。可用鼠标拖动屏幕技能键瞄准，Esc 取消。</p>'+
 '<p>多人对战中，离开房间或断开超过 18 秒会被淘汰。房主退出会关闭房间。</p>'+action('ok','知道了',true));
function skills(){
 const a=loadoutMoves(hero)[slot];
 $('#skillText').textContent=slot?(a.short?a.name+'　':'')+a.desc+' · '+a.cd+' 秒冷却':'五段普攻　'+Fight.basics[hero].map(m=>m.name).join(' › ');
 if(!slot){
  const trait=Fight.traits[hero],info=document.createElement('strong');
  const threat=Fight.traits.findIndex(t=>t.beats===hero);
  info.textContent=Fight.traitText(hero)+'　克制'+H[trait.beats].name+'（普攻 +'+Fight.counterBonus+'%）　提防'+H[threat].name;
  $('#skillText').appendChild(info)
 }
 $$('[data-skill]').forEach((e,i)=>e.classList.toggle('chosen',slot===i))
}
function roster(){
 $$('[data-hero]').forEach((e,i)=>{e.classList.toggle('selected',hero===i);e.setAttribute('aria-pressed',String(hero===i))});
 $('#abilities').innerHTML=loadoutMoves(hero).map((a,k)=>'<button data-skill="'+k+'" aria-label="'+a.name+'"><i>'+duelIcon(icons[hero][k])+'</i>'+(a.short||a.name)+'</button>').join('');
 $('#seals').innerHTML=S.map((a,k)=>'<button data-seal="'+k+'" class="'+(k===seal?'chosen':'')+'"><i>'+duelIcon(scrolls[k])+'</i>'+a.name+'</button>').join('');
 $('#sealText').textContent=S[seal].desc+' · '+S[seal].cd+' 秒冷却';
 $('#roleText').textContent=['羽绒膨胀，减伤 60%','拉近对手，封锁走位','下拉抓取，哑铃砸地','狙击点射，后撤拉扯','绿焰法球，白帽遮眼并僵直','远程飞牌，定身 2 秒'][hero];skills()
}
$('.roster').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.closest('#trainingHeader'))return;
 if(b.dataset.skill!==undefined){slot=+b.dataset.skill;skills();return}
 if(ready)return toast('取消准备后可以更换角色和秘卷');
 if(b.dataset.hero!==undefined){hero=+b.dataset.hero;slot=0;picked=true;CombatArt.load(hero)}
 if(b.dataset.seal!==undefined)seal=+b.dataset.seal;
 roster();updateRoom();sync();sound('ok')
};
const readCode=v=>v.trim().toUpperCase().replace(/[\s-]/g,'');
const valid=c=>/^[DR][23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{7}$/.test(c);
function invite(){return location.origin+location.pathname+'?v='+release+'#'+room.code}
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
// One host owns the room, seat assignments and the authoritative simulation.
// Seats alternate blue/red. A guest only transmits its own loadout and input.
let size=2,preferred=2,members=[],peers=[],hostId='',rosterSeq=0;
let moveSeq=0,inputs=[],lastResult=null,holdReason='',pendingSeat=-1;
const modeTitle=()=>size/2+'V'+size/2;
const localMember=()=>({hero,seal,ready,hidden:document.hidden,round,mode});
const seatLabel=i=>(i+1)+'P';
function chooseSize(n){
 if(room||![2,4,6].includes(n))return;
 preferred=size=n;
 $$('[data-size]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.size===size)));
 paintLobby()
}
$('#sizes').onclick=e=>{const b=e.target.closest('[data-size]');if(b){chooseSize(+b.dataset.size);sound('ok')}};
$('#members').onclick=e=>{
 if(e.target.closest('#loadout'))return openPicker();
 const seat=e.target.closest('[data-seat]');
 if(!seat||!room||!me||!hostId||ready)return;
 pendingSeat=+seat.dataset.seat;sync()
};
$('#ready').onclick=()=>{
 if(!room||!room.online||loading||me&&!hostId)return;
 ready=!ready;sync();updateRoom();tryStart();sound('ok')
};
let label='';
function setStatus(a){
 if(a==='online'){label='';sync()}
 else label=({missing:'没找到房间，请核对房间码',occupied:'房间码已占用，请重新创建',unsupported:'浏览器不支持此线路，请换用系统浏览器',lost:'连接中断，正在重试…'})[a]||'连接中…';
 updateRoom()
}
function playerCard(p,i){
 const mine=i===me;
 if(!p){
  if(size===2)return '';
  const swap=me&&hostId&&!ready;
  const tag=swap?'button':'div';
  return '<'+tag+' class="member vacant" '+(swap?'data-seat="'+i+'"':'')+'><span>'+seatLabel(i)+'　'+(swap?'换到这里':'等待加入')+'</span></'+tag+'>'
 }
 const name='<span><b>'+(mine?'我':seatLabel(i))+'</b> '+H[p.hero].name+' · '+S[p.seal].name+'</span>';
 const sub='<small>'+(p.hidden?'暂离':p.ready?'已准备':mine?'更换角色与秘卷 ›':'未准备')+'</small>';
 const tag=mine?'button':'div';
 const face=size===2?'':'<canvas data-face="'+p.hero+'" width="120" height="120"></canvas>';
 return '<'+tag+(mine?' id="loadout"':'')+' class="member team'+(i%2)+(p.ready?' set':'')+'">'+face+name+sub+'</'+tag+'>'
}
function updateRoom(){
 if(!room||game)return;
 if(!me||hostId)members[me]=localMember();
 for(const p of members)if(p)window.MatchArt?.use(p.hero);
 const joined=members.filter(Boolean).length,full=joined===size;
 const waiting=!!me&&!hostId;
 txt($('#roomId'),room.code);
 $('#inviteBar').hidden=!!me||full;
 txt($('#status'),label||(!room.online?'正在连接…':waiting?'正在加入房间…':size>2?modeTitle()+'　'+joined+' / '+size+' 人　'+members.filter(p=>p?.ready).length+' 已准备':full?'好友已入房':'等待好友加入'));
 $('#status').classList.toggle('online',full);
 $('#switchLink').hidden=room.relay||full||clock()-started<8200||(!me&&room.online&&clock()-started<30000);
 $('#ready').disabled=loading||!room.online||waiting;
 txt($('#ready'),loading?'载入角色…':ready?'取消准备':'准备');
 $('#room').classList.toggle('teams',size>2);
 const html=size===2?members.map(playerCard).join(''):[0,1].map(t=>
  '<div class="squad squad'+t+'"><h3>'+(t?'红队':'蓝队')+'</h3>'+members.map((m,i)=>i%2===t?playerCard(m,i):'').join('')+'</div>').join('');
 if(lastMembers!==html){$('#members').innerHTML=html;lastMembers=html;paintLobby()}
}
function connect(c,host){
 if(training||room)return;
 mode='lobby';me=host?0:1;started=lastPacket=clock();
 size=host?preferred:2;
 if(!picked){hero=me;seal=me;slot=hero===0?4:1;roster()}
 members=Array(size).fill(null);peers=Array(size).fill(null);
 hostId='';round=0;ready=false;label='';didEnd=false;rtt=0;
 pendingSeat=-1;moveSeq=rosterSeq=0;lastResult=null;holdReason='';
 $('#err').textContent='';$('#entry').hidden=true;$('#room').hidden=false;$('.back').hidden=true;$('#leave').hidden=false;
 $('#code').blur();lastMembers='';
 const ref=room=duelLink(c,host,a=>{if(room===ref)setStatus(a)},(m,id)=>{if(room===ref)accept(m,id)});
 updateRoom()
}
function hideGame(){
 closeModal();releaseAll();arena.hidden=true;$('#lobby').hidden=false;document.body.classList.remove('playing');
 mode='lobby';game=null;ready=false;paused=false;didEnd=false;holdReason='';
 updateRoom();paintLobby()
}
function leave(msg){
 if(room){
  const old=room,id=hostId;
  old.send({k:'bye'},id);room=null;
  if(old.relay)for(const delay of [280,920,1800])setTimeout(()=>old.send({k:'bye'},id),delay);
  setTimeout(()=>old.close(),old.relay?2400:230)
 }
 members=[];peers=[];lastResult=null;hostId='';me=0;size=preferred;
 hideGame();label='';$('#room').hidden=true;$('#entry').hidden=false;$('#err').textContent=msg||'';
 $('#picker').hidden=true;$('.back').hidden=false;$('#leave').hidden=true;$('#code').value='';
 if(location.hash)history.replaceState(null,'',location.pathname+location.search)
}
function sync(){
 if(!room||!room.online)return;
 alive=clock();
 if(me){
  if(hostId)members[me]=localMember();
  room.send({k:'join15',version,...localMember(),defaultPick:!picked,seat:pendingSeat,n:++moveSeq,time:Date.now()},hostId);
  pendingSeat=-1
 }else{
  members[0]=localMember();
  const ids=peers.map(p=>p?.id||'');
  if(ids.some(Boolean))room.send({k:'list15',version,members,ids,n:++rosterSeq,hold:holdReason,time:Date.now()},'',ids)
 }
}
function dropSeat(i){
 if(!peers[i])return;
 peers[i]=members[i]=null;
 if(game&&!didEnd){
  if(size===2){hideGame()}
  else{
   Fight.forfeit(game,i);inputs[i]=zero();
   sendFrame();if(game.win!==-1)finish(game.win)
  }
 }
 sync();updateRoom();toast(seatLabel(i)+' 已离开')
}
function memberValid(p){return p&&validHero(p.hero)&&[0,1,2].includes(p.seal)}
function onJoin(m,id,i){
 if(m.version!==version)return room.send({k:'version21'},id);
 if(!memberValid(m)||!Number.isInteger(m.n)||!Number.isInteger(m.round))return;
 const first=i<1;
 if(first){
  if(game&&!didEnd){room.send({k:'busy'},id);return}
  i=members.findIndex((v,k)=>k>0&&!v);
  if(i<0){room.send({k:'full'},id);return}
  peers[i]={id,seq:0,rtt:0,last:clock()};sound('ok')
 }
 const link=peers[i];
 if(m.n<=link.seq)return;
 link.seq=m.n;link.last=clock();
 if(game&&!didEnd&&m.round<round){sendFrame();return}
 if(lastResult&&m.mode==='match'&&m.round===round&&(!game||didEnd))room.send(lastResult,id);
 const prev=members[i];
 if(!first&&!game&&size>2&&m.seat>0&&Number.isInteger(m.seat)&&m.seat<size&&!members[m.seat]&&!m.ready&&!prev.ready){
  peers[i]=members[i]=null;i=m.seat;peers[i]=link
 }
 const proposed={hero:m.defaultPick?(first?i:prev.hero):m.hero,seal:m.seal,ready:!!m.ready&&m.round===round&&m.mode==='lobby',hidden:!!m.hidden,round:m.round,mode:m.mode};
 if(!first&&game&&!didEnd){
  proposed.hero=game.p[i].hero;proposed.seal=game.p[i].seal;proposed.ready=false
 }
 if(proposed.hidden&&!prev?.hidden)link.away=clock();
 if(!proposed.hidden)link.away=0;
 members[i]=proposed;
 if(first||m.seat>0||!prev||Object.keys(proposed).some(k=>prev[k]!==proposed[k])){
  if(members.every(Boolean)&&$('#square'))closeModal();
  sync();updateRoom();tryStart()
 }
}
function receiveList(m,id){
 if(m.version!==version)return leave('房主的版本不同，请双方刷新游戏后重新建房');
 if(!Array.isArray(m.ids)||!Array.isArray(m.members)||m.members.length!==m.ids.length||![2,4,6].includes(m.ids.length)||!Number.isInteger(m.n)||m.n<=rosterSeq)return;
 const i=m.ids.indexOf(room.id);
 if(i<1||!m.members[i]||!m.members[0]||!m.members.every(v=>v===null||memberValid(v)))return;
 if(game&&(i!==me||size!==m.members.length))return;
 const first=!hostId;
 hostId=id;rosterSeq=m.n;size=m.members.length;me=i;members=m.members;
 if(first){
  round=members[0].round;
  if(!picked){hero=members[me].hero;slot=hero===0?4:1;roster()}
  closeModal();sound('ok')
 }
 if(size===2&&game&&!didEnd&&members[0].mode==='lobby'&&members[0].round===round)hideGame();
 holdReason=typeof m.hold==='string'?m.hold:'';
 lastPacket=clock();label='';members[me]=localMember();
 room.send({k:'pong',time:m.time},id);
 if(first)sync();
 updateRoom()
}
function accept(m,id){
 if(!room)return;
 if(!me){
  const i=peers.findIndex(p=>p?.id===id);
  if(m.k==='seat')return room.send({k:'full'},id);
  if(m.k==='join15')return onJoin(m,id,i);
  if(i<1)return;
  if(m.k==='bye')return dropSeat(i);
  const link=peers[i];
  if(m.k==='pong'){
   const ms=Date.now()-m.time;
   if(ms>=0&&ms<=5000)link.rtt=Math.round(link.rtt?.7*link.rtt+.3*ms:ms);
   rtt=Math.max(...peers.map(p=>p?.rtt||0));return
  }
  if(m.k!=='input'||!game||didEnd||m.round!==round||!Number.isInteger(m.n)||m.n<=link.lastInput||!Array.isArray(m.btn)||m.btn.length!==keyList.length)return;
  link.lastInput=m.n;link.lastInputAt=link.last=clock();
  const input=inputs[i];
  input.x=Number.isFinite(m.x)?Math.min(1,Math.max(-1,m.x)):0;
  input.y=Number.isFinite(m.y)?Math.min(1,Math.max(-1,m.y)):0;
  input.hit[0]=!paused&&!!m.a;
  // A reset can overtake a press, or be the first packet after a pause.
  // Consume discarded counters without turning them into new casts.
  if(Array.isArray(m.clear))for(let k=0;k<keyList.length;k++){
   const limit=m.clear[k];
   if(Number.isSafeInteger(limit)&&limit<=m.btn[k]&&limit>=link.seen[k]){
    link.seen[k]=limit;link.taps[k]=false
   }
  }
  for(let k=0;k<keyList.length;k++)if(Number.isSafeInteger(m.btn[k])&&m.btn[k]>link.seen[k]){
   link.seen[k]=m.btn[k];
   if(paused)continue;
   link.taps[k]=true;
   const aim=inputAim(k,m.aims?.[k]);
   if(aim&&Fight.canAim(game.p[i],k)){
    if(!input.aims)input.aims={};
    input.aim=input.aims[k]=aim
   }
   if(k===2)input.dash=m.dash===1||m.dash===-1?m.dash:0;
   if(k===4)input.wind=m.wind===1||m.wind===-1?m.wind:0
  }
  return
 }
 if(hostId&&id!==hostId)return;
 if(m.k==='version21')return leave('房主的版本不同，请双方刷新游戏后重新建房');
 if(m.k==='full'||m.k==='busy')return leave(m.k==='full'?'房间已满，请让好友新建房间':'对战已开始，请等本局结束后加入');
 if(m.k==='list15')return receiveList(m,id);
 if(!hostId)return;
 if(m.k==='bye')return leave('房主已离开，房间已关闭');
 if(m.k!=='frame'||!Number.isInteger(m.round)||m.round<round||!Number.isInteger(m.n))return;
 if(m.round===round&&(!game||m.n<=frameNo))return;
 const g=m.game;
 if(!g||!Array.isArray(g.p)||g.p.length!==size||!Array.isArray(g.fx)||!Array.isArray(g.shots)||!Array.isArray(m.inputs)||m.inputs.length!==size||!m.inputs.every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)))return;
 if(!g.p.every(p=>p&&typeof p==='object'&&!Array.isArray(p)))return;
 g.p=g.p.map(p=>({...defaults,cd:defaults.cd.slice(),...p}));
 if(![0,1,2,-1].includes(g.win)||!g.p.every(p=>memberValid(p)&&Array.isArray(p.cd)&&Number.isFinite(p.hp)&&Number.isFinite(p.x)&&Number.isFinite(p.z)))return;
 if(m.round>round)begin(g,m.round);
 if(!game)return;
 const now=clock();
 const applied=m.ack?.[me]?.[0];
 if(Number.isSafeInteger(applied)&&applied<=lastInput){
  for(const k in pendingAims)if(pendingAims[k].n<=applied)delete pendingAims[k];
  if(cancelledAt&&cancelledAt.n<=applied)cancelledAt=null
 }
 reconcile(g,m,now);
 frameNo=m.n;lastPacket=lastView=now;holdReason=m.hold||'';
 // Retain the fractional tick across snapshots. Resetting it on receipt
 // loses part of a simulation step every time the network delivers a frame.
 game=g;
 inputs=m.inputs.map(a=>({x:a[0],y:a[1],hit:buttons(!!a[2])}));
 if(g.win!==-1)finish(g.win)
}
function tryStart(){
 if(!room||me||game||!ready||document.hidden||!room.online)return;
 if(members.every((p,i)=>!i||p?.ready&&p.round===round&&!p.hidden&&clock()-peers[i].last<2400)){
  begin(Fight.create(members),round+1);sendFrame();sync()
 }
}
function begin(s,r){
 lastSnap.fill(-10);lastResult=null;holdReason='';
 for(const p of s.p){window.MatchArt?.use(p.hero);CombatArt.load(p.hero);StrideArt.load(p.hero);MotionArt.load(p.hero)}
 game=s;round=r;mode='match';ready=false;paused=false;didEnd=false;stepLeft=0;
 members.forEach(p=>{if(p)p.ready=false});
 closeModal();$('#picker').hidden=true;$('#toast').hidden=true;$('#lobby').hidden=true;arena.hidden=false;document.body.classList.add('playing');
 inputs=game.p.map(zero);pulses.fill(0);pendingAims={};cancelledAt=null;
 tap.dash=tap.wind=undefined;frameNo=lastInput=0;releaseAll();
 clearPrediction();jitter=0;
 for(const p of peers)if(p){p.seen=Array(keyList.length).fill(0);p.taps=buttons();p.jumpAck=0;p.applied=p.usedAt=p.lastInputAt=p.lastInput=0}
 hero=s.p[me].hero;seal=s.p[me].seal;
 setupHUD();resize();lastPacket=lastView=clock();sounds=null;Impact31.reset();draw();sound('charge');if(me){sendInput();sync()}
}
// Independent packets survive loss or reordering. The same sparse schema
// covers a duel and a full 3v3 match, including fresh cooldown arrays on read.
const defaults=Fight.create().p[0];
let lastActionBits=0;
function actionBits(s){
 let bits=s.hitSerial||0;
 for(const p of s.p){
  // Chain stages and instant skills can change with no idle frame in between.
  const flags=(p.moving?1:0)|(p.jumping?2:0)|(p.act?4:0)|(p.flash?8:0)|(p.inv?16:0)|
   (p.combo<<5)|(p.bind?256:0)|(p.blind?512:0)|(p.coat?1024:0)|(p.armor?2048:0);
  bits=(Math.imul(bits,4099)^flags)|0
 }
 return bits
}
function wirePlayer(player){
 const out={};
 for(const key in player){
  const value=player[key];
  if(key==='cd'&&value.every(n=>n===0))continue;
  if(value!==defaults[key])out[key]=value
 }
 return out
}
function sendFrame(){
 if(!room||me||!game)return;
 sentAt=clock();lastActionBits=actionBits(game);
 const axes=inputs.map((a,i)=>{if(!i)a=control();return [+a.x.toFixed(2),+a.y.toFixed(2),+a.hit[0]]});
 // Confirm only input the simulation consumed. Include elapsed simulated
 // time with that input so a stationary packet is never replayed twice.
 const ack=peers.map(p=>p?.applied?[p.applied,Math.round((game.t-p.usedAt)*1000)]:null);
 const frame={k:'frame',n:++frameNo,round,game:{...game,p:game.p.map(wirePlayer)},hold:holdReason,inputs:axes,jumpAck:peers.map(p=>p?.jumpAck||0),ack};
 if(game.win!==-1)lastResult=frame;
 room.send(frame,'',peers.map(p=>p?.id||''))
}
function sendInput(){
 if(!room||!me||!game||!hostId||didEnd)return;
 const i=control(),n=++lastInput,x=+i.x.toFixed(2),y=+i.y.toFixed(2);sentAt=clock();
 historyAxes.push({n,x,y,at:sentAt});
 if(historyAxes.length>64)historyAxes.shift();
 // Repeat the vector with its button counter until the host consumes it.
 // A later movement or release packet can arrive first on the fast channel.
 const aims=Object.keys(pendingAims).length?{...pendingAims}:undefined;
 room.send({k:'input',round,n,x,y,btn:pulses.slice(),a:i.hit[0],dash:tap.dash,wind:tap.wind,aims,clear:cancelledAt?.btn},hostId)
}
// The guest's monotonic clock is the only clock used here. The two phones
// may have different times, and a clock adjustment must not move a fighter.
const historyAxes=[];
let corrections=[],jitter=0,startup=null;
function clearPrediction(){historyAxes.length=0;corrections=[];startup=null;urgentUntil=0}
// Start the local wind-up on a detached pose. A pre-ack snapshot should
// neither erase it nor cause a second dash, projectile or hit. The host
// controls the active frames, movement of attacks and all combat outcomes.
function previewPress(k){
 const p=game.p[me];
 if(k>3||p.cd[k]||p.swing||Fight.locked(p)||p.jumping)return;
 const sim={...game,shots:[],fx:[],p:game.p.map(a=>({...a,cd:a.cd.slice()}))};
 const frames=[],hit=buttons();hit[k]=true;
 frames[me]={...control(),hit,dash:tap.dash,aim:tap.aim,aims:tap.aims};
 Fight.step(sim,frames,1/60,true);
 const pose=sim.p[me];
 if(pose.swing&&pose.act)startup={pose,n:lastInput+1,k,at:clock()}
}
function displayWindup(p){
 const {pose,k,at}=startup,ms=clock()-at;
 if(ms>950||p.hp!==pose.hp||Fight.locked(p)||p.jumping||p.act||p.cd[k]){
  startup=null;return p
 }
 const cd=p.cd.slice(),age=Math.min(ms*.001,.075,pose.dur*.2);
 cd[k]=pose.cd[k]-age;
 return {...p,cd,act:pose.act,combo:pose.combo,face:pose.face,cast:pose.cast,
   dur:pose.dur,swing:pose.dur-age,moving:false}
}
function freeMotion(p){
 return p.hp>0&&!p.act&&!p.flash&&!p.inv&&!p.swing&&!Fight.locked(p)
}
function predictMotion(g,m,now){
 const p=g.p[me],prev=game.p[me];
 const free=freeMotion(p)&&freeMotion(prev)&&p.hp===prev.hp;
 // A pre-launch snapshot is not a rejection, even in the first packet
 // after countdown or reconnect, before a movement sample is acknowledged.
 const pendingJump=free&&prev.jumping&&!p.jumping&&m.jumpAck?.[me]<pulses[JUMP];
 if(pendingJump){p.jumping=true;p.air=prev.air;p.vy=prev.vy}
 const ack=m.ack?.[me];
 if(!Array.isArray(ack)||!Number.isInteger(ack[0])||!Number.isFinite(ack[1])||ack[1]<0)return;
 let idx=historyAxes.findIndex(a=>a.n===ack[0]);
 if(idx<0)return;
 const elapsed=Math.max(0,now-historyAxes[idx].at-ack[1]);
 if(elapsed>1500)return;
 jitter=jitter*.85+.15*Math.min(110,Math.abs(elapsed-(rtt||elapsed)));
 rtt=Math.round(rtt ? .8*rtt+.2*elapsed : elapsed);
 if(!free||!p.moving&&!p.jumping&&idx===historyAxes.length-1)return;
 // A hard RTT cutoff made one late packet discard an entire predicted
 // stride. Bound replay work and let it fade only as the ack gets stale.
 const horizon=p.jumping?240:room.relay?400:340;
 const ticks=Math.round(Math.min(elapsed,horizon,(1500-elapsed)*.8)*.06);
 if(!ticks)return;
 // Replay only the stick in an isolated copy with no attacks, projectiles
 // or cooldown effects. Reuse the game's exact gait, collisions and bounds.
 // Do not run combat ahead or re-trigger any button on a delayed packet.
 const sim={...g,fx:[],shots:[],p:g.p.map(q=>({...defaults,cd:defaults.cd.slice(),
  hero:q.hero,x:q.x,z:q.z,face:q.face,hp:q.hp,air:q.air,vy:q.vy,jumping:q.jumping}))};
 const body=sim.p[me],axes=[];
 for(const k of ['speed','coat','stride','walkZ'])body[k]=p[k];
 for(let n=ticks;n>0;n--){
  const at=now-(n-.5)*1000/60;
  while(idx+1<historyAxes.length&&historyAxes[idx+1].at<=at)idx++;
  axes[me]=historyAxes[idx];
  Fight.step(sim,axes)
 }
 for(const k of ['x','z','moving','stride','walkZ','face'])p[k]=body[k];
 if(p.jumping&&!pendingJump){
  p.jumping=body.jumping;p.air=body.air;p.vy=body.vy
 }
}
function reconcile(g,m,now){
 if(g.win!==-1||g.count||game.count||m.hold||paused||now-lastView>500){
  clearPrediction();return
 }
 if(startup&&m.ack?.[me]?.[0]>=startup.n)startup=null;
 predictMotion(g,m,now);
 // The residual from uneven arrival intervals is cosmetic. It never
 // changes the physics state, aiming, health, or the result of a hit.
 corrections=g.p.map((p,i)=>{
  const old=game.p[i],offset=corrections[i];
  if(!p.moving||!old.moving||!freeMotion(p)||!freeMotion(old)||p.hp!==old.hp)return null;
  const x=old.x-p.x+(offset?.x||0),z=old.z-p.z+(offset?.z||0);
  return Math.abs(x)<66&&Math.abs(z)<34?{x,z}:null
 })
}
function settleMotion(){
 const ease=Math.max(.18,.44-jitter*.006);
 const reduce=(v,max)=>v-Math.sign(v)*Math.min(max,Math.abs(v)*ease);
 corrections.forEach((o,i)=>{
  if(!o)return;
  const p=game.p[i];
  if(!p.moving||!freeMotion(p)){corrections[i]=null;return}
  o.x=reduce(o.x,2.75);o.z=reduce(o.z,1.4);
  if(Math.abs(o.x)+Math.abs(o.z)<.25)corrections[i]=null
 })
}
function visualFrame(s){
 if(!me||(!startup&&!corrections.some(Boolean)))return s;
 return {...s,p:s.p.map((p,i)=>{
  if(i===me&&startup)p=displayWindup(p);
  const o=corrections[i];
  return o?{...p,x:p.x+o.x,z:p.z+o.z}:p
 })}
}
function finish(w){
 if(didEnd)return;didEnd=true;ready=false;paused=false;releaseAll();sound('ko');
 const text=w===2?'平分秋色':w===me%2?'胜利！':'惜败';
 const endRound=round,oldRoom=room;
 setTimeout(()=>{
  if(!game||room!==oldRoom||round!==endRound||!didEnd)return;
  const totals=[0,0];game.p.forEach((p,i)=>totals[i%2]+=Math.round(p.hp*10));
  const scores=game.p.map((p,i)=>H[p.hero].name+' '+p.hp);
  const desc=size===2?'剩余血量　'+scores.join('　/　'):'蓝队 '+totals[0]/10+'　 /　红队 '+totals[1]/10;
  modal('<small>'+modeTitle()+'　·　第 '+round+' 局　·　'+(game.time<=0?'时间到':size===2?'击倒':'全队倒下')+'</small><h3>'+text+'</h3><p>'+desc+'</p>'+action('again','再战一局',true)+'<div class="buttons">'+action('pick','更换角色')+action('leave','退出房间')+'</div>',cmd=>{
   if(cmd==='leave')return leave();hideGame();ready=cmd==='again';updateRoom();sync();tryStart();if(cmd==='pick')openPicker()
  })
 },580)
}

function drawSeats(){
 for(const canvas of $$('canvas[data-face]')){
  const h=+canvas.dataset.face,c=canvas.getContext('2d');
  c.clearRect(0,0,120,120);
  if(h<2){
   const img=imgs.sprites;if(!img)continue;
   const u=img.width/1774,v=img.height/887;
   c.drawImage(img,(h?112:96)*u,(h?448:8)*v,196*u,196*v,0,0,120,120)
  }else{
   const source=imgs[['','','gym','goat','doctor','axis'][h]];
   if(source)[null,null,Gym,Goat,Doctor,Axis][h].portrait(c,source,120,120,h===2?-.175:0)
  }
 }
}

const shell=$('#shell'),scene=$('#scene'),bg=scene.getContext('2d');
let turned=false,designW=0,designH=0,lastMembers='',codeFocus=null;
function paintLobby(){
 if(training&&!$('#overlay').hidden)drawSeats();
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
 if(room&&size>2){drawSeats();return}
 const players=room?members:[{hero:0},{hero:1}];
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
  if(model===5){
   if(imgs.axis)Axis.draw(bg,imgs.axis,0,0,0,h0,i?-1:1,0,1);
   bg.restore();continue
  }
  if(model===4){
   if(imgs.doctor)Doctor.draw(bg,imgs.doctor,0,0,0,h0,i?-1:1,0,1);
   bg.restore();continue
  }
  if(model===3){
   if(imgs.goat)Goat.draw(bg,imgs.goat,0,0,0,h0,i?-1:1,0,1);
   bg.restore();continue
  }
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
 ctx.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0);ctx.lineJoin='round';ctx.lineCap='round';releaseAll();
 // Measure touch targets on resize, never during a frame.
 const field=localBox(canvas);
 for(const b of moveEls){
  const r=localBox(b.el);
  b.x=r.left-field.left+r.width/2;b.y=r.top-field.top+r.height/2;b.radius=r.width/2
 }
}
$('#code').onfocus=()=>{codeFocus={turned,h:innerHeight,w:innerWidth}};
$('#code').onblur=()=>{codeFocus=null;requestAnimationFrame(resize)};
window.addEventListener('resize',resize);
window.addEventListener('orientationchange',()=>setTimeout(resize,220));
if(window.visualViewport){
 visualViewport.addEventListener('resize',resize);
 visualViewport.addEventListener('scroll',()=>{if(codeFocus)resize()})
}

const physical=new Set(),fingers=new Map(),tap=zero();
let joy={id:null,x:0,y:0},sounds=null,hintTimer=0,hintKind='',oldTimer=0,stickBtn=$('#stick'),lastMove=0;
function held(k){return physical.has(keyList[k])||Array.from(fingers.values()).includes(k)}
function control(){
 if(game&&Fight.locked(game.p[me]))return zero();
 const axis=(a,b)=>Number(physical.has(a))-Number(physical.has(b));
 return {x:axis('KeyD','KeyA')||axis('ArrowRight','ArrowLeft')||joy.x,y:axis('KeyS','KeyW')||axis('ArrowDown','ArrowUp')||joy.y,hit:buttons(!game?.p[me].jumping&&!tap.hit[JUMP]&&held(0))}
}
function stopStick(){
 stickBtn.classList.remove('engaged');joy={id:null,x:0,y:0};stickBtn.style.left=stickBtn.style.top='';stickBtn.firstElementChild.style.transform=''
}
function cancelAim(){
 const a=AimPad.active;
 if(!a)return;
 fingers.delete(a.id);
 if(!held(a.k))$('#moves button[data-attack="'+a.k+'"]').classList.remove('pressed');
 AimPad.clear()
}
function releaseAll(){
 const reset=physical.size||fingers.size||joy.id!==null||tap.hit.some(Boolean)||Object.keys(pendingAims).length;
 AimPad.clear();physical.clear();fingers.clear();tap.hit.fill(false);stopStick();
 tap.aim=tap.aims=undefined;startup=null;
 $$('#moves button').forEach(e=>e.classList.remove('pressed'));
 if(reset&&me&&game&&room){
  pendingAims={};cancelledAt={n:lastInput+1,btn:pulses.slice()};sendInput()
 }
}
function hint(text,kind=''){
 hintKind=kind;
 const el=$('#hint');el.hidden=false;el.textContent=text;clearTimeout(hintTimer);hintTimer=setTimeout(()=>el.hidden=true,900)
}
function blockedByHit(p,k){
 return Fight.locked(p)&&k!==5&&!(k===4&&Fight.canCleanse(p))
}
function skillAim(p,k,vector){
 const {x,y}=vector||control();
 return inputAim(k,{x,y,face:Fight.facing(p,x/Math.max(1,Math.hypot(x,y))),tap:!vector})
}
function press(k,vector){
 if(!game||didEnd||paused||game.win!==-1||game.count>0||!game.p[me].hp)return;
 if(k===6&&!H[hero].extra)return;
 const p=game.p[me];
 // Discard taps during control locally too, so delayed packets cannot cast on wakeup.
 if(p.jumping||tap.hit[JUMP]||blockedByHit(p,k))return;
 if(k===JUMP){
  if(!Fight.canJump(p))return;
  cancelAim();tap.hit.fill(false);tap.aim=tap.aims=undefined
 }
 if(k===5&&!Fight.canSub(p)){if(!p.cd[k])hint('受击后才能使用替身');return}
 if(k===5)cancelAim();
 if(Fight.canAim(p,k)){
  const aim=skillAim(p,k,vector);
  if(!tap.aims)tap.aims={};
  tap.aim=tap.aims[k]=aim;
  if(me)pendingAims[k]={...aim,n:lastInput+1}
 }
 // Keep the facing sample with the button edge even if a subsequent
 // release packet overtakes it on the way to the host.
 if((k===2&&!Fight.canAim(p,k))||(k===4&&p.seal===2)){
  const {x,y}=control();
  tap[k===2?'dash':'wind']=Fight.facing(p,x/Math.max(1,Math.hypot(x,y)))
 }
 pulses[k]++;tap.hit[k]=true;
 if(me){
  if(k===JUMP||k===5)startup=null;
  previewPress(k);urgentUntil=clock()+100;sendInput()
 }
}
const surface=$('#ui');
function down(id,x,y,element){
 if(!game||didEnd||paused||game.win!==-1||!game.p[me].hp||!$('#overlay').hidden)return;
 if(element.closest('#trainPad,#quit,#sound'))return;
 const el=element.closest('[data-attack]');
 if(blockedByHit(game.p[me],Number(el?.dataset.attack)))return true;
 if(el){
  const k=Number(el.dataset.attack),p=game.p[me];
  if(p.jumping||tap.hit[JUMP]||k===JUMP&&held(k))return true;
  if(Fight.canAim(p,k)){
   if(game.count>0||p.cd[k]>.2)return true;
   cancelAim();AimPad.begin(surface,turned,id,k,x,y)
  }
  el.classList.add('pressed');fingers.set(id,k);
  if(AimPad.active?.id!==id)press(k);
  return true
 }
 if(!element.closest('#joypad')||joy.id!==null)return false;
 const touch=point(x,y);
 const rect=localBox(stickBtn),zone=localBox($('#joypad')),r=rect.width/2;
 let cx=rect.left+r,cy=rect.top+r;
 if(Math.hypot(touch.x-cx,touch.y-cy)>r*1.1){
  cx=Math.max(zone.left+r,Math.min(zone.right-r,touch.x));cy=Math.max(zone.top+r,Math.min(zone.bottom-r,touch.y));
  stickBtn.style.left=(cx-zone.left)+'px';stickBtn.style.top=(cy-zone.top)+'px'
 }
 stickBtn.classList.add('engaged');joy={id,cx,cy,r:r*.62,x:0,y:0};drag(id,x,y);return true
}
function drag(id,x,y){
 if(AimPad.active?.id===id){AimPad.move(id,x,y);return}
 if(id!==joy.id)return;
 const touch=point(x,y);
 const dx=touch.x-joy.cx,dy=touch.y-joy.cy,d=Math.max(.01,Math.hypot(dx,dy)),a=Math.max(0,Math.min(1,(d/joy.r-.16)/.84));
 const active=Math.hypot(joy.x,joy.y)>.075;
 const turn=active&&a>.075&&(joy.x*dx+joy.y*dy)<0;
 joy.x=dx*a/d;joy.y=dy*a/d;
 stickBtn.firstElementChild.style.transform='translate('+joy.x*joy.r+'px,'+joy.y*joy.r+'px)';
 if(me&&(active!==(a>.075)||turn||clock()-lastMove>(room&&room.relay?85:28))){lastMove=clock();sendInput()}
}
function up(id,x,y,commit){
 const a=AimPad.active;
 if(a&&a.id===id){
  if(commit)AimPad.move(id,x,y);
  cancelAim();
  if(commit&&!a.cancelled&&$('#overlay').hidden)press(a.k,a.vector);
  return
 }
 if(id===joy.id)stopStick();
 else if(fingers.has(id)){const k=fingers.get(id);fingers.delete(id);if(!held(k))$('#moves button[data-attack="'+k+'"]').classList.remove('pressed')}
 else return;
 if(me)sendInput()
}
if(window.PointerEvent){
 surface.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  if(down(e.pointerId,e.clientX,e.clientY,e.target)){
   e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch{}
  }
 });
 window.addEventListener('pointermove',e=>drag(e.pointerId,e.clientX,e.clientY));
 for(const t of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(t,e=>up(e.pointerId,e.clientX,e.clientY,t==='pointerup'),true)
}else{
 for(const t of ['touchstart','touchmove','touchend','touchcancel'])surface.addEventListener(t,e=>{
  for(const f of e.changedTouches){
   if(t==='touchstart'){if(down(f.identifier,f.clientX,f.clientY,f.target))e.preventDefault()}
   else if(t==='touchmove')drag(f.identifier,f.clientX,f.clientY);else up(f.identifier,f.clientX,f.clientY,t==='touchend')
  }
 },{passive:false})
 surface.addEventListener('mousedown',e=>{if(e.button===0&&down('mouse',e.clientX,e.clientY,e.target))e.preventDefault()});
 window.addEventListener('mousemove',e=>drag('mouse',e.clientX,e.clientY));
 window.addEventListener('mouseup',e=>up('mouse',e.clientX,e.clientY,e.button===0))
}
window.addEventListener('keydown',e=>{
 if(mode!=='match'||didEnd||paused||game.win!==-1||!game.p[me].hp||!$('#overlay').hidden||e.ctrlKey||e.metaKey)return;
 const k=keyList.indexOf(e.code);
 if(k>=0||e.code.startsWith('Arrow'))e.preventDefault();
 if(e.repeat||physical.has(e.code))return;
 if(k>=0&&(game.p[me].jumping||tap.hit[JUMP]||k===JUMP&&held(k)))return;
 if(blockedByHit(game.p[me],k)){e.preventDefault();return}
 physical.add(e.code);
 if(k>=0)press(k)
 else if(me&&/^(Arrow|Key[WASD]$)/.test(e.code))sendInput()
});
window.addEventListener('keyup',e=>{physical.delete(e.code);if(me&&game)sendInput()});
window.addEventListener('blur',releaseAll);
window.addEventListener('pagehide',e=>{if(!e.persisted&&room)room.send({k:'bye'},hostId)});
document.addEventListener('visibilitychange',()=>{releaseAll();if(room)sync()});
arena.addEventListener('contextmenu',e=>e.preventDefault());
$('#quit').onclick=()=>{if(didEnd)return;releaseAll();modal('<h3>退出对战？</h3><p>'+(!me?'你是房主，退出将关闭整个房间。':size>2?'退出将视为本局被淘汰，其他人可继续对战。':'退出后结束本局。')+'</p><div class="buttons">'+action('leave','退出房间')+action('cancel','继续对战',true)+'</div>',a=>{if(a==='leave')leave()})};
$('#sound').onclick=()=>{muted=!muted;$('#sound').classList.toggle('muted',muted);$('#sound').setAttribute('aria-pressed',String(!muted));sound('ok')};
let moveEls=[],barEls=[];
function setupHUD(){
 const actions=[...H[hero].skills,S[seal],Fight.sub];
 if(H[hero].extra)actions.push(H[hero].extra);
 actions[JUMP]=Fight.jump;
 $('#moves').innerHTML=actions.map((a,k)=>'<button data-attack="'+k+'" class="btn'+k+((a.short||a.name).length>3?' longSkill':'')+'" aria-label="'+a.name+'" title="'+a.name+'　'+a.desc+'"><i>'+padGlyph(objKey(hero,k))+'<em></em></i><strong></strong><span>'+(a.short||a.name)+'</span><kbd>'+(k===JUMP?'空格':keyList[k].slice(-1))+'</kbd></button>').join('');
 $$('#moves button').forEach(finishPad);
 moveEls=$$('#moves [data-attack]').map(el=>{
  const k=Number(el.dataset.attack);
  if(k===JUMP)el.setAttribute('aria-keyshortcuts','Space');
  if(Fight.canAim(game.p[me],k))el.setAttribute('aria-description','点按辅助瞄准前方，拖动指定方向或落点，松手施放');
  return {el,k,num:el.querySelector('strong'),mask:el.querySelector('em'),cd:actions[k].cd}
 });
 $('#moves').classList.toggle('puffer',hero===0);
 arena.classList.toggle('teamplay',size>2);
 const per=size/2,spacing=37/per;
 $('#bars').innerHTML=game.p.map((p,i)=>{
  const side=i%2;
  const pos=size>2?' style="width:'+(spacing-.6)+'%;'+(side?'right':'left')+':calc(var(--'+(side?'right':'left')+') + 12em + '+(Math.floor(i/2)*spacing)+'%)"':'';
  const prefix=i===me?(size===6?'我 ':'我 · '):size>2?seatLabel(i)+' ':'';
  return '<div class="hp side'+side+(i===me?' own':'')+(size===6&&p.hero===2?' compact':'')+'"'+pos+'><div class="fighterName"><strong>'+prefix+H[p.hero].name+'</strong><span></span></div><div class="track"><i></i></div><div class="effects"><div class="states"></div><div class="coatTime" hidden></div></div></div>'
 }).join('');
 barEls=$$('.hp').map(el=>({num:el.querySelector('span'),bar:el.querySelector('i'),states:el.querySelector('.states'),coat:el.querySelector('.coatTime')}));
 $('#callout').hidden=true;$('#hint').hidden=true;$('#bindNotice').hidden=true;oldTimer=0
}
function txt(el,value){if(el.textContent!==value)el.textContent=value}
const hitState=$('#hitState'),chainPanel=$('#string'),segments=$$('#string i');
let previousLock=false;
function updateFeedback(p){
 const locked=Fight.locked(p),sub=Fight.canSub(p);
 if(locked&&!previousLock){
  releaseAll();$('#hint').hidden=true;
  if(me)sendInput()
 }
 previousLock=locked;
 arena.classList.toggle('controlled',locked);
 arena.classList.toggle('jumping',!!p.jumping);
 hitState.hidden=!p.hp||!locked||p.blind>0||didEnd||paused;
 if(!hitState.hidden){
  txt(hitState.firstElementChild,p.bind>0?'定身':p.air>0?'击飞':'硬直');
  txt(hitState.lastElementChild,sub?'按替身脱身':p.cd[5]?'替身 '+Math.ceil(p.cd[5])+'s':'受击中');
  hitState.classList.toggle('available',sub)
 }
 const n=p.combo||0;
 chainPanel.hidden=locked||didEnd||paused||!p.hp||!n||!(p.chain>0||p.swing>0)||p.blind>0;
 if(!chainPanel.hidden){
  txt(chainPanel.firstElementChild,n+' / 5　'+Fight.basics[p.hero][n-1].name);
  segments.forEach((el,i)=>el.classList.toggle('on',i<n));
  chainPanel.classList.toggle('finisher',n===5)
 }
}
function draw(){
 if(!game)return;
 const s=game,m=s.p[me];
 updateFeedback(m);
 if(AimPad.active&&(m.jumping||!m.hp||s.win!==-1||paused||didEnd))cancelAim();
 const rendered=Impact31.present(visualFrame(s),me,muted?null:snd,paused,clock()),a=AimPad.active,self=rendered.p[me];
 const preview=a&&!a.cancelled?{...Fight.resolveAim(rendered,me,a.k,skillAim(self,a.k,a.vector)),k:a.k}:null;
 const rivals=paintArena(ctx,rendered,imgs,me,s.t,preview)||[];
 const inView=p=>Fight.inView(s,me,p);
 const bound=m.bind>0,opposite=s.p.find((p,i)=>i%2!==me%2&&p.bind>0&&inView(p)),notice=$('#bindNotice');
 notice.hidden=didEnd||paused||!m.hp||(!bound&&(!opposite||m.blind>0));
 if(!notice.hidden){
  const seconds=bound?m.bind:opposite.bind;
  notice.classList.toggle('mine',bound);
  txt(notice.querySelector('span'),bound?'已被定身':size===2?'对手定身':H[opposite.hero].name+'定身');
  txt(notice.querySelector('strong'),(Math.ceil(seconds*10-1e-7)/10).toFixed(1)+' 秒')
 }
 for(const v of s.fx)if(v.type==='trace'&&inView(s.p[v.owner])&&s.t-lastSnap[v.owner]>.28){
  lastSnap[v.owner]=s.t;shotSound(v.triple)
 }
 const out=size>2&&m.hp<=0&&!didEnd;
 arena.classList.toggle('watching',out);$('#spectate').hidden=!out||paused;
 if(out&&!paused)txt($('#spectate'),'正在观战　'+(Fight.camera(s,me).seat+1)+'P');
 const guidance=$('#hint');
 for(let i=0;i<s.p.length;i++){
  const p=s.p[i],b=barEls[i];
  b.num.closest('.hp').classList.toggle('out',p.hp<=0);
  b.bar.style.transform='scaleX('+p.hp/p.max+')';txt(b.num,size>2?String(p.hp):p.hp+' / '+p.max);
  txt(b.states,S[p.seal].name+(p.cd[4]?' '+Math.ceil(p.cd[4])+'s':' ✓')+'　替身'+(p.cd[5]?' '+Math.ceil(p.cd[5])+'s':' ✓'));
  const nearby=inView(p);
  b.states.hidden=!nearby&&i%2!==me%2;
  b.coat.hidden=!(p.coat>0&&p.hp>0&&!didEnd&&nearby);
  if(!b.coat.hidden)txt(b.coat,'移速 −50%　'+(Math.ceil(p.coat*10-1e-7)/10).toFixed(1)+'s');
  if(sounds&&nearby){
   const old=sounds[i];
   if(p.act==='shot'&&p.swing>old.swing+.1)shotSound(true);else if(p.cd[5]>old.sub+.5)sound('sub');else if(p.swing>old.swing+.1&&p.act!=='hurt')sound(p.act==='punch'?'cast':'charge')
  }
 }
 sounds=s.p.map(p=>({hp:p.hp,swing:p.swing,sub:p.cd[5]}));
 for(const b of moveEls){
  // Lighten only buttons covering a visible opponent. Keep every tap area fixed.
  const overlaps=rivals.some(p=>{
   const dx=Math.max(0,Math.abs(p.x-b.x)-p.half);
   const dy=Math.max(0,p.top-b.y,b.y-p.bottom);
   return dx*dx+dy*dy<b.radius*b.radius
  });
  b.el.classList.toggle('seeThrough',overlaps);
  const jump=b.k===JUMP;
  const left=jump?0:self.cd[b.k],usable=jump?Fight.canJump(m)&&!s.count&&!paused&&!didEnd:
   !m.jumping&&(b.k===5?Fight.canSub(m):!blockedByHit(m,b.k));
  if(jump){
   b.el.classList.toggle('airborne',!!m.jumping);
   const unavailable=String(!usable);
   if(b.el.getAttribute('aria-disabled')!==unavailable)b.el.setAttribute('aria-disabled',unavailable)
  }
  const cd=left>0&&b.k>0;
  if(b.k===6||b.k>=1&&b.k<=3)b.el.classList.toggle('delayed',s.fx.some(v=>v.type==='delay'&&v.target===me));
  if(b.k===6)b.el.classList.toggle('inflated',m.coat>0&&!didEnd);
  const canCleanse=b.k===4&&Fight.canCleanse(m);
  b.el.classList.toggle('cool',cd);b.el.classList.toggle('sleep',!cd&&!usable);b.el.classList.toggle('glow',!cd&&!didEnd&&((b.k===5&&usable)||canCleanse));
  if(cd)b.mask.style.setProperty('--deg',Math.min(360,Math.round(360*left/b.cd))+'deg');
  txt(b.num,cd?(left>1?''+Math.ceil(left):left.toFixed(1)):'')
 }
 if(training){paintPractice();return}
 const secs=Math.ceil(s.time);txt($('#timer'),String(secs));$('#timer').classList.toggle('low',secs<=10);
 const info=room.relay?'备用':room.turnPeers?'中转':room.fastPeers?'实时':'常规';
 const linkInfo=$('#linkInfo');
 txt(linkInfo,info+(rtt?' '+Math.round(rtt)+'ms':''));
 linkInfo.classList.toggle('lag',rtt>=160);
 const n=Math.ceil(s.count);if(n!==oldTimer){if(!n)sound('charge');else sound('ok');oldTimer=n}
 const tip=didEnd?s.time<=0?'时间到':'K.O.':paused?holdReason||'等待重连':n?String(n):s.t<3.48?'开战！':'';
 const opening=oldTimer===0&&s.t>=3.48&&s.t<5.42&&!didEnd&&!paused&&!a&&m.hp>0&&!Fight.locked(m)&&!m.swing;
 if(opening&&guidance.hidden){
  hintKind='start';txt(guidance,me%2?'←　点按辅助瞄准，拖动可盲放':'点按辅助瞄准，拖动可盲放　→');guidance.hidden=false
 }
 if(hintKind==='start'&&!opening)guidance.hidden=true;
 const el=$('#callout');el.hidden=!tip;txt(el,tip);el.classList.toggle('pause',paused)
}
function sampleInput(){
 const input=control();
 input.dash=tap.dash;input.wind=tap.wind;
 input.aim=tap.aim;input.aims=tap.aims;
 for(let k=0;k<tap.hit.length;k++)input.hit[k]=input.hit[k]||tap.hit[k];
 tap.aim=tap.aims=undefined;
 return input
}
function blocked(now){
 if(!room||!room.online||document.hidden)return '等待连接';
 if(me)return now-lastPacket>3000||now-lastView>3200?'等待房主重连':holdReason;
 for(let i=1;i<size;i++){
  if(!peers[i]||game.p[i].hp<=0)continue;
  if(members[i]?.hidden||now-peers[i].last>3200)return '等待 '+seatLabel(i)+' 返回'
 }
 return ''
}
function simulate(dt,now){
 if(!game||didEnd)return;
 const reason=blocked(now);
 if(!me)holdReason=reason;
 if(!!reason!==paused){
  paused=!!reason;clearPrediction();releaseAll();stepLeft=0;
  if(paused&&!me)peers.forEach((peer,i)=>{if(peer){inputs[i]=zero();peer.taps.fill(false)}})
 }
 if(paused)return;
 stepLeft+=Math.min(.2,dt);
 let guard=0;
 while(stepLeft>=1/60&&guard++<13){
  stepLeft-=1/60;
  if(me&&now-lastView>Math.min(330,(room.relay?235:155)+jitter*3))continue;
  const input=sampleInput();
  if(me)input.hit.fill(false,0,4);
  const frameInputs=inputs.slice();frameInputs[me]=input;
  if(!me)peers.forEach((peer,i)=>{
   if(!peer)return;
   const a=inputs[i];
   if(peer.lastInputAt&&now-peer.lastInputAt>(room.relay?600:365)){
    a.x=a.y=0;a.hit[0]=false;peer.taps.fill(false);a.aim=a.aims=undefined
   }
   if(peer.applied!==peer.lastInput){peer.applied=peer.lastInput;peer.usedAt=game.t}
   peer.jumpAck=peer.seen[JUMP];
   const p=game.p[i],hit=a.hit.map((v,k)=>v||peer.taps[k]);
   if(p.jumping)hit.fill(false);
   else if(hit[JUMP]&&Fight.canJump(p))hit.fill(false,0,JUMP);
   frameInputs[i]={x:a.x,y:a.y,dash:a.dash,wind:a.wind,hit,aim:a.aim,aims:a.aims};
   a.aim=a.aims=undefined;
   peer.taps.fill(false)
  });
  Fight.step(game,frameInputs,1/60,me!==0);
  if(me)settleMotion();
  tap.hit.fill(false);
  if(game.win!==-1){
   if(!me){sendFrame();finish(game.win)}
   break
  }
 }
}
let prev=clock();
function render(){
 const n=clock();
 if(game){
  if(training)runPractice((n-prev)/1000);
  else simulate((n-prev)/1000,n);
  // Publish transitions on the first available render frame. Do not wait
  // another full snapshot interval to show a strike, landing or stop.
  if(!me&&room&&game.win===-1&&!paused&&!didEnd&&n-sentAt>=(room.relay?52:14)&&lastActionBits!==actionBits(game))sendFrame();
  draw()
 }
 prev=n;requestAnimationFrame(render)
}
setInterval(()=>{
 if(!room)return;
 const now=clock();
 if(now-alive>690)sync();
 if(me){
  if(now-lastPacket>35000)return leave(hostId?'与房主的连接已断开，请重新加入':'加入超时，请检查房间码并刷新游戏');
 }else{
  for(let i=1;i<size;i++){
   const p=peers[i];if(!p)continue;
   const grace=size===2?35000:18000;
   if(now-p.last>grace||game&&!didEnd&&size>2&&p.away&&now-p.away>grace)dropSeat(i)
  }
 }
 if(mode==='lobby'){
  if(now-started>8000&&now-alive<25)updateRoom();
  if(!me)tryStart();return
 }
 const rate=me&&now<urgentUntil?(room.relay?65:25):room.relay?125:me||size===2?46:60;
 if(now-sentAt>(didEnd?420:rate)){if(!me)sendFrame();else if(!didEnd)sendInput()}
},16);
// Practice shares the arena and simulation with a duel. Only the second input,
// the round boundary and the optional cooldown reset are local to this mode.
const practice={bot:false,foe:1,fast:false,play:null,hits:0,damage:0,restart:0};
function practiceTabs(parent,selected,onChange){
 const tabs=Array.from(parent.querySelectorAll('[data-mode]'));
 function highlight(bot){
  for(const tab of tabs)tab.setAttribute('aria-pressed',String((tab.dataset.mode==='bot')===bot))
 }
 highlight(selected);
 for(const tab of tabs)tab.onclick=()=>{
  const bot=tab.dataset.mode==='bot';highlight(bot);onChange(bot);sound('ok')
 }
}
function practiceFoes(){
 return '<div class="foeChoices" role="group" aria-label="选择陪练">'+H.map((p,i)=>
   '<button data-bot="'+i+'" aria-pressed="'+(i===practice.foe)+'"><canvas width="120" height="120" data-face="'+i+'"></canvas>'+p.name+'</button>').join('')+'</div>'
}
function practiceLabels(){
 txt($('#trainFoe span'),H[practice.foe].name);
 txt($('#trainOptions span'),practice.bot?'对战':'站桩');
 $('#trainOptions').classList.toggle('fast',practice.fast);
 practiceTabs($('#trainingHeader'),practice.bot,bot=>practice.bot=bot)
}
function setupPractice(){
 document.title='433大乱斗 · 训练场';
 shell.classList.add('practice');
 for(const k of ['#entry','#lobby header','#timer','#linkInfo'])$(k).hidden=true;
 for(const k of ['#trainingHeader','#picker','#trainPad'])$(k).hidden=false;
 txt($('#confirmPick'),'开始训练');
 $('#confirmPick').onclick=startPractice;
 $('#quit').title='返回训练选人';
 $('#quit').setAttribute('aria-label','返回训练选人');
 $('#quit').onclick=()=>{
  hideGame();members=[];practice.play=null;
  $('#picker').hidden=false;practiceLabels();roster()
 };
 $('#trainReset').onclick=()=>{startPractice();hint('已重置位置、生命和冷却')};
 $('#trainOptions').onclick=practiceSettings;
 $('#trainFoe').onclick=()=>{
  modal('<h3>选择陪练</h3>'+practiceFoes()+action('cancel','取消',true));
  drawSeats();
  for(const el of $$('[data-bot]'))el.onclick=()=>{
   practice.foe=+el.dataset.bot;closeModal();practiceLabels();sound('ok')
  }
 };
 practiceLabels()
}
function practiceSettings(){
 if(!game)return;
 releaseAll();paused=true;stepLeft=0;
 let bot=practice.bot,foe=practice.foe,fast=practice.fast;
 const tabs=$('#trainingHeader .trainModes').outerHTML;
 modal('<section class="practiceOptions"><h3>训练设置</h3>'+tabs+
  '<h4>陪练角色</h4>'+practiceFoes()+
  '<button id="fastCD" aria-pressed="'+fast+'">我的技能免冷却<i></i></button>'+
  '<div class="buttons">'+action('pick','重新选人')+action('resume','继续训练',true)+'</div></section>',cmd=>{
   const reset=foe!==practice.foe||bot!==practice.bot;
   Object.assign(practice,{bot,foe,fast});practiceLabels();
   if(cmd==='pick')$('#quit').click();
   else if(reset)startPractice();
   else{paused=false;stepLeft=0;if(fast)game.p[0].cd.fill(0,1)}
  });
 const update=()=>txt($('#dialog [data-do=resume]'),foe!==practice.foe||bot!==practice.bot?'切换并重置':'继续训练');
 practiceTabs($('#dialog'),bot,b=>{bot=b;update()});
 drawSeats();
 for(const el of $$('[data-bot]'))el.onclick=()=>{
  foe=+el.dataset.bot;
  for(const item of $$('[data-bot]'))item.setAttribute('aria-pressed',String(item===el));
  update()
 };
 $('#fastCD').onclick=()=>{fast=!fast;$('#fastCD').setAttribute('aria-pressed',String(fast))}
}
function startPractice(){
 members=[{hero,seal},{hero:practice.foe,seal:1}];
 const s=Fight.create(members);
 s.count=0;
 // Place a passive partner in reach of the shortest opening punch.
 const offset=practice.bot?130:92;
 s.p[0].x=640-offset;s.p[1].x=640+offset;
 s.p[0].target=1;s.p[1].target=0;
 practice.play=practice.bot?TrainerBot.create():null;
 practice.hits=practice.damage=practice.restart=0;
 previousLock=false;prev=clock();
 begin(s,round+1)
}
function runPractice(dt){
 if(document.hidden||!$('#overlay').hidden){
  if(!paused)releaseAll();
  paused=true;stepLeft=0;return
 }
 if(paused){paused=false;stepLeft=0;return}
 stepLeft+=Math.min(.2,dt);
 while(stepLeft>=1/60){
  stepLeft-=1/60;
  if(game.win!==-1){
   if(--practice.restart<=0)startPractice();
   continue
  }
  const [p,q]=game.p,hp=q.hp;
  const opponent=practice.play?practice.play(game):zero();
  game.time=60;
  Fight.step(game,[sampleInput(),opponent]);
  tap.hit.fill(false);
  if(practice.fast)p.cd.fill(0,1);
  if(q.hp<hp){
   practice.damage=Math.round(((p.hits>1?practice.damage:0)+hp-q.hp)*10)/10;
   practice.hits=p.hits
  }
  if(game.win!==-1){practice.restart=66;releaseAll();sound('ko')}
 }
}
function paintPractice(){
 txt($('#practiceHits'),String(practice.hits));
 txt($('#practiceDamage'),String(practice.damage));
 const note=$('#callout');
 note.hidden=game.win===-1;
 if(!note.hidden)txt(note,game.win===1?'重新挑战':'击倒！')
}
window.duelInfo=()=>JSON.parse(JSON.stringify({mode,me,game,paused,round,ready,size,members,op:members[me?0:1]||null,
 training:training?{bot:practice.bot,fast:practice.fast,hits:practice.hits,damage:practice.damage}:undefined}));

function imageFile(key){
 return new Promise(resolve=>{
  const im=new Image();im.fetchPriority='low';let tries=0;im.onload=()=>{imgs[key]=im;paintLobby();resolve()};
  im.onerror=()=>{if(!tries++)im.src='../'+key+'-6.webp?retry=1';else resolve()};
  im.src='../'+key+'-6.webp'
 })
}
function boot(){
 roster();resize();requestAnimationFrame(render);
 const early=new Promise(resolve=>document.addEventListener('DOMContentLoaded',()=>{
  if(!window.gamePreviews){resolve();return}
  let left=2;
  const complete=()=>{if(!--left)resolve()};
  for(const k of ['sprites','stages']){
   const preview=new Image();preview.fetchPriority='high';preview.onerror=complete;
   preview.onload=()=>{if(!imgs[k]){imgs[k]=preview;paintLobby()}complete()};
   preview.src=window.gamePreviews[k]
  }
 }));
 const start=readCode(location.hash.slice(1));if(valid(start))connect(start,false);
 const refreshGym=pic=>{
   imgs.gym=pic;const avatar=$('#gymFace');
   Gym.portrait(avatar.getContext('2d'),pic,avatar.width,avatar.height,-.175);paintLobby()
 };
 window.addEventListener('gymart',()=>refreshGym(imgs.gym));
 const gym=Gym.load('../').then(refreshGym);
 const goat=Goat.load(pic=>{
  imgs.goat=pic;const avatar=$('#goatFace');
  Goat.portrait(avatar.getContext('2d'),pic,avatar.width,avatar.height);paintLobby()
 });
 const doctor=Doctor.load(pic=>{
  imgs.doctor=pic;const avatar=$('#doctorFace');
  Doctor.portrait(avatar.getContext('2d'),pic,avatar.width,avatar.height);paintLobby()
 });
 const axis=Axis.load(pic=>{
  imgs.axis=pic;const avatar=$('#axisFace');
  Axis.portrait(avatar.getContext('2d'),pic,avatar.width,avatar.height);paintLobby()
 });
 const spirits=Spirit.load(pic=>{imgs.spirit=pic});
 const pics=Promise.all([imageFile('sprites'),imageFile('stages'),gym,goat,doctor,axis,spirits]);
 Promise.race([pics,early,new Promise(r=>setTimeout(r,1400))]).then(()=>{loading=false;updateRoom()});
 window.addEventListener('hashchange',()=>{const c=readCode(location.hash.slice(1));if(valid(c)&&!room)connect(c,false)})
}
if(training)setupPractice();
boot();
})();
