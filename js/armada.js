'use strict';
// Each pair of outlines is a single articulated half of the mechanical frame.
const machines=[
 [[-6,12,-26,42,-57,62,64,62,34,39,22,9],[-22,9,-34,29,-68,44,-55,26,-34,15,-4,0]],
 [[-69,1,-58,17,-32,34,76,34,78,3],[-47,33,-8,45,70,44,56,32]],
 [[-24,6,-15,36,-32,75,15,54,63,16,69,5],[-5,19,-14,58,30,43,52,22]],
 [[-8,3,27,24,19,55,-27,76,-1,43,-6,23],[14,4,62,30,81,63,25,39,9,19]],
 [[-38,2,-29,44,8,62,48,50,65,20,61,1],[-20,26,-7,43,28,46,43,32,43,7,16,6]],
 [[-75,3,-51,26,20,26,45,42,83,42,76,3],[-19,21,1,58,39,58,52,38,79,36,61,23]],
 [[-17,5,-34,63,-24,75,-4,60,8,25,29,74,47,76,60,12],[2,11,28,49,47,39,71,64,59,18]],
 [[-13,11,22,47,-33,80,-10,48,-32,27,-23,10],[5,5,57,32,54,43,14,69,39,35,-2,15]],
 [[-4,1,-59,59,-55,71,61,71,58,59,4,1],[-37,52,0,12,39,52,18,61,-18,61]],
 [[-20,5,-16,47,-26,68,25,68,13,44,23,3],[-49,3,-41,22,-8,34,13,35,54,23,68,8,36,10]],
 [[-49,0,-42,29,-23,53,6,61,24,49,30,12],[-6,9,31,27,46,50,72,47,37,55,16,36,-12,24]],
 [[-57,4,-42,49,-17,74,22,62,59,5],[-17,8,22,56,63,49,76,14,45,10]],
 [[-4,6,19,42,61,42,36,22,22,6],[-76,37,-71,68,-2,60,35,45,19,31,-49,42]]
];
function makeFrame(k){
  const key='arm'+k;
  if(sprites.has(key))return sprites.get(key);
  const [outer,inner]=machines[k-7],c=bossColors[k],deep='#12112e',dark='#302847',pl=tint(c,'#445683',.52),lt=tint(c,'#ffffe3',.66);
  const a=surface(180,170),b=surface(180,170);
  a.translate(90,85);b.translate(90,85);
  function plate(g,points,d=pl){
    let x=0,y=0;
    points.forEach((v,j)=>j%2?y+=v*2/points.length:x+=v*2/points.length);
    for(let [scale,col,dy] of [[1,deep,0],[.95,dark,0],[.85,d,0],[.7,dark,1],[.57,deep,2],[.35,c,1],[.26,lt,0]])
      poly(g,col,...points.map((v,i)=>round(mix(i%2?y+dy:x,v,scale))));
    let r=seed(74*k);
    for(let j=0;j<points.length;j+=2){
      let j2=(j+2)%points.length;
      line(g,j<3?lt:d,points[j],points[j+1],points[j2],points[j2+1]);
      for(let t=.18;t<.91;t+=.27){
        const X=mix(x,mix(points[j],points[j2],t),.79),Y=mix(y,mix(points[j+1],points[j2+1],t),.79);
        box(g,deep,X-1,Y-1,3,3);box(g,r()>.6?lt:d,X,Y,2,1);
      }
    }
  }
  plate(a,outer);plate(a,inner,tint(c,'#765088',.36));
  if(k===7||k===15)for(let j=-5;j<=5;j++){box(a,deep,j*10-2,60,5,6);box(a,lt,j*10-1,60,2,4);}
  if(k===8||k===12)for(let j=0;j<5;j++){
    box(a,deep,-30+j*20,15,17,10);box(a,lt,-28+j*20,16,13,2);box(a,c,-28+j*20,20,8,2);
    if(k===8){oval(a,deep,-18+j*19,36,8);oval(a,pl,-18+j*19,36,6);oval(a,dark,-18+j*19,36,4);}
  }
  if(k===10||k===14)for(let i=0;i<3;i++){
    let x=-32+i*13,y=27+i*8;
    line(a,deep,x,y,x-47,y+16,6);line(a,lt,x,y,x-46,y+16,2);oval(a,c,x,y,5);oval(a,deep,x,y,3);
  }
  if(k===13)for(let i=0;i<4;i++)plate(a,[i*20-37,20,i*20-43,51,i*20-33,79-i%2*18,i*20-28,48],i%2?'#ff5f99':'#49c6ec');
if(k===16){
    box(a,deep,-27,48,54,14);box(a,lt,-25,50,49,7);
    for(let i=-2;i<3;i++)box(a,pl,i*10-2,48,3,13);
    plate(a,[-31,62,0,81,31,62],pl);
  }
  if(k===17){
    for(let j=0;j<3;j++){
      for(let x=0;x<58;x++){
        let y=24+8*j+sin(x/9+j)*14+x*.33;
        box(a,deep,x+20,y-1,3,6);box(a,c,x+20,y,2,2);
      }
      for(let r=9;r>0;r--)oval(a,[deep,pl,lt,c][r%4],-34+j*13,26+j*10,r);
    }
  }
  if(k===18){
    for(let x of [-19,33]){
      const y=x<0?42:34,R=x<0?29:23;
      for(let r=R;r>0;r--)oval(a,r===R?deep:r===R-2?lt:r>R-5?pl:r<7?c:dark,x,y,r);
      for(let u=0;u<6;u++){let v=u*pi/3;oval(a,deep,x+R*.53*cos(v),y+R*.53*sin(v),5);}
    }
    for(let i=0;i<7;i++){box(a,deep,-23+i*6,63-i,5,5);box(a,lt,-22+i*6,64-i,2,2);}
  }
  if(k===19){
    box(a,deep,-74,28,14,51);box(a,lt,-72,30,4,47);box(a,c,-68,33,5,40);
    for(let j=0;j<6;j++)box(a,pl,-70,36+6*j,4,3);
    plate(a,[-60,34,-17,44,-43,71,-59,70],lt);
  }
  // Central chassis, brass rails and reactor.
  for(let j of [-1,1]){
    b.save();b.scale(1,j);
    plate(b,[-43,2,-23,17,3,30,42,22,58,4,33,1]);
    for(let x of [-3,33]){
      box(b,deep,x,6,24,12);box(b,pl,x+1,7,21,4);box(b,lt,x+1,7,19);
      for(let u=0;u<4;u++)box(b,c,x+3+4*u,13,2,2);
    }
    if(k===8||k===12||k===10)plate(b,[-79,0,-60,11,-22,19,-3,1]);
    b.restore();
  }
  for(let [r,col] of [[25,deep],[23,pl],[20,dark],[17,deep],[13,lt],[11,c],[8,deep],[6,c],[3,'#ffffed']])oval(b,col,-7,0,r);
  for(let j=0;j<18;j++){let t=j*tau/18;box(b,j%3===0?lt:deep,-8+cos(t)*20,-2+sin(t)*20,3,4);}
  const imgs=[outlined(a.canvas),outlined(b.canvas)];sprites.set(key,imgs);return imgs;
}
function guardian(g,e,t){
  const k=e.stage,c=bossColors[k],[wing,body]=makeFrame(k);
  g.save();g.translate(round(e.x),round(e.y));
  if(e.flash>0)g.filter='brightness(190%)';
  if(k===15)g.rotate(Math.round(t/4)*pi+clamp((t%4-3.55)*7,0,pi));
  for(let side of [-1,1]){
    g.save();g.scale(1,side);
    if(k===9||k===10||k===14)g.rotate(.16*sin(t*4));
    if(k===17)g.rotate(.13*cos(3*t+side));
    if(k===19)g.translate(-12-14*sin(4*t+side),2);
    let offset=k===11?(e.armor?-9:10):sin(t*2)*3;
    g.drawImage(wing,-90,round(-85+offset));g.restore();
    box(g,c,43,side*11-2,22+sin(53*t)*3,4);
  }
  if(k===18)for(let s of [-1,1]){
    for(let j=0;j<6;j++){
      let a=t*2+j*pi/3;box(g,'#fff4c6',-20+cos(a)*21,s*(42+sin(a)*21+sin(t*2)*3),3,3);
    }
  }
  g.drawImage(body,-90,-85);
  glow(g,c,-7,0,33,.46+sin(t*8)*.23);
  for(let j=0;j<8;j++)box(g,'#ffffeb',-8+cos(j*pi/4+t)*16,sin(j*pi/4+t)*16,2,2);
  if(e.armor&&!e.breached)for(let i=-20;i<=20;i++)box(g,'#8dfcff',-cos(i*.058)*47,sin(i*.058)*54,2,4);
  g.restore();
}
function interceptor(g,k,c){
  const ink='#16132c',white='#fff7de',metal='#818db3';
  for(let s of [-1,1]){
    g.save();g.scale(1,s);
    const points=[
      [-13,0,-8,9,13,16,5,9,11,2],
      [-15,0,-15,11,-4,16,12,13,16,6,9,0],
      [-14,0,-18,12,-11,16,5,4,14,11,16,5,9,0],
      [-9,0,3,21,8,5,19,13,10,0],
      [-21,0,-13,6,0,4,13,17,20,16,11,0],
      [-14,0,-4,16,16,6,16,0],
      [-18,0,1,19,19,0]
    ][k-8];
    poly(g,ink,...points);poly(g,c,...points.map(x=>x*.87));poly(g,ink,...points.map(x=>x*.61));
    box(g,s<0?white:metal,-8,2,14,2);box(g,c,6,4,6);
    if(k===9||k===14)box(g,white,-5,10,8,2);
    g.restore();
  }
  oval(g,ink,-5,0,5);oval(g,c,-5,0,4);oval(g,white,-6,-1,2);
}
function pattern(a,e,dt){
  const {stage:k,age:t}=e,hard=+(e.hp<=e.max/2),p=a.p;
  const tempo=k===8?1.5:k===12?.63:.9;
  const y=k===8?175+Math.sign(sin(t*tempo))*80:169+sin(t*tempo)*(k===12?58:87);
  e.y=mix(e.y,y,min(1,dt*4.8));e.x=mix(e.x,493+26*cos(t*1.2),dt*3);
  e.armor=k===11&&t%5<2.3;
  if(a.index===INTRO){
    if(t>3&&!e.alarm){e.alarm=true;sfx('warn');a.laser(e,173,320,1.72);a.say(1,'把弹射索给我！快！');}
    if(t>4.9)a.end(false);
  }
  if((e.fire-=dt)>0)return;
  const n=e.turn++,aim=atan2(p.y-e.y,p.x-e.x),shot=(angle,count,step,speed,kind=0)=>a.fan(e,angle,count,step,speed,kind);
  e.fire=([1.34,.94,1.2,1.51,1.38,1.07,1.18,1.45,1.36][k-7]-.14*hard)*(a.dif===0?1.23:1);
  if(k===7){
    if(n%2){shot(aim,5+2*hard,.18,143);return;}
    a.laser(e,p.y,25,1.08);
    for(let j=0;j<16+hard*6;j++)a.bullet(p.x,p.y,j*tau/(16+hard*6),92,4);
  }
  if(k===8){
    const safe=(n*2+floor(n/4))%5;
    for(let j=0;j<5;j++)if(j!==safe)a.fan({x:e.x-47,y:52+59*j},pi,hard?3:2,.026,110+12*hard);
    if(n%3===1)shot(aim,3,.24,131);
  }
  if(k===9){shot(pi,7+hard*2,.14,149,3);shot(aim,3,.14,103);}
  if(k===10){
    for(let j of [-1,1])a.laser(e,p.y+48*j,hard?39:22,1.04);
    shot(aim,4,.33,141);if(hard)shot(pi,3,.5,91,1);
  }
  if(k===11){
    if(e.armor){shot(aim,4+hard,.29,114,2);a.laser(e,p.y,22);}
    else{shot(pi,9,.15,82);shot(aim,3,.24,135);}
  }
  if(k===12){
    if(n%4===3){for(let j=0;j<2+hard;j++)a.spawn([8,3,11][j],j,3,70+j*96,541);a.laser(e,p.y,36);}
    else{for(let j of [-1,1])a.fan({x:e.x-52,y:e.y+j*36},aim,3+hard,.14,126+n%3*14);if(hard)shot(pi,2,.51,84,1);}
  }
  if(k===13){shot(aim,5+hard*2,.26,114,n%2?2:3);shot(pi+cos(n)*.4,5,.14,126);}
  if(k===14){
    if(n%2===0){a.gate(n/2%2);shot(aim,3+hard*2,.14,106);}
    else for(let j=0;j<18+hard*4;j++)a.bullet(e.x,e.y,j*tau/(18+4*hard)+t,99);
  }
  if(k===15){
    for(let j=0;j<8+3*hard;j++)a.bullet(e.x,e.y,pi+(j-4)*.145+sin(t)*.23,120+j*6,5);
    if(n%2)shot(aim,5,.23,85);
  }
}


