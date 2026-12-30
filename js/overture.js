'use strict';
// Eight nine-second phrases of the existing "knock" cue. Captions and camera
// use one clock even when muted, seeking, or resuming an interrupted first run.
const reels=[
 ['霞湾港','我叫陆遥，二十一岁。霞湾邮航局，第七飞行中队。','你家要是住在停火线上，给你送信的多半就是我。'],
 ['海的另一边','我们星球上有一片海，终年见不到太阳。','水手管那里叫「暗面」。我姐姐管它叫第二个家。'],
 ['天镜','以前，天上的镜子每天转一次，把霞湾的夕阳送过海峡。','第一束光落下，暗面那座叫停云的城市就开早市。'],
 ['争光战争','后来，掌管天镜的镜庭削减了沿岸各城的日照。','沿海自治联盟出兵夺镜。这场仗打了九年。'],
 ['停火日','七年前，双方在钟塔停火。那天，天镜也停了。','海峡封航。新印的海图上，停云消失了。'],
 ['最后一班邮机','我姐姐陆晴，开着最后一班邮机去了停云。','那年我十四岁。她说，晚饭给她留个煎蛋。'],
 ['留给她的位置','这七年，电话里偶尔能听见她的声音，叫我别担心。','可她从来不回答我的问题，也没回来吃过一顿饭。'],
 ['今天','我是家里第二个领到白色翼灯的人。','今天，轮到别人给我送信了。']
];
const barSeconds=9,filmLength=reels.length*barSeconds;
let reel=null;
const easeIn=x=>{const v=clamp(x,0,1);return v*v*(3-2*v);};
function film(start=0,replay=false){
  record=null;sim=false;autoRead=false;
  reel={at:clamp(start,0,filmLength-.1),paused:false,replay,index:-1};
  toScene('film',`<div class="cine"><div class="cine-location"></div><div class="cine-captions" aria-live="polite"></div>
    <div class="film-foot">
      ${square('sound',prefs.mute?'mute':'sound','声音')}
      ${btn('reelBack','上一段','back','minor')}${btn('holdReel','暂停','pause','minor')}${btn('reelNext','下一段','play','minor')}
      <div class="film-rail">${reels.map((v,i)=>btn('seek:'+i,'','','minor',false,'跳到第 '+(i+1)+' 段')).join('')}</div>
      <span id="runtime"></span>${btn('cut',replay?'返回档案':'跳过片头','skip','minor')}</div></div>`);
  setCaptions();
  audioBus.position('knock',reel.at);
}
function setCaptions(){
  const i=floor(reel.at/barSeconds);
  if(i===reel.index)return;
  reel.index=i;
  const [place,a,b]=reels[i];
  $('.cine-location').innerHTML=`<i></i> ${place}`;
  $('.cine-captions').innerHTML=`<span>${a}</span><span>${b}</span>`;
  if(!reel.replay){s.dlg={kind:'film',i:INTRO,page:i};persist();}
}
function holdReel(){
  reel.paused=!reel.paused;
  audioBus.hold(reel.paused);
  $('[data-cmd="holdReel"]').innerHTML=reel.paused?icon('play')+'继续':icon('pause')+'暂停';
}
function seekReel(i){
  if(i>=reels.length)return finishFilm();
  reel.at=max(0,i)*barSeconds+.35;
  setCaptions();
  audioBus.position('knock',reel.at);
}
function finishFilm(){
  const replay=reel.replay;
  reel=null;audioBus.hold(false);
  if(replay)return archive();
  begin({kind:'opening',i:INTRO,page:0});
}
function project(g,dt){
  if(!document.hidden&&!reel.paused)reel.at+=dt;
  if(reel.at>=filmLength){finishFilm();return;}
  setCaptions();
  const t=reel.at,i=reel.index,u=(t%barSeconds)/barSeconds;
  const captions=$('.cine-captions'),opacity=min(easeIn(u*12),easeIn((1-u)*10));
  captions.style.transform=`translateY(${(1-u)*58}px)`;
  captions.style.opacity=String(reel.paused?1:opacity);
  $('.cine-location').style.opacity=String(opacity);
  const parts=$$('.film-rail button');
  for(let j=0;j<parts.length;j++)parts[j].style.setProperty('--read',clamp(t/barSeconds-j,0,1)*100+'%');
  $('#runtime').textContent=pad(floor(t/60))+':'+pad(floor(t)%60);
  if(i===0){
    weather(g,0,t,true,t*17);
    for(let k=0;k<2;k++)g.drawImage(smallCraft(-1),round(332+79*k+u*145),round(118+19*k-19*u),35,31);
    flypast(g,t,round(-278+u*417),round(85-u*135+3*sin(t*1.6)),.78);
  }else if(i<=2)orrery(g,t,i,u);
  else if(i===3)truceChart(g,t,u);
  else if(i===4)channel(g,t,true,u);
  else if(i===5)kitchen(g,t,u);
  else if(i===6)radioDesk(g,t,u);
  else morningPost(g,t,u);
  box(g,grad(g,0,168,0,350,'#0c0b2400','#0c0b24a1','#080921f2','#08091d'),-160,168,960,288);
  const fade=min(easeIn(u*18),easeIn((1-u)*(i===7?6:18)));
  if(!reel.paused&&fade<1){g.globalAlpha=1-fade;box(g,'#07091c',-160,-96,960,552);g.globalAlpha=1;}
}
let globe=null;
function darkSea(){
  if(globe)return globe;
  const c=surface(314,314),r=seed(63),n=noiseField(r),R=150;
  for(let j=0;j<4;j++)oval(c,['#42589d40','#5d71c677','#79c6f4','#ffeacd'][j],157,157,R+5-j*1.5);
  const cache={},image=c.getImageData(0,0,314,314),pix=image.data;
  for(let y=-R;y<R;y++){
    const w=sqrt(R*R-y*y);
    for(let x=Math.ceil(-w);x<w;x++){
      const z=sqrt(max(0,1-(x*x+y*y)/R/R)),a=x*.039+z*3,b=y*.052-z*4;
      const land=n(a,b)+.44*n(a*3,b*3)+.23*n(a*6,b*7);
      const band=n(a*1.9+sin(b*.7),b*2.2)+.64*n(a*5,b*7)+.24*n(a*7,b*14);
      let lum=-x/R*.74+y/R*.23-z*.34;
      let shade=lum<-.18?0:lum<-.05?1:lum<.09?2:lum<.27?3:4;
      let color=[
        ['#12163a','#262150','#724273','#3c6497','#4aa5bf'],
        ['#201f48','#3f2958','#be5b68','#826081','#8ac2b3'],
        ['#292954','#4d3a74','#e17b73','#ffa46c','#ffdda6'],
        ['#363461','#806597','#ffab78','#ffd398','#fff2c7']
      ][band>.41?3:band>.23?2:land>.02?1:0][shade];
      if(abs(land-.04)<.045&&lum<.12&&band<.27&&r()<.19)color=r()>.6?'#ffa465':'#eb6970';
      if(z<.16)color=lum>0?z<.10?'#fffce4':'#ffc45b':z<.095?'#89d5ea':'#415598';
      const rgb=cache[color]??(cache[color]=parseInt(color.slice(1),16)),m=((y+157)*314+x+157)*4;
      pix[m]=rgb>>16;pix[m+1]=rgb>>8&255;pix[m+2]=rgb&255;pix[m+3]=255;
    }
  }
  c.putImageData(image,0,0);globe=c.canvas;return globe;
}
function mirrorWing(g,x,y,t,size,turn){
  g.save();g.translate(round(x),round(y));g.scale(size,size);g.rotate(-.32);
  const rim='#171231',brass='#af6354',gold='#ffc16b',lit='#fff9cc';
  for(let side of [-1,1]){
    g.save();g.scale(side,1);
    box(g,rim,0,-4,91,9);box(g,gold,0,-3,90,2);
    for(let j=0;j<3;j++){
      g.save();g.translate(22+23*j,0);
      g.transform(1,0,cos(turn)*.32,.19+.81*abs(sin(turn+j*.08)),0,0);
      box(g,rim,-12,-41,25,83);box(g,brass,-11,-40,23,80);
      box(g,lit,-11,-40,21,1);box(g,gold,-12,-39,1,76);
      for(let m=-2;m<2;m++){
        const v=m*19;
        box(g,rim,-10,v,20,18);
        box(g,grad(g,0,v,0,v+17,'#3a3473','#8375ce','#ffba88'),-9,v,18,16);
        poly(g,'#ffcb9f91',-8,v,4,v,-5,v+16,-8,v+16);
        line(g,lit,-9,v+15,8,v+15);
        if(sin(turn+m*.12+j*.16)>.92)box(g,'#fffac39c',-9,v,18,16);
      }
      g.restore();
    }
    box(g,rim,81,-18,7,37);box(g,gold,83,-16,2,31);box(g,lit,85,-18,2,5);
    g.restore();
  }
  for(let [r,c] of [[14,rim],[12,brass],[10,gold],[9,rim],[7,'#6180b9'],[4,'#fff4a3']])oval(g,c,0,0,r);
  box(g,lit,0,-27,1,18);
  twinkle(g,0,-27,2+sin(t*3),gold);g.restore();
}
function orrery(g,t,i,u){
  const r=seed(882);
  box(g,grad(g,0,-30,0,383,'#070b25','#211c46','#563355'),-160,-96,960,552);
  for(let j=0;j<780;j++){
    let x=r(-160,800)-u*11,y=r(-90,395);
    if(j%47===0)twinkle(g,x,y,1+sin(t*1.6+j),'#aaa1f0');
    else box(g,['#796da4','#e0c1c8','#483e7c','#5d568d'][j%4],x,y);
  }
  const k=i===1?1.02+.31*u:1.98+u*.26,X=i===1?327+25*u:556+u*12,Y=i===1?178+u*33:349+u*25;
  glow(g,'#a15ade',X,Y,k*194,.36);
  const sunX=i===1?X-125-90*u:56,sunY=i===1?Y-65:115-u*9;
  glow(g,'#ff7f3f',sunX,sunY,144,.83);oval(g,'#fff1ad',sunX,sunY,27);
  g.drawImage(darkSea(),round(X-157*k),round(Y-157*k),round(314*k),round(314*k));
  glow(g,'#ff9a56',sunX,sunY,83,.77);
  box(g,grad(g,0,sunY-1,520,sunY,'#ffb78000','#ffaa795a','#ffaa7900'),0,sunY,520,2);
  if(i===1){
    for(let j=0;j<3;j++)mirrorWing(g,215+125*j-u*57,69+j*12+sin(j+u*4)*19,t,.22,.47+j*.21+u);
  }else{
    for(let j=3;j>=0;j--){
      let x=260+j*117+u*28,y=110-j*20+sin(u*pi)*18+j*j,turn=-.58+u*3.4-j*.22;
      const light=easeIn((u-.23-j*.09)*5);
      if(light){
        poly(g,'#ffdd7d30',sunX,sunY,x,y-12,x,y+16);
        g.globalAlpha=light;
        poly(g,'#ffbb633d',x-29,y,x+32,y-10,x+169,260,x+109,278);
        line(g,'#fff2aca8',x,y,x+139,272,2);glow(g,'#ffb85d',x+141,259,90,.66);
        g.globalAlpha=1;
      }
      mirrorWing(g,x,y,t,1.12-j*.22,turn);
      glow(g,'#f9a057',x,y,74,light*.54);
      if(light>.4)twinkle(g,x,y,8*light);
    }
  }
}

