/* Local SVGs for the battle deck. All strokes and highlights scale with the art. */
(() => {
  'use strict';
  let serial = 0;
  const colors = {
    punch:  ['#540820','#db2215','#ff9b06','#ffe85e','#fa4422','#b1140b'],
    plane:  ['#071d65','#1955d6','#12cdff','#d6ffff','#f7ffff','#3495fe'],
    steal:  ['#031950','#1835c1','#00cafa','#8dedff','#b9ffff','#1782f5'],
    rush:   ['#062854','#037b9c','#0afee6','#82ffff','#eafcff','#43b3ff'],
    bolt:   ['#71180c','#f75b06','#ffe121','#fffd9f','#fffbc9','#ffad00'],
    coat:   ['#3f1552','#bc4913','#ffbf13','#fff4a5','#fff8e5','#b09a96'],
    soup:   ['#620634','#bb1230','#ff5806','#ffb114','#fe4b0c','#9c0523'],
    hook:   ['#5e102d','#df4721','#ffb213','#ffff9b','#ffe032','#e56c13'],
    pot:    ['#4c092b','#b60039','#ff5003','#ffd745','#ff4a28','#b00720'],
    dumbbell:['#230f5d','#6525c8','#af64ff','#efcfff','#deeaff','#7688ce'],
    pulldown:['#200958','#5847c4','#ad6aff','#f1bcff','#f2f5ff','#828add'],
    drive:  ['#4f0f5b','#b9299d','#ff7957','#ffdb7b','#ffdc81','#ec383e'],
    vortex: ['#150840','#3726a3','#9b37ff','#a1f9ff','#c0fbff','#4489fb'],
    shot:   ['#501034','#bc2424','#ff920d','#ffdc41','#ffe885','#ff9f20'],
    snipe:  ['#4b071e','#bc1632','#ff6912','#ffd347','#ffedac','#ff7617'],
    backstep:['#0b1836','#144162','#128d9e','#6cf4e5','#c2fff6','#1497bc'],
    triple: ['#660516','#dc2513','#ff9705','#ffe967','#ffed6a','#f16903'],
    orb:    ['#061d36','#006347','#00e88a','#7affa9','#c0ffbe','#00e493'],
    cap:    ['#053c36','#009c62','#6effa1','#e5ffb9','#fcffff','#aec4e1'],
    dashPalm:['#022443','#038255','#29f295','#bbff81','#eaffdb','#03d28d'],
    formula:['#0f2648','#00694f','#12ef94','#a3ffb5','#edfff1','#6bff92'],
    houyi:  ['#081750','#0c5b9f','#08d7ed','#acffff','#a9f6ff','#00adf5'],
    nezha:  ['#58002f','#cc0035','#f95435','#ffbb57','#ffdf91','#fc6025'],
    wukong: ['#522002','#dc6015','#ffad08','#fffca5','#fff57a','#ed790c'],
    card:   ['#410e29','#a91545','#ef275a','#ffb946','#fff3ce','#ffb02b'],
    bind:   ['#39044a','#8414aa','#e91b92','#ff93f6','#ffccff','#ec2caf'],
    armor:  ['#512409','#ab4714','#eaa21e','#fff188','#ffe368','#e36f06'],
    scatter:['#291066','#6510bb','#c246fc','#9cfbff','#ebffff','#4f48ed'],
    sub:    ['#450656','#ac006b','#fa26a2','#ff9bcc','#fffaff','#fd58b6'],
    wind:   ['#052d43','#007e77','#0dea9a','#c4ffcb','#d6ffdb','#42e689']
  };
  const dark='#10112c', white='#fff';
  const path=(d,fill,stroke='none',w=0)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const dot=(x,y,r,fill,stroke='none',w=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const line=(d,s,w)=>path(d,'none',s,w);
  const star=(x,y,r)=>'<g transform="translate('+x+' '+y+') scale('+r/10+')">'+path('M0-10 2-2 8 0 2 2 0 10-2 2-8 0-2-2Z',white)+'</g>';
  // Ink, rim light and engraved backdrop for each hero's three active skills.
  const styles=[
    {keys:['steal','rush','bolt','coat'],hues:['#071738','#0c448e','#1884d4','#52d3ff','#aceeff','#ebffff'],
     design:'M3 67 85 10 56 48 88 35 17 87 50 52ZM7 39 43 15 34 33Z'},
    {keys:['soup','hook','pot'],hues:['#3d0e1c','#901a13','#ea4017','#ff9033','#ffd379','#fff6df'],
     design:'M11 84Q-1 63 15 36L21 52Q31 35 28 18L42 30 54 4Q51 25 68 38L85 22Q73 49 92 55Q73 88 38 86Z'},
    {keys:['pulldown','drive','dumbbell'],hues:['#210f47','#4a218b','#7a39dc','#ba7afc','#eac0ff','#fbecff'],
     design:'M1 53 38 7 31 32 65 2 47 43 92 13 74 45 93 36 65 83 1 86 19 48Z'},
    {keys:['snipe','backstep','triple'],hues:['#261b0e','#75420e','#c88012','#ffbf42','#ffdf8c','#fff9dc'],
     design:'M4 21H92V24H4ZM4 71H92V74H4ZM19 0H22V92H19ZM74 0H77V92H74ZM11 47H85V49H11Z'},
    {keys:['cap','dashPalm','formula'],hues:['#002727','#005244','#008c64','#25db8e','#98ffb9','#e4ffeb'],
     design:'M48 0 59 27 90 15 72 43 96 58 67 62 77 89 48 69 16 91 30 60 0 59 25 42 7 13 39 27Z'},
    {keys:['houyi','nezha','wukong','bind'],hues:['#370c31','#8a1452','#cf2766','#ff6192','#ffc2d0','#fff1e9'],
     design:'M48 0 90 43 48 87 5 43ZM48 12 18 43 48 74 78 43ZM48 23 68 43 48 62 28 43Z'}
  ];
  const byName=new Map();
  for(const style of styles)for(const k of style.keys)byName.set(k,style);
  // Preserve skin, steel and paper while reflecting the shared hero hue in
  // coloured enamel, highlights, motion streaks and deep shadows.
  function tintInk(markup,style,key){
    return markup.replace(/#[a-f0-9]{6}\b/gi,hex=>{
      if(hex===dark)return '#0b1021';
      if(key==='rush'&&hex==='#ffe1ba')return hex;
      if(key==='steal'&&hex==='#ffbf25')return '#ffd58c';
      const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
      const high=Math.max(...rgb),low=Math.min(...rgb);
      if(high-low<43)return hex;
      const t=Math.min(4.99,Math.max(.14,(high*.57+low*.43)/49));
      const j=Math.floor(t),a=style.hues[j],b=style.hues[j+1];
      return '#'+[1,3,5].map(i=>{
        const x=parseInt(a.slice(i,i+2),16),y=parseInt(b.slice(i,i+2),16);
        return Math.round(x+(y-x)*(t-j)).toString(16).padStart(2,'0')
      }).join('')
    });
  }
  function emblem(key,icon,id,mini){
    const theme=byName.get(key),[night,shade,body,lit,rim,ice]=theme.hues;
    const tier=theme.keys.indexOf(key);
    const stroke=tier===2?rim:lit;
    const detail=tier===0?line('M8 46L29 16M16 55L34 29M58 73L85 37',lit,2):
      tier===1?line('M-1 34L40 21M-4 61L54 34M61 69L106 40',rim,2):
        dot(48,46,34,'none',rim,1.6)+line('M9 35L18 31 17 21M76 16L77 23 89 28M14 61L25 71 22 77',lit,3);
    const shift=mini?'translate(48 38.5) scale(.784) translate(-48 -48)':'translate(48 48) scale(.98) translate(-48 -48)';
    return '<svg class="ability-art" style="stroke:none;fill:none;color:'+lit+'" viewBox="0 0 96 96" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">'+
     '<defs><radialGradient id="'+id+'field" cx="46%" cy="34%" r="71%"><stop stop-color="'+lit+'"/><stop offset=".45" stop-color="'+body+'"/><stop offset=".8" stop-color="'+shade+'"/><stop offset="1" stop-color="'+night+'"/></radialGradient>'+
     '<linearGradient id="'+id+'fg" x1=".42" x2=".67" y2="1"><stop stop-color="white"/><stop offset=".34" stop-color="'+ice+'"/><stop offset=".72" stop-color="'+rim+'"/><stop offset="1" stop-color="'+body+'"/></linearGradient>'+
     '<linearGradient id="'+id+'fade" x2="0" y2="1"><stop stop-color="#071229" stop-opacity="0"/><stop offset=".62" stop-color="'+night+'" stop-opacity=".9"/><stop offset="1" stop-color="#050d20"/></linearGradient></defs>'+
     '<rect width="96" height="96" fill="url(#'+id+'field)"/>'+
     '<g opacity=".38">'+path(theme.design,rim)+detail+'</g>'+
     '<g opacity=".64">'+path('M6 58Q3 16 48 5Q18 17 6 58Z',rim)+dot(14,36,1.7,ice)+star(76,22,4)+dot(77,61,2,lit)+dot(26,13,1.4,ice)+'</g>'+
     '<g transform="'+shift+'">'+tintInk(icon,theme,key)+'</g>'+
     (mini?'<rect x="0" y="50" width="96" height="46" fill="url(#'+id+'fade)"/>':'')+
     '<path d="M18 14Q48 -10 78 14" fill="none" stroke="'+stroke+'" opacity=".68" stroke-width="3"/></svg>'
  }
  window.skillRim=key=>byName.get(key)?.hues[3];
  window.duelIcon=function(key,mode) {
    if (!Object.prototype.hasOwnProperty.call(colors,key)) key='punch';
    const [deep,mid,flare,light,top,base]=colors[key];
    const id='zpBadge'+(++serial), bg='url(#'+id+'bg)',fg='url(#'+id+'fg)';
    const face=(d,f=fg,w=3.2)=>path(d,f,dark,w);
    let ray='';
    for(let i=0;i<21;i++) {
      ray+='<path transform="rotate('+(i*17.14)+' 48 48)" d="M41-3L'+(48-(i%3))+' '+(15+(i*11)%24)+' 50-3Z" fill="'+(i%3?light:deep)+'" opacity="'+(i%3?'.62':'.42')+'"/>';
    }
    let icon='';
    switch(key) {
      case 'punch':
        icon='<g transform="rotate(22 48 48)">'+
          face('M30 78L29 63 15 47 13 31Q11 23 19 22H25Q27 15 34 15H40Q43 11 50 11H54Q60 11 61 17L69 16Q76 16 77 23L79 42 72 56 66 62 65 78Z')+
          path('M16 32L21 25 24 27 28 45 22 40ZM30 24L37 18 41 20 43 35 36 37ZM46 19L51 14 58 18 59 33 51 30ZM65 21H72L76 37 69 31Z','#ffb64f')+
          line('M25 23L31 42M41 17L44 35M61 17L63 33M30 61L44 64 54 61',dark,2.8)+
          face('M76 38Q80 41 75 51L65 63 52 58 51 49 34 48Q27 46 31 39L43 33 62 33Z')+
          path('M34 41L45 36 61 36 71 40 48 39 37 44Z','#ffd369')+
          line('M54 49L59 45 64 46',dark,2.4)+
          face('M26 64L67 64 68 79 28 81Z','#ffc22a')+
          path('M30 67H63L55 71 30 72Z','#fff8cf')+line('M48 78L63 71',dark,2.5)+'</g>'+star(72,27,9);
        break;
      case 'coat':
        icon=face('M31 24Q29 12 40 11H56Q67 12 65 24Q80 25 81 39L86 59Q88 70 74 71L68 70Q68 79 61 79H35Q28 79 28 70L22 71Q8 70 10 59L15 39Q16 25 31 24Z')+
          path('M33 19Q46 11 63 19L59 25 48 30 36 24Z','#5d4655',dark,2.4)+
          path('M34 27L45 34H51L62 27 58 34 48 38 38 34Z','#cfb9aa')+
          path('M27 68L22 66 24 56 30 31 30 60 46 66 44 73 30 70ZM63 32L72 64 65 72 53 72Z','#ac9290')+
          line('M31 24L48 33 65 24M48 33V77M29 35L28 71M67 35L68 71M30 42Q48 47 66 42M30 55Q48 60 66 55M29 68Q48 73 66 68M15 41L27 46M13 54L27 59M81 41L69 46',dark,2.6)+
          line('M36 50L42 51M36 63L42 64M21 35L20 38',white,3)+
          face('M68 44L87 51 84 68Q81 77 68 84Q55 77 52 68L49 51Z','#ffc322',3.6)+
          path('M68 50L81 55 78 67 68 77 58 67 55 55Z','#de531a',dark,2.3)+
          path('M68 50L81 55 78 67 68 77Z','#ff9323')+
          line('M61 62L66 67 76 57',white,4.6)+star(76,27,9)+star(20,58,6);
        break;
      case 'steal':
        icon=path('M4 58L35 44 10 62ZM11 70L47 52 22 71ZM16 79L37 66 31 76Z','#64ecff')+
          face('M7 37L87 10 63 65 48 58 31 74 28 49Z')+
          path('M7 37L87 10 28 49Z',white,dark,2.4)+
          path('M28 49L87 10 42 53 31 74Z','#00bbff',dark,2.4)+
          path('M31 74L42 53 53 58Z','#174995',dark,2.4)+
          path('M42 53L87 10 60 55Z','#dffbff')+
          dot(66,62,21,'#ffbf25',dark,3.8)+dot(66,62,16,'#fff9d2',dark,2.4)+
          line('M66 51V62L74 67',dark,4.6)+dot(66,62,3.6,dark)+
          star(35,19,9)+star(49,73,7);
        break;
      case 'plane':
        icon=path('M2 64L46 39 16 62 47 49 8 78 32 56ZM15 91L41 60 65 53Z',light)+
          face('M10 41L82 15 55 79 40 56 27 69 28 49Z')+
          path('M28 49L77 19 39 52 29 65Z','#3186e1',dark,2.3)+
          face('M38 53L82 15 55 79Z','#eaffff',2.5)+
          path('M44 54L73 25 54 64 56 56Z','#66dcff')+
          path('M17 41L63 25 31 42Z',white)+line('M14 70L24 63M19 82L32 68',white,3)+star(79,18,11);
        break;
      case 'rush':
        icon=path('M0 56L46 25 36 40 66 38 16 73 35 52ZM6 82L58 65 26 87Z',light)+
          line('M4 46L31 30M16 73L49 54M10 62L40 44',white,3.6)+
          face('M39 48L47 36 44 23 58 12 72 15 80 24 79 35 82 39 76 40 73 50 63 51 60 60 41 63Z','#ffe1ba')+
          face('M40 39L43 30 35 26 47 21 41 16 58 15 56 9 74 14 83 25 77 32 74 26 65 34 66 26 55 38 51 32Z','#132446',2.7)+
          path('M47 24L60 17 76 21 63 20 54 26Z','#328bcb')+
          line('M69 37L78 33M65 43L71 44',dark,2.6)+
          face('M18 70L38 45Q51 34 62 46L74 62 62 70 45 65 35 79Z')+
          path('M34 54Q58 28 69 61L53 50 44 51 26 64Z',white)+
          path('M42 68Q81 58 86 24L86 49 93 45Q83 73 29 81L60 65Z',white,'#006fad',1.6)+star(80,55,11);
        break;
      case 'bolt':
        icon=path('M2 66L21 45 12 38 41 16 25 37 32 44ZM52 82L69 59 80 59 92 34 87 62 75 63Z',white)+
          face('M51 9L16 52 42 48 27 87 81 32 53 36 71 10Z','#ffcf00',4.6)+
          path('M53 13L25 47 48 43 36 71 71 37 46 41 65 13Z','#fffa6e')+
          path('M54 14L34 40 44 37 61 14ZM55 42L44 59 66 40Z',white)+star(29,40,11)+star(73,30,7);
        break;
      case 'soup':
        icon=face('M83 10Q72 15 63 17L65 9Q48 17 43 28L40 19Q30 24 30 35Q7 43 12 64Q16 84 40 83Q60 83 65 65Q82 56 83 40L71 44Q81 32 83 10Z','#ff9400')+
          path('M75 22L57 34 55 27 45 43 64 53 75 45 58 48Z','#ffef55')+
          dot(39,57,24,'#fb3411',dark,3.4)+dot(37,57,18,'#ce0823')+
          path('M20 53Q28 29 49 42L32 43Z','#fff492')+
          path('M24 60Q45 69 49 49Q62 72 32 73Z','#ff8006')+
          path('M31 56L37 46 46 49 42 58Z','#ffc849',dark,1.9)+
          line('M36 53L27 50M47 65L54 59','#b3ec49',3.2)+
          dot(21,29,4,'#fffe55',dark,2)+dot(73,69,5,'#ffb900',dark,2)+star(52,41,9);
        break;
      case 'hook': {
        const noodles='M3 65Q24 64 28 48Q37 8 60 17Q91 25 64 53Q43 75 35 55Q29 37 52 32';
        icon=line(noodles,dark,17)+line(noodles,'#ff9b08',12)+line(noodles,'#fff683',9)+line(noodles,'#e76703',2.5)+
          face('M59 32L35 80 43 81 66 35Z','#fff4d6',2.5)+
          face('M67 35L51 84 59 82 74 39Z','#ffb741',2.5)+
          line('M44 69L50 71M57 71L64 72',dark,3)+
          line('M51 57Q68 51 73 35',dark,14)+line('M51 57Q68 51 73 35','#ffda25',9)+
          line('M51 57Q68 51 73 35','#fffed3',3)+star(69,24,10)+star(16,59,7);
        break;
      }
      case 'pot':
        icon=path('M27 72Q10 71 11 48L22 55 28 22 38 50 56 9 60 45 78 28 75 56 88 47Q88 80 52 82Z','#ffa30e')+
          face('M10 42L22 46 74 46 86 42 84 54 76 55 68 70 56 74 57 79 38 79 39 73 28 69 20 55 12 54Z')+
          path('M22 50H73L68 59 46 62 31 60Z','#fc6820')+
          line('M29 56Q32 65 45 66','#ffdc97',3.4)+
          face('M16 43C16 28 80 29 80 43C80 58 16 58 16 43Z','#ffe26b')+
          path('M21 44C22 36 73 34 75 44Q48 57 21 44Z','#e93309')+
          dot(35,43,4,'#ffe369')+dot(62,42,4,'#ffe369')+line('M27 39L34 40M48 48L54 44','#afec4a',3.5)+
          line('M33 32C20 25 41 23 33 15M48 39C32 28 57 21 49 11M62 31C54 26 67 22 63 17','#fffde2',4.5)+star(71,52,8);
        break;
      case 'dumbbell': {
        const plates=face('M10 31H20V58H10L7 53V36Z','#7364b2')+
          face('M21 22H30L34 27V62L30 67H21L17 62V27Z')+
          path('M20 37H31V59L28 63H23L20 59Z','#494586')+
          line('M24 28H27M12 37V41',white,3);
        icon=path('M5 78L29 58 25 75 45 58 40 75 84 61 66 76 90 73 59 85 28 84Z','#ffbb23')+
          '<g transform="rotate(-33 48 45)">'+face('M26 38H70V51H26Z')+
          line('M34 42H62',white,2.4)+plates+'<g transform="translate(96 0) scale(-1 1)">'+plates+'</g></g>'+
          star(52,19,10)+star(36,60,8);
        break;
      }
      case 'drive':
        icon=path('M0 36L46 31 27 38 51 40 11 48 34 48 0 65 33 56 7 79 49 65 36 81 82 60Z',light)+
          '<g transform="rotate(-16 48 48)">'+
          face('M30 33L44 32 60 23 79 24Q85 24 85 32V39L82 44 83 51 79 56 78 62 71 67 52 65 43 59 30 59Z')+
          face('M55 42L62 34 82 34 80 43H67L62 52 52 54Z','#ffb34b',2.6)+
          line('M81 53H67M76 61H65M45 33L50 53',dark,2.8)+
          face('M26 31H40L43 62H28Z','#ffce60')+
          line('M31 37L32 53M63 28L78 29',white,3.4)+'</g>'+
          line('M6 47L34 40M13 68L40 56',white,3)+star(81,21,10);
        break;
      case 'pulldown':
        icon=line('M48 2V32',dark,9)+line('M48 2V32','#ffeaff',3)+
          face('M9 39L30 25H66L87 39 81 48 63 36H33L15 48Z')+
          face('M6 39L25 26 31 37 12 50Z','#372a74')+
          face('M90 39L71 26 65 37 84 50Z','#372a74')+
          dot(48,25,11,'#913eff',dark,3.3)+dot(48,25,5,white)+
          line('M14 39L22 34M82 39L74 34',white,3)+
          face('M40 42H56V58L71 51 48 83 25 51 40 58Z','#ffdf48')+
          path('M44 45H51V66L47 71 44 66Z',white)+star(69,22,7)+star(29,47,8);
        break;
      case 'vortex':
        icon=face('M10 33C22 9 80 7 84 29C89 49 44 57 25 50C52 45 73 34 62 29C52 24 36 27 32 33L53 36C27 47 5 44 10 33Z')+
          face('M7 43Q32 70 89 39C78 67 13 77 7 43Z','#cf92ff')+
          face('M22 65Q48 71 73 56Q61 73 49 72L51 84Q38 74 22 65Z')+
          line('M20 28Q39 13 67 21M28 59Q56 61 72 50',white,3.2)+
          star(73,29,11)+star(20,55,7);
        break;
      case 'shot':
        icon='<g transform="rotate(-36 48 48)">'+
          path('M5 32L70 19 21 40 7 64 61 65 14 79 80 64 51 54Z','#ffdf6e')+
          face('M2 42L31 40 34 36H61V40H83V37H93V48H83V45H61L58 52H50L53 64H41L38 52H32L25 62H15L19 52 3 58Z')+
          face('M29 23L38 25 48 25 54 21H65V35H54L48 32H38L29 35Z','#596487')+
          line('M41 33V38M53 33V38',dark,4)+
          line('M59 24V32','#ffab22',4.1)+
          path('M6 46H23L7 51ZM28 44H56L51 48H25Z',white)+
          line('M42 52H49',dark,3)+'</g>'+star(78,18,16)+star(27,27,8);
        break;
      case 'orb':
        icon=path('M5 86Q7 68 21 55L13 57Q21 21 51 12L41 26Q67 5 84 27Q99 47 72 70L78 72 43 82 49 74Z','#03f58a',dark,3.1)+
          path('M13 77L40 55 23 58 48 33 72 56 32 73 40 65Z','#eeff95')+
          dot(55,42,27,'#007a57',dark,3.7)+dot(55,42,22,fg)+
          path('M55 20L62 36 76 42 62 49 55 63 49 49 34 42 48 36Z',white)+
          path('M55 30L63 42 55 53 47 42Z','#00d686')+
          line('M26 17C-3 30 71 90 87 65M75 9C100 9 78 63 45 80','#eaffba',3.3)+
          star(24,39,10)+star(72,24,8);
        break;
      case 'snipe': {
        const marks='M48 6V31M48 65V90M6 48H31M65 48H90';
        icon=dot(48,48,33,'#170f23',dark,3.5)+dot(48,48,29,'#53132b',fg,5)+
          path('M23 46Q29 20 60 26L39 35Z','#cc2c21')+
          dot(48,48,20,'none','#fe6836',2)+line(marks,dark,10)+line(marks,white,5)+
          dot(48,48,11,'#ff2920')+dot(48,48,5,white)+star(69,24,9);
        break;
      }
      case 'backstep':
        icon=path('M16 40L92 27 71 41 87 40 48 64 78 65 57 78 28 69Z','#227db4')+
          line('M48 27H79M47 44H93M35 58H82M50 69H76',white,3.6)+
          face('M68 18L44 47 67 76 47 71 24 47 47 23Z','#00b2c0')+
          face('M49 12L29 47 49 82 31 77 6 47 31 17Z')+
          path('M15 46L36 22 24 47 37 72Z',white)+
          line('M69 34H85M66 53H88','#72fcfe',4)+star(51,45,10);
        break;
      case 'triple': {
        const slug=face('M30 34H65Q78 34 88 41Q78 48 65 48H30Z')+
          path('M60 36L64 46H34V36Z','#f9b328')+line('M61 35V47M37 35V47',dark,2.4)+
          path('M66 37Q74 37 82 41H66Z',white)+line('M43 38H55','#fff9b2',2.6);
        icon='<g transform="rotate(-36 48 48)">'+
          path('M5 12L54 19 4 23 31 29 2 40 28 46 10 57 47 63 3 65Z','#fff6c3')+
          '<g transform="translate(-11 -13)">'+slug+'</g>'+
          '<g transform="translate(2 5)">'+slug+'</g>'+
          '<g transform="translate(-11 23)">'+slug+'</g></g>'+star(72,24,10);
        break;
      }
      case 'cap':
        icon='<g transform="rotate(-11 48 48)">'+
          face('M10 67Q11 19 48 19Q85 19 86 67Q51 77 10 67Z')+
          path('M14 61L17 42Q49 47 79 42L82 61Q49 69 14 61Z','#b7c5dd')+
          line('M16 51L22 45 30 54 21 61ZM30 54L39 46 48 55 39 63ZM48 55L57 46 66 54 57 63ZM66 54L74 45 81 51 75 61Z',white,2.7)+
          line('M17 40Q49 46 79 40M15 63Q48 72 81 63','#758da9',2.1)+
          line('M26 33Q34 24 51 24',white,3.5)+'</g>'+star(20,40,10)+star(70,26,8);
        break;
      case 'dashPalm':
        icon=path('M-2 38L42 22 30 37 55 28 48 49 73 43 22 83 28 69 6 76 18 58 1 62 25 42Z','#caff83')+
          line('M14 45L36 39M5 62L43 52M19 75L36 66',white,3.5)+
          '<g transform="rotate(15 48 48)">'+
          face('M30 79L32 64 20 40Q19 35 25 34L35 42 29 22Q30 14 37 18L43 33 41 12Q43 7 50 10L54 32 57 15Q61 10 67 16L65 36 72 24Q78 23 79 30L72 47 68 60 56 69 56 79Z')+
          line('M35 42L45 48 49 58M43 33L44 39M54 32V38M65 36L63 42','#074358',3)+
          face('M30 66L58 69 57 79 28 77Z','#18ea91',2.5)+
          line('M33 71L49 73',white,2.8)+star(57,51,16)+'</g>'+star(76,29,9);
        break;
      case 'formula': {
        const orbit='M11 49C11 24 85 24 85 49C85 73 11 73 11 49Z';
        const arc=angle=>'<g transform="rotate('+angle+' 48 49)">'+line(orbit,dark,7.6)+line(orbit,'#6bffa3',3)+dot(23,35,5,'#e6ff90',dark,2)+'</g>';
        icon=arc(-56)+arc(48)+dot(48,48,23,'#082d4b',dark,2.4)+
          face('M33 31H63V40L58 37H44L54 47 43 58H58L63 53V65H32V61L45 48 33 35Z')+
          line('M37 34H57M38 62H54',white,2.2)+star(76,63,12)+star(19,36,8);
        break;
      }
      case 'houyi':
        icon='<g transform="rotate(-40 48 48)">'+
          line('M28 8L13 48 28 88',dark,6)+line('M28 8L13 48 28 88',white,2.7)+
          face('M25 4Q36 23 51 16L47 22Q65 29 62 48Q65 67 47 74L51 80Q36 73 25 92L26 80Q28 70 39 65Q52 60 51 48Q52 36 39 31Q28 26 26 16Z','#ffcf54')+
          line('M38 22Q54 25 57 39M57 57Q54 71 38 74',white,3.2)+
          face('M7 44H63L55 32 92 48 55 64 63 52H7Z')+
          path('M8 47H71L65 40 84 48 71 49 8 49Z',white)+
          face('M6 32L22 35 33 43 18 47ZM6 64L22 61 33 53 18 49Z',fg,2.5)+'</g>'+
          star(69,28,10)+star(53,74,7);
        break;
      case 'nezha': {
        const flame='M9 71Q17 68 14 51Q11 32 32 19L27 30Q44 10 74 10L63 17Q94 28 81 58L87 53Q83 79 56 83L65 75Q44 91 21 79L35 77Z';
        icon=face(flame)+dot(48,49,24,'#941341','#ffdb47',9)+
          line('M26 50A22 22 0 0 1 53 27M70 48A22 22 0 0 1 43 71',white,3)+
          face('M57 37Q31 30 11 55L27 51Q28 60 36 65Q34 46 57 37Z','#ff3856',2.5)+
          face('M10 77L54 33 44 28 80 15 68 52 62 42 18 84Z','#ffe09c')+
          path('M14 79L57 36 60 39 17 81Z','#e03320')+
          path('M54 28L75 20 58 36Z',white)+
          path('M75 20L66 43 60 37Z','#f15c56')+
          line('M49 35L60 46',dark,4)+star(76,18,9)+star(30,25,7);
        break;
      }
      case 'wukong':
        icon=path('M0 46Q39 50 67 83L31 66 36 76 15 51Z','#ff590c')+
          line('M4 49Q32 51 67 76M21 21Q58 18 77 52',white,4.3)+
          '<g transform="rotate(-42 48 48)">'+
          face('M39 9H57V89H39Z','#be2427')+
          path('M43 18H47V78H43Z','#ff9983')+
          face('M35 7H61V32L57 36H39L35 32ZM35 66L39 62H57L61 66V88H35Z')+
          line('M39 14H56M40 70H56',white,3)+
          line('M37 29L48 20 59 29M37 83L48 75 59 83','#9c3d11',3)+
          face('M36 34H60V40H36ZM36 58H60V64H36Z','#fff790',2.5)+'</g>'+
          path('M4 79L33 71 14 83 34 81 30 94 46 79 69 91 63 78 93 66 75 81 92 80 78 97H9Z','#fff698')+
          star(74,73,20)+star(21,24,10)+star(60,28,8);
        break;
      case 'card': {
        const paper='M32 14H64Q68 14 68 18V72Q68 76 64 76H32Q28 76 28 72V18Q28 14 32 14Z';
        const fan=(a,f)=>'<g transform="rotate('+a+' 48 68)">'+face(paper,f,4)+
          line('M33 30V20H43M63 60V70H53',white,2.5)+'</g>';
        icon=fan(-31,'#ab1832')+fan(-7,'#ed4164')+fan(18,fg)+
          '<g transform="rotate(18 48 68)">'+
          face('M48 26L62 45 48 64 34 45Z','#bb0932',2.8)+
          path('M48 30L48 58 38 45Z','#ff5570')+
          path('M35 18L39 23 35 28 31 23ZM61 62L65 67 61 72 57 67Z',dark)+'</g>'+
          path('M9 63L28 72 7 69ZM16 74L42 81 24 82Z',white)+star(76,27,10);
        break;
      }
      case 'bind': {
        const shackle='M30 47V32A18 18 0 0 1 66 32V47';
        const band='M12 23L84 76M12 76L84 23';
        icon=line(band,dark,14)+line(band,'#ff5387',9)+line(band,'#fff7e1',3)+
          line(shackle,dark,15)+line(shackle,fg,8)+line('M29 29Q32 16 47 14',white,3)+
          face('M23 37H73Q77 37 77 42V64L48 83 19 64V42Q19 37 23 37Z')+
          face('M26 44H70V61L48 75 26 61Z','#921647',2.5)+
          path('M48 47L59 58 48 70 37 58Z',white)+
          line('M27 41H65',white,2.4)+star(66,27,12)+star(20,60,7);
        break;
      }
      case 'armor':
        icon=face('M48 9L61 17 80 22Q81 64 48 84Q15 64 16 22L34 17Z')+
          face('M48 17L58 23 72 27Q71 58 48 74Q25 58 24 27L38 23Z','#932c12',2.5)+
          path('M48 20V70Q29 57 27 30Z','#ff8e08')+
          path('M48 18L57 39 68 35 60 54 48 67 36 54 28 35 40 39Z','#ffdc35',dark,2.7)+
          path('M48 27L42 44 34 41 44 54 48 49 52 54 62 41 54 44Z',white)+
          path('M48 18L68 26 55 18ZM21 27L33 61Q25 51 21 27Z',white)+star(71,23,11)+star(28,59,7);
        break;
      case 'scatter':
        icon=dot(48,48,33,'none',dark,9)+dot(48,48,33,'none','#d771ff',5)+
          path('M8 22L28 32 20 10 41 28 53 1 58 30 86 15 70 40 96 52 68 56 80 85 54 66 46 95 38 67 12 80 26 56 0 48 28 42Z','#651bc7',dark,2.5)+
          path('M16 46L39 40 30 24 45 35 52 14 55 38 72 29 61 44 83 51 58 52 69 70 52 59 46 79 42 57 25 66 36 52Z','#79faff')+
          dot(48,48,13,'#0870f6')+star(48,48,23)+star(19,28,7)+star(77,66,7);
        break;
      case 'sub': {
        const shadow='M14 61L35 39 48 33 47 27 43 23 48 23 44 17 54 19 60 13 63 18 73 15 72 20 79 21 75 27 79 32 74 33 73 40 64 39 66 46 81 39 85 45 66 57 56 52 38 70Z';
        icon='<g opacity=".66" transform="translate(-21 4)">'+path(shadow,'#fed6ff','#6a0b6e',2.2)+'</g>'+
          path(shadow,'#41094f',dark,2.6)+
          path('M22 56L39 41 53 35 51 30 62 35 41 47ZM51 20L60 17 61 22 71 20 64 26Z','#db309c')+
          line('M65 31L73 28',white,2.8)+
          path('M5 44L48 35 20 45 37 45 8 59 20 47ZM10 69L53 50 27 69Z','#ffedff')+
          face('M8 59Q4 45 18 44Q24 43 27 52Q29 47 36 48Q46 48 42 57L62 50 51 61 84 53Q80 69 68 67Q71 78 57 78L43 75Q33 89 23 75Q8 80 8 66Z',fg,2.7)+
          path('M10 61Q16 70 25 64L31 71 51 62 37 71 55 69 43 74Q36 80 27 72Q11 76 10 61Z','#fb80da')+
          line('M12 56Q14 48 21 52M29 56Q33 51 37 54M58 64L75 58',white,3.5)+
          star(54,14,8)+star(78,48,10);
        break;
      }
      case 'wind':
        icon=face('M9 35Q34 5 69 19Q90 29 73 47Q62 58 28 65L53 53Q12 62 16 43Q19 28 55 31Q34 38 37 42Q46 47 64 33Q51 18 9 35Z')+
          face('M8 61Q26 70 59 55L82 44Q73 63 48 69Q21 77 8 61Z','#adffc4',2.7)+
          face('M28 80Q50 74 69 65Q67 80 28 80Z',white,2.4)+
          path('M23 26Q56 10 74 27Q56 19 23 26ZM27 49L55 48 36 51ZM30 66L65 56 54 62Z',white)+
          star(71,40,10)+star(25,60,7);
        break;
    }
    if(byName.has(key))return emblem(key,icon,id,mode==='pad');
    if(mode==='utility'){
      const glass={hues:['#112239','#567491','#7ca5bc','#accdde','#cee6f0','#f7ffff']};
      return '<svg class="sigil etched" viewBox="0 0 96 96" aria-hidden="true" fill="none" stroke="none" stroke-linejoin="round" stroke-linecap="round">'+
        '<defs><linearGradient id="'+id+'fg" x2=".35" y2="1"><stop stop-color="#fff"/><stop offset=".44" stop-color="currentColor"/><stop offset="1" stop-color="#87aabf"/></linearGradient></defs>'+
        tintInk(icon,glass,key)+'</svg>'
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" aria-hidden="true" style="display:block;width:100%;height:100%;pointer-events:none;fill:none;stroke:none;flex:none" stroke-linejoin="round" stroke-linecap="round">'+
      '<defs><radialGradient id="'+id+'bg" cx="46%" cy="42%" r="56%"><stop stop-color="'+flare+'"/><stop offset=".58" stop-color="'+mid+'"/><stop offset="1" stop-color="'+deep+'"/></radialGradient>'+
      '<linearGradient id="'+id+'fg" x2=".38" y2="1"><stop stop-color="'+white+'"/><stop offset=".25" stop-color="'+top+'"/><stop offset="1" stop-color="'+base+'"/></linearGradient></defs>'+
      '<rect width="96" height="96" fill="'+bg+'"/>'+ray+dot(48,48,43,'none',light,1.3)+
      icon+line('M14 20Q31 0 59 6','#ffffffa6',2.8)+'</svg>';
  };
})();