// Act transitions. These events happen in the live fight, so the pilot keeps control.
const breakMessages={
  9:['又是那道光！跟我的蓝灯走，我把闸门撑开。','这次我们过来了。船长，你在哪儿？'],
  19:['别打舰桥！是民用信号，我去拆掉两座炮台。','甲板底下还有好几层，下面……有窗户？'],
  29:['陆遥，看那些窗口！让他们看见你的翼灯。','收到十六万份请求。代签员，请回答。']
};
function crossing(a,e,dt){
  const i=a.index,p=a.p;
  if(!isBreak(i))return false;
  if(!e.intermission&&e.hp<e.max*.6){
    e.intermission=1;e.eventTime=0;
    a.beams=[];a.bullets=[];e.fire=2.1;sfx('warn');
    a.say(i===19?5:1,breakMessages[i][0],4.4);
    e.anchor=clamp(340-p.y,83,259);
    if(i===9){
      // The same wall that sank the aeroplane in the opening now has a safe lane.
      const y=e.anchor,w=41;
      a.beams.push({x:670,y:(y-w)/2,w:y-w,age:0,pre:2.85,life:3.78},
        {x:670,y:(360+y+w)/2,w:360-y-w,age:0,pre:2.85,life:3.78});
    }
    if(i===19){
      for(let j of [-1,1]){
        a.spawn(6,0,1,171+j*88,431);
        const u=a.enemies[a.enemies.length-1];
        u.mount=j;u.hp=u.max=e.max*.067;u.r=21;u.fire=1;
      }
    }
    if(i===29){
      a.torches=0;
      for(let j=0;j<5;j++)a.items.push({x:323+j*94,y:155+sin(j*1.8)*84,phase:j,k:'wick',v:126});
      audioBusIfLive('knock');
    }
  }
  if(e.intermission!==1)return false;
  e.eventTime+=dt;const t=e.eventTime;
  e.x=mix(e.x,516,dt*3.2);e.y=mix(e.y,174,dt*3.1);
  if(i===9&&t>3.75&&abs(p.y-e.anchor)<43&&!e.gateSafe){
    e.gateSafe=true;a.charge(28);a.label(p.x,p.y-20,'SAFE +28','#9dfffd',1.3);
  }
  const clear=i===9?t>4:i===19?t>9||!a.enemies.some(z=>z.mount&&!z.dead):t>6;
  if(clear){
    e.intermission=2;
    if(i===19){
      for(let z of a.enemies)if(z.mount&&!z.dead){a.fan(z,pi,5,.21,126);z.dead=true;}
    }
    if(i===29){
      audioBusIfLive('bell');
      if(a.torches){
        e.hp-=min(e.hp*.35,.032*a.torches*e.max);a.flash=.24;
        for(let j=0;j<8;j++)a.links.push({x:0,y:j*45,X:e.x,Y:e.y,ttl:.7});
        a.boom(e.x,e.y,'#fff99c',43);
      }
    }
    a.say(i===19?2:i===9?1:6,breakMessages[i][1],3.5);
    e.fire=.3;return true;
  }
  return true;
}
function audioBusIfLive(track){if(typeof audioBus!=='undefined')audioBus.track(track);}
function drawCrossing(g,a){
  const e=a.boss;if(a.done||e?.intermission!==1)return;
  const t=e.eventTime;
  if(a.index===9){
    for(let j=0;j<52;j++){
      const x=(640+j*13-t*70%640)%640;
      for(let v of [-1,1])box(g,'#9affff',x,e.anchor+v*37,8,2);
    }
    for(let x=60;x<480;x+=81){
      let u=x+sin(t*3)*6;
      for(let j of [-1,1])line(g,'#acfffc',u,e.anchor+j*10,u+9,e.anchor,3);
    }
  }else if(a.index===19){
    for(let z of a.enemies)if(z.mount){
      line(g,'#db653e',e.x,e.y,z.x,z.y,4);
      line(g,'#ffcc74',e.x,e.y,z.x,z.y,1);
      for(let j=0;j<35;j++)box(g,'#ffca54',z.x+cos(j*tau/35)*25,z.y+sin(j*tau/35)*25,3,2);
    }
  }else{
    for(let j=0;j<200;j++){
      const x=j*127%638,y=244+floor(j/50)*13;
      box(g,j%5<a.torches?'#fff0b3':'#655480',x,y,5,7);
      if(j%5<a.torches)glow(g,'#ffb85d',x+2,y+3,10,.46);
    }
  }
  // The central core is shielded while the transmission is in progress.
  for(let j=0;j<81;j++)box(g,'#baeaff',e.x+cos(t+j*tau/81)*51,e.y+sin(t+j*tau/81)*56,2,2);
}
function batteryAI(a,e,dt){
  e.y=170+e.mount*(87+sin(e.age*1.4)*16);e.x=421-10*sin(e.age*2);
  if((e.fire-=dt)>0)return;
  e.fire=1.66;a.laser(e,e.y,13,.97);
  a.fan(e,atan2(a.p.y-e.y,a.p.x-e.x),3,.21,109);
}
function droneAI(a,e,dt){
  const {k,age:t,phase}=e,p=a.p;
  if(k===9)e.armor=t%4<1.75;
  if(k===11)e.rot=t*3;
  const speed=k===8&&t>2.1?205:k===12&&t>2?174:k===14&&e.x<480&&t<6?14:e.v;
  e.x-=speed*dt;
  e.y=clamp(e.y0+sin(phase+t*[2,1.5,3,4,2,1,1.6][k-8])*[55,21,31,61,15,32,85][k-8],41,308);
  if((e.fire-=dt)>0||e.x>610||e.x<p.x)return;
  let aim=atan2(p.y-e.y,p.x-e.x);
  if(k===8)a.fan(e,aim,2,.25,137);
  if(k===9)a.fan(e,aim,3,.25,83,2);
  if(k===10)a.fan(e,pi,4,.24,130,3);
  if(k===11)for(let j=0;j<7;j++)a.bullet(e.x,e.y,t+j*tau/7,86);
  if(k===12)a.laser(e,e.y,12,.97);
  if(k===14){a.fan(e,aim,5,.16,146,5);a.bullet(e.x,e.y,aim,96,1);}
  e.fire=k===11?1.53:2.33;
}