function channel(g,t,storm,u){
  const pale='#fff5b3',amber='#ffa45b',n='#191630',r=seed(8714);
  weather(g,storm?5:0,t,true,t*3);
  const light=storm?1-easeIn(u*2.2):easeIn(u*2.4);
  box(g,storm?'#100f36a3':'#44234c4a',-160,-90,960,530);
  if(!storm){
    poly(g,'#ffefa24f',288,-96,315,-96,579,188,377,188);
    poly(g,'#fffdae54',289,-96,301,-96,478,197,432,197);
  }
  for(let j=0;j<52;j++){
    const x=360+j*5,h=r(14,68)*sin(j*.061),y=187-h;
    box(g,storm?'#191637':'#66325e',x,y,8,h+5);
    if(j%7===0)box(g,n,x+2,y-13,2,17);
    for(let k=y+3;k<180;k+=6)if(r()<.6*light)box(g,pale,x+1,k,4,2);
  }
  box(g,grad(g,0,183,0,345,...(storm?['#42436a','#17203d','#0e1024']:['#f49f66','#8d486e','#281e48'])),-160,183,960,270);
  for(let j=0;j<310;j++){
    const y=r(184,290),x=r(-160,800)+6*sin(t*1.42+y);
    box(g,x>360&&x<570&&j%4===0&&light>.5?pale:j%3?'#e2b6b648':'#54426b9e',x,y,r(3,26),1);
  }
  for(let j=-3;j<4;j++){
    const x=320+j*121;
    box(g,n,x-4,168,8,42);box(g,'#4f355c',x-3,170,3,36);
    for(let k=0;k<121;k+=2){
      const h=168+sin(k/121*pi)*24;
      box(g,n,x+k,h,3,2);
      if(k%8===0)box(g,n,x+k,h,1,202-h);
    }
    if(light>.12)box(g,amber,x-5,166,10,3);
  }
  box(g,n,-160,201,960,4);
  for(let side of [-1,1]){
    g.save();g.translate(320,0);g.scale(side,1);
    let off=storm?0:8*u;
    g.translate(round(off),0);
    for(let x of [217,361,460]){
      box(g,n,x-18,101,37,145);box(g,'#453056',x-14,104,17,136);
      poly(g,n,x-29,104,x,49,x+28,104);box(g,n,x-2,30,4,41);
      for(let j=0;j<6;j++)box(g,'#90607a',x-17,117+j*20,35,2);
      if(x===217){
        for(let [rad,col] of [[17,n],[15,'#b66761'],[12,'#30233d']])oval(g,col,x,102,rad);
        line(g,pale,x,102,x,93);line(g,pale,x,102,x-6,108,2);
      }
      for(let j=0;j<4;j++)box(g,n,x+9+j*11,162+j*11,18,83);
      twinkle(g,x,30,3+sin(t*4),'#ff8360');
    }
    if(storm){
      for(let j=0;j<5;j++){
        let x=200-easeIn(u*2.4-.15)*200;
        box(g,n,x,133+j*19,217-x,5);
        box(g,'#714662',x,133+j*19,217-x,1);
        box(g,n,x,116,10,123);
        box(g,'#ff7853',x,124+j*19,10,2);
      }
    }
    g.restore();
  }
  if(!storm){
    for(let j=0;j<3;j++){
      const x=-36+u*732-j*76,y=169-u*103+12*j;
      line(g,'#fff2c196',x-115,y+16,x,y);
      g.drawImage(smallCraft(-1),round(x-23),round(y-20),44,40);
    }
  }else{
    rainVeil(g,t,380);
    if(u>.47&&u<.95){glow(g,'#ff5146',320,152,109,.55);twinkle(g,320,151,4,'#ffb476');}
  }
}
function homeWindow(g,t,night){
  weather(g,night?5:0,t,true,t*.6);
  const n='#171329',rim='#553146';
  if(night){box(g,'#16153789',-160,-96,960,552);rainVeil(g,t);}
  for(let x of [-160,48,177,307,437,567,702]){
    box(g,n,x,-96,13,350);box(g,rim,x+11,-96,3,350);
  }
  for(let y of [18,194]){box(g,n,-160,y,960,16);box(g,rim,-160,y+2,960,3);}
  box(g,grad(g,0,175,0,320,'#4a2640','#211730','#16142d'),-160,204,960,252);
  box(g,'#b15d47',-160,203,960,3);
  for(let j=0;j<76;j++)box(g,'#e1855330',j*233%933-160,209+j*19%116,25+j%61,1);
  for(let s of [-1,1]){
    g.save();g.translate(320,0);g.scale(s,1);
    box(g,n,273,-97,213,375);
    for(let j=0;j<7;j++)poly(g,['#43203e','#6d354a','#371f3c'][j%3],175+j*14,-96,268+j*17,-96,303+j*11,216,248+9*j+8*sin(t*1.9+j*.2),191);
    g.restore();
  }
}
function kitchen(g,t,u,morning=false){
  homeWindow(g,t,!morning);
  const n='#100f24',w='#ffd597';
  // Vacant chair, its mail jacket and the fastening pin still on the collar.
  for(let x of [314,408])box(g,n,x,112,12,93);
  for(let y of [113,138,163]){box(g,n,310,y,115,15);box(g,'#5a3144',314,y,107,2);}
  poly(g,'#2b2447',333,109,359,105,391,119,416,193,371,190,359,141,334,129,318,147);
  poly(g,'#ac454b',339,113,359,105,376,116,352,122,324,167,332,133);
  box(g,w,350,112,6,6);
  for(let i=0;i<2;i++){
    const x=i?383:225,y=i?222:236;
    oval(g,n,x+6,y+4,57,12);oval(g,'#a87263',x,y,54,10);
    oval(g,w,x,y-3,54,9);oval(g,'#81525a',x,y-3,43,6);
    if(i===1||morning){
      for(let [dx,dy] of [[-12,-2],[12,-4],[2,0]])oval(g,'#fff3c8',x+dx,y+dy-5,21,6);
      oval(g,'#e1702c',x+1,y-11,11,6);oval(g,'#ffb434',x,y-13,10,5);box(g,'#fff4b8',x-4,y-16,5,2);
      for(let j=0;j<20;j++){
        let v=(j*11+t*12)%55;box(g,'#fff3bf55',x+sin(v*.22+t)*4+j%15-8,204-v,2,3);
      }
    }
  }
  const x=246+sin(t*1.35)*4;
  line(g,n,242,-96,x,54,4);box(g,n,x-7,47,15,16);
  poly(g,n,x-39,84,x-9,56,x+9,56,x+39,84);
  oval(g,w,x,83,39,4);oval(g,'#fffbed',x,86,10,6);
  glow(g,'#fc793f',x,87,89,.72);
  poly(g,'#ff9a4928',x-34,86,x+36,86,463,234,119,234);
  glow(g,'#ffba5e',365,207,122,.25);
  box(g,'#0a0b28',-160,0,15,230);
}
function radioDesk(g,t,u){
  homeWindow(g,t,true);
  box(g,'#170f25a0',-160,-96,960,552);
  const n='#131329',d='#322b48',m='#635063',a='#cf8060',l='#ffe4a0',c='#7ff5d4';
  g.save();g.translate(318,151);g.scale(1+u*.11,1+u*.11);
  box(g,n,-119,-42,238,102);box(g,m,-115,-42,230,94);box(g,d,-112,-38,224,85);
  box(g,a,-108,-39,216,2);box(g,n,-100,-27,138,57);box(g,'#164156',-97,-24,132,51);
  for(let i=0;i<11;i++)box(g,'#276069',-93+i*12,-24,1,51);
  for(let i=0;i<5;i++)box(g,'#276069',-97,-19+i*10,132);
  const amp=.18+.82*max(0,sin(t*5)*.4+.6*sin(t*2.64));
  for(let j=0;j<126;j++){
    let v=j+t*43;
    let h=round(1+amp*abs(sin(v*7.1)+sin(v*.9))*10*(.6+.4*sin(v*.32)));
    box(g,c,-94+j,2-h,1,h*2);
  }
  glow(g,c,-32,0,61,.33);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
    let x=50+j*19,y=-21+i*13;
    box(g,n,x,y,15,11);box(g,'#b58a7f',x,y,14,8);box(g,l,x,y,14,1);
  }
  box(g,n,-112,-70,223,15);box(g,m,-110,-69,218,6);box(g,a,-108,-70,210);
  for(let j of [-1,1]){
    box(g,n,-24+j*88,-69,48,28);box(g,d,-22+j*88,-68,44,21);box(g,m,-19+j*88,-68,41,6);
    box(g,a,-20+j*88,-68,39,2);
  }
  for(let j=0;j<24;j++)oval(g,n,-123-j*2+cos(j*pi)*3,-57+j*5,7,5);
  lettering(g,'LU  QING',-86,-20,c);box(g,'#ff604e',-96,36,8,3);
  glow(g,'#ff6945',-94,38,12,.78);g.restore();
}
function morningPost(g,t,u){
  homeWindow(g,t,false);
  const n='#181329',r=seed(1377);
  poly(g,'#ffde8644',-133,-96,109,-96,472,294,148,279);
  for(let k=0;k<2;k++){
    const a=easeIn((u-k*.33)*4),x=k?365:257,y=k?170:145;
    g.save();g.translate(x+round((1-a)*(k?470:-470)),y);g.rotate(k?.12:-.14);
    box(g,n,-107,-59,226,130);box(g,k?'#ffd19a':'#b9c2c7',-112,-63,226,128);
    for(let j=0;j<2;j++){
      const col=k?'#b46a52':'#697d99';
      line(g,col,j?112:-111,-62,j?11:-12,12,2);
      line(g,col,j?112:-111,61,j?43:-43,-9,1);
    }
    box(g,k?'#ffebbb':'#dde6da',-110,-62,222,3);
    if(k){
      for(let [v,col] of [[18,'#9a3e3c'],[15,'#d95543'],[12,'#af3942']])oval(g,col,1,8,v);
      poly(g,'#ffe196',-9,4,2,9,13,2,3,15,-6,12);
      box(g,'#ffe7ab',71,-55,31,34);box(g,'#bd6360',74,-52,25,28);
      for(let j=0;j<16;j++)box(g,'#ffd7a0',74+j,-39+sin(tau*j/16)*4,2,2);
      lettering(g,'17:00',41,-22,'#873942');glow(g,'#ffc486',-7,0,90,.37);
    }else{
      box(g,'#3a4368',-101,-50,62,14);lettering(g,'OFFICIAL',-94,-46,'#cbdcde');
      for(let j=0;j<25;j++)box(g,n,-100+3*j,36,1+j%2,13);
    }
    g.restore();
  }
  for(let j=0;j<74;j++)box(g,'#fff6c580',r(-70,680)+sin(t+j)*15,(j*55+t*6)%281,2,1);
}