function drawEscort(g,a){
  for(let b of a.links){
    let x=b.x,y=b.y;
    for(let i=1;i<=8;i++){
      let u=mix(b.x,b.X,i/8),v=mix(b.y,b.Y,i/8)+(i<8?sin(i*43+a.t*83)*7:0);
      line(g,'#417dff',x,y,u,v,3);line(g,'#d1faff',x+1,y+1,u+1,v+1);
      x=u;y=v;
    }
  }
  const e=a.carrier;if(!e||a.done)return;
  g.save();g.translate(round(e.x),round(e.y));
  g.globalAlpha=e.ifr&&floor(a.t*13)%2?.5:1;
  poly(g,'#181b39',-24,-10,-4,-10,6,-17,15,-17,19,-8,28,-4,24,8,-16,10,-25,3);
  poly(g,'#e3dcd4',-21,-8,1,-8,9,-15,13,-15,17,-6,26,-3,21,4,-17,5);
  box(g,'#3894a1',-22,-2,42,5);for(let i=0;i<5;i++)box(g,'#16203b',-19+7*i,-7,5,4);
  line(g,'#5efbef',9,-12,14,-7,2);box(g,'#ffa822',-29,-3,7,5);
  box(g,'#100d28',-22,14,44,5);box(g,near(a.p,e,70)?'#79ff87':'#5fffe6',-21,15,42*e.hp/e.max,3);g.restore();
}
function rescueIcon(g,i,t){
  g.save();g.translate(round(i.x),round(i.y));glow(g,'#5eeeff',0,0,25,.46);
  if(i.k==='ring'){
    for(let j=0;j<76;j++){let a=j*tau/76+t*2;box(g,j%19<4?'#fffadf':'#61fafd',cos(a)*18,sin(a)*24,2,2);}
    for(let j of [-1,1])line(g,'#caffff',-4,7*j,4,0,2);
  }else{
    oval(g,'#22243f',0,0,10,14);oval(g,'#fff9ef',0,0,8,12);oval(g,'#43aaca',0,-4,6,5);
    box(g,'#fc5d5c',-1,2,3,8);box(g,'#fc5d5c',-4,5,9,2);
    for(let j of [-1,1])line(g,'#90ffff',6*j,-23+sin(t*4)*2,0,-17+sin(t*4)*2,2);
  }
  g.restore();
}
// A looping second plane carries route-specific silhouettes between the port and the pilot.
const vistas=new Map();
const silhouettes=['dock','rail','tower','float','buoy','arch','crane','wind','tower','clock','rail','mirror','stack','cross','arch','crane','tree','furnace','stack','deck','buoy','ring','cross','rail','dock','stack','awning','clock','deck','mirror','wind'];
function landscape(i){
  if(vistas.has(i))return vistas.get(i);
  const g=surface(1080,430),r=seed(57+i*2191),p=skies[skiesAt(i)],k=silhouettes[i],dark=p[12],mid=p[10],hi=p[7],shine=p[8];
  const B=(...a)=>box(g,...a),L=(...a)=>line(g,...a),P=(...a)=>poly(g,...a);
  function wheel(x,y,d,num,col){
    for(let j=0;j<num;j++){
      let c=cos(j*tau/num),s=sin(j*tau/num),u=cos((j+1)*tau/num),v=sin((j+1)*tau/num);
      L(col,x+d*c,y+d*s,x+d*u,y+d*v,4);if(j%3===0)L(col,x+d*c,y+d*s,x+d*.58*c,y+d*.58*s,2);
      B(hi,x+d*c,y+d*s,2,2);
    }
  }
  for(let j=0;j<4;j++){
    g.save();g.translate(130+270*j,round(r(283,345)));
    const h=round(r(50,112));
    if(['tower','cross','stack','furnace'].includes(k)){
      for(let v=-2;v<=2;v++){
        let y=abs(v)*26-h,x=v*24;B(dark,x-11,y,24,221);B(mid,x-11,y,4,191);B(shine,x-13,y,24);
        for(let m=0;m<10;m++)for(let n=0;n<3;n++)B(r()<.28?hi:mid,x-5+n*5,y+5+8*m,3,3);
      }
      if(k==='cross'){B(shine,-6,-h-32,13,43);B(shine,-21,-h-17,43,12);}
      if(k==='tower'){B(dark,-1,-h-47,3,48);B(hi,-2,-h-46,5,3);B(dark,-18,-h-18,37,13);B(hi,-12,-h-16,24,8);}
      if(k==='furnace')for(let a of [-1,1]){B(dark,a*37,-h-38,19,100);B('#ffb461',a*37,-h-39,19,3);glow(g,'#ff6016',a*37+10,-h-40,30,.6);}
    }else if(k==='rail'||k==='deck'||k==='dock'||k==='crane'){
      B(dark,-135,-13,270,17);B(mid,-135,-13,270,3);
      for(let u=-131;u<131;u+=32){L(mid,u,23,u+27,-8,4);B(dark,u,-21,2,90);B(hi,u,-21,2,2);}
      if(k==='rail'){P(dark,-128,-16,-110,-41,95,-41,120,-15);for(let u=-103;u<106;u+=13)B(hi,u,-36,9,12);}
      else {B(dark,-10,-h,19,h);L(mid,-67,-h,94,-h,8);L(dark,-66,-h,-5,-h-28,3);L(dark,-5,-h-28,91,-h,3);L(dark,71,-h,71,-47);B(dark,55,-48,32,13);}
    }else if(['mirror','arch','clock','ring'].includes(k)){
      let d=k==='mirror'?81:62;
      wheel(0,-55,d,36,dark);wheel(0,-55,d-10,36,mid);
      if(k==='clock'){L(dark,0,-55,-6,-92,4);L(dark,0,-55,35,-45,3);oval(g,hi,0,-55,5);}
      if(k==='mirror')P(shine,0,-124,14,-44,0,-14,-14,-44);
      if(k!=='ring')for(let u of [-1,1])B(dark,u*(d-16)-9,-32,19,170);
    }else if(k==='tree'||k==='awning'){
      for(let u=-102;u<108;u+=50){
        const y=r(-62,-13);B(dark,u,y,7,150);
        if(k==='tree'){for(let z=0;z<5;z++)oval(g,z<3?dark:mid,u+r(-18,19),y+r(-28,6),r(14,26));}
        else P(zebra(u),u-28,y+14,u-10,y,u+10,y,u+27,y+14);
        B(hi,u-7,y+6,5,9);
      }
    }else{
      const float=k==='float'||k==='buoy';
      B(dark,-4,-h,8,220);B(mid,-5,-h,2,h);
      if(float){oval(g,dark,0,-h,22,13);B(hi,-18,-h-4,36,5);L(mid,-52,-h+8,52,-h+8,3);}
      else for(let m=0;m<3;m++){let a=m*tau/3+j;P(mid,0,-h,cos(a)*73,-h+sin(a)*73,cos(a+.37)*41,-h+sin(a+.37)*41);}
      oval(g,shine,0,-h,4);
    }
    g.restore();
  }
  function zebra(u){return u%100===-2?'#df6842':mid;}
  vistas.set(i,g.canvas);return g.canvas;
}
function routeWeather(g,i,t,speed=0){
  weather(g,skiesAt(i),t,false,speed);
  if(i>INTRO)i=[0,2,5,18,13,16,25,20][i-INTRO];
  const x=-160-round((speed*.69+t*1.5)%1080);
  g.globalAlpha=.56;g.drawImage(landscape(i),x,0);g.drawImage(landscape(i),x+1080,0);g.globalAlpha=1;
  const filter=['#ffd7830d','#48b8ef20','#21398549','#d990a721','#60dbc722','#cdb9fb17','#ff623822','#ffef7d29','#6da5f92c','#c9365528','#6a64df24','#7cf4ff1d','#893ab527','#046d8830','#9ccaff12','#305bac24','#b6ebff33','#ff673922','#03074f36','#d95a4828','#05052247','#1e387d33','#91ffff20','#ffb03228','#c179ee28','#7d405d30','#ff699734','#fadc8928','#c73c2722','#fff28617','#41356344'];
  box(g,filter[i],-160,-100,960,560);
  if([2,3,9,13,16,20,28,30].includes(i)){
    const snow=[13,16,20].includes(i);
    for(let j=0;j<120;j++){
      let x=(j*239-(t*32+speed*.83)%960+960)%960-160,y=(j*91+t*(snow?25:218)*(1+j%3*.23))%490-82;
      line(g,snow?'#dcf7ff9c':'#cef0ff55',x,y,x-(snow?1:4),y+(snow?1:9));
    }
  }
}
