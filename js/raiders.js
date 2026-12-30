'use strict';
const raiders=[
 ['补缀蜂','绿线为邻机修复。先点掉十字机，或以电弧沿线击穿。','#66ffb5'],
 ['折扇卫','蓝盾挡住正面火力。趁收盾开炮，或用凿岩矛破甲再追击。','#67cfff'],
 ['棘雷','闪光后向四周爆开两轮。在远处趁它闪烁时击碎。','#ff9c39'],
 ['裁缝','粉色虚线锁定后连射三发。等准星变实，再向侧面冲刺。','#ff72aa'],
 ['雾笛','紫色干扰圈内蜂群弹失去追踪。改用直射，或贴近打扇形弹。','#c793ff'],
 ['钩隼','黄线预告俯冲。护航时专盯运输艇，抢在俯冲前击落。','#ffdb55']
];
const devices=[
 ['反应装甲','机体降到 40% 时修复 36 点，每场一次。'],
 ['碎甲钉','击中装甲时保留 80% 伤害，击穿蓝盾。'],
 ['清道脉冲','冲刺时抹除身边 56 像素内的敌弹。'],
 ['远距绞盘','扩大信标、救生舱和邮袋的回收范围。']
];
const bonusNames=['','接通信标 3 枚','击落 25 架','运输艇余量 60%','救出 3 人','最高连击 6','找回 2 袋信','擦弹 6 次'];
function bonusStatus(b){
  const val=[0,b.signals,b.kills,b.carrier?floor(b.carrier.hp/b.carrier.max*100):0,b.saved,b.maxCombo,b.mail,b.graze][b.side],
    goal=[0,3,25,60,3,6,2,6][b.side];
  return {earned:val>=goal,label:['','信标','击落','护航','救援','连击','邮袋','擦弹'][b.side]+' '+val+'/'+goal+(b.side===3?'%':'')};
}
function outfit(b,s){
  const id=b.side=max(0,b.index-INTRO),c=b.cfg;
  b.device=s.device||0;
  if(!id)return;
  const alt=s.arc[id].picks[1]===1;
  if(s.arc[id].picks[0]!==wishes[id])c.shield+=25;
  if(id===1){if(alt)c.duration+=2;else c.sweep=true;}
  if(id===2){if(alt)c.pods+=2;else c.shield+=55;}
  if(id===3){if(alt)c.winch=true;else b.carrier.max=b.carrier.hp+=120;}
  if(id===4){if(alt)c.medic=true;else c.magnet=213;}
  if(id===5){if(alt)c.dash*=.5;else c.backup=true;}
  if(id===6){if(alt)c.start=100;else c.hook=true;}
  if(id===7){if(alt)c.wind=true;else c.foot=true;}
}
function raiderArt(g,k,c){
  const d='#191934',n='#393661',m='#7673a3',w='#fff7da',u='#c6e9ef';
  const P=(col,...v)=>poly(g,col,...v),B=(col,...v)=>box(g,col,...v),E=(col,...v)=>oval(g,col,...v);
  for(let s of [1,-1]){
    g.save();g.scale(1,s);
    if(k===15){
      P(n,-9,2,3,7,17,6,10,12,1,15,-5,11);P(c,-7,6,3,9,14,7,4,12,-4,11);
      B(w,-5,8,5,2);B(m,8,2,7,3);B(d,-5,2,9,4);
    }else if(k===16){
      P(n,-12,0,-12,8,-2,19,13,14,4,5,1,0);P(m,-10,4,-3,16,10,13,-1,8);
      P(u,-10,5,-4,15,5,14,-3,12);B(c,-13,1,3,10);B(w,-13,4,2,4);B(c,-9,11,3,4);
    }else if(k===17){
      for(let j=0;j<4;j++){g.rotate(pi/4);P(m,-4,7,0,19,4,7);B(c,-1,13,3,5);B(w,-1,16,2,2);}
    }else if(k===18){
      P(n,-7,1,9,14,14,13,8,4,20,1);P(c,1,2,10,11,11,9,6,4,10,1);
      B(u,-22,2,18,2);B(n,-17,4,17,2);B(c,-23,1,4,4);B(w,-22,2,2,1);
    }else if(k===19){
      P(m,-9,3,1,14,11,18,4,9,10,4);P(u,-6,5,1,11,6,13,2,8);B(c,9,13,3,6);
      P(c,-12,1,-13,7,-4,16,-10,7,-9,1);B(w,-13,2,2,4);B(d,2,4,6,4);
    }else{
      P(n,-7,0,14,3,20,13,11,9,5,16,-18,7,-5,8);
      P(c,-12,9,0,9,13,4,5,14);B(w,0,9,4,2);B(m,8,5,9,2);B(u,11,5,6);
    }
    g.restore();
  }
  if(k===18||k===20){P(m,-20,0,-4,-6,8,-3,15,0,4,5,-5,5);P(w,-18,0,-4,-4,6,-3,-4,0);}
  E(d,0,0,k===16?12:9,8);E(m,-1,0,7,6);E(n,0,1,7,5);E(c,-2,0,5,k===18?2:4);
  if(k===15){B(c,-8,-2,13,5);B(c,-4,-6,5,13);B(w,-3,-4,3,9);B(w,-6,-1,9,3);}
  else {B(w,-5,-2,4,2);B(d,2,-2,2,6);B(c,6,-2,2,4);}
}
function raiderAI(a,e,dt){
  const {k,age:t}=e,p=a.p;
  e.fire-=dt;
  if(k===17){
    e.rot=t*1.6;e.x-=e.v*dt;e.y=e.y0+sin(t*2)*13;
    if(!e.fuse&&(e.x<354||near(p,e,137)))e.fuse=1.25;
    if(e.fuse&&(e.fuse-=dt)<=0){
      for(let i=0;i<10;i++)a.bullet(e.x,e.y,t+i*tau/10,93,0,12);
      if(e.second){e.dead=true;a.boom(e.x,e.y,foeColors[k]);}
      else{e.second=true;e.fuse=.41;}
    }
    return;
  }
  if(k===20&&e.dive){
    e.x+=e.dx*dt;e.y+=e.dy*dt;
    if(e.y<18||e.y>334)e.dead=true;
    if(a.carrier&&!e.dead&&near(a.carrier,e,26)){
      a.carrier.hp-=15*a.factor;e.dead=true;a.boom(e.x,e.y);
      if(a.carrier.hp<=0)a.end(false);
    }
    return;
  }
  e.x-=dt*(e.x<510&&t<5.8?12:e.v);
  if(!e.lock)e.y=clamp(e.y0+sin(t*1.9+e.phase)*(k===16?18:43),45,305);
  if(k===16)e.armor=t%3.4<2.13;
  if(k===15){
    e.pair=null;
    for(const f of a.enemies){
      if(f===e||f.k===15||f.dead||f.hp>=f.max||!near(e,f,192))continue;
      f.hp=min(f.max,f.hp+f.max*dt*.27);e.pair=f;break;
    }
  }
  if(e.x>609||e.x<60||e.fire>0)return;
  if(k===18||k===20){
    if(!e.lock){
      const target=(k===20&&a.carrier)||p;
      e.lock={x:target.x,y:target.y};e.fire=k===18?1.18:1.42;return;
    }
    const aim=atan2(e.lock.y-e.y,min(-50,e.lock.x-e.x));
    if(k===20){
      e.dive=true;e.dx=cos(aim)*325;e.dy=sin(aim)*325;
      a.fan(e,aim,2,.32,101);return;
    }
    for(let j=0;j<3;j++)a.bullet(e.x,e.y,aim,215+j*62,0,16);
    e.lock=null;e.fire=1.76;return;
  }
  if(e.x<p.x)return;
  a.fan(e,atan2(p.y-e.y,p.x-e.x),k===15?2:4,.22,106,k===19?5:0);
  e.fire=k===16?1.83:2.27;
}
function raiderFX(g,e){
  const {x,y,k,age:t}=e,c=foeColors[k];
  if(e.pair&&!e.pair.dead){
    line(g,c,x,y,e.pair.x,e.pair.y);
    for(let j=0;j<4;j++){
      let u=(t*1.3+j/4)%1,X=x+(e.pair.x-x)*u,Y=y+(e.pair.y-y)*u;
      box(g,'#e0ffcf',X-2,Y,5);box(g,'#e0ffcf',X,Y-2,1,5);
    }
  }
  if(k===19||e.fuse||e.armor&&!e.breached){
    let r=k===19?153:e.fuse?17+e.fuse*13:22,count=k===19?68:24;
    for(let j=0;j<count;j++){
      let a=t+j*tau/count;
      if(e.armor&&cos(a)>-.57)continue;
      box(g,j%3?c+'c0':'#fff7d1',x+cos(a)*r,y+sin(a)*r,2,2);
    }
    if(e.fuse||k===19)glow(g,c,x,y,e.fuse?30:137,.12+(1+sin(t*17))*.085);
  }
  if(e.lock&&!e.dive){
    const dx=min(-50,e.lock.x-x),dy=e.lock.y-y;
    for(let j=0;j<65;j++){
      let u=j/64;
      box(g,e.fire<.34?'#ffffaf':c,x+dx*u,y+dy*u,e.fire<.34?6:3,2);
    }
    for(let j of [-1,1]){
      box(g,c,e.lock.x+j*12,e.lock.y-5,2,11);
      box(g,c,e.lock.x-5,e.lock.y+j*12,11,2);
    }
  }
}

// Four guardians from the companion flights. Their cycles are tied to the job.
function contractPattern(a,e,dt){
  const {stage:k,age:t}=e,hard=Number(e.hp<e.max*.5),p=a.p;
  const wave=k===16?.58:k===18?.96:.73;
  e.y=mix(e.y,170+sin(t*wave)*77,dt*5);
  e.x=mix(e.x,494+cos(t*1.3)*28,dt*3);
  if((e.fire-=dt)>0)return;
  const n=e.turn++,aim=atan2(p.y-e.y,p.x-e.x);
  e.fire=([1.67,1.61,1.53,1.34][k-16]-hard*.16)*(a.dif===0?1.22:1);
  if(k===16){
    let gap=2+round(1.68*sin(n*pi*.6));
    if(n%3===1)a.items.push({k:'ring',x:e.x,y:56+gap*59,v:103,phase:0});
    for(let j=0;j<5;j++)if(j!==gap)a.laser(e,56+j*59,hard?37:27,1.15);
    if(n%2)a.fan(e,aim,3,.23,110,0);
  }
  if(k===17){
    if(n%2===0){
      a.spawn(17,0,1,clamp(p.y+sin(t)*35,55,287),450);
      if(hard)a.spawn(17,0,1,340-p.y,540);
    }else{
      a.items.push({k:'pod',x:e.x,y:e.y,v:78,phase:0});
      for(let j of [-1,1])a.fan({x:e.x,y:e.y+j*45},aim+j*.28,3+hard,.22,122,3);
    }
  }
  if(k===18){
    for(let j=-4-hard;j<=4+hard;j++){
      a.bullet(e.x-12,e.y,aim+j*.143,232,0,12);
      a.bullets.at(-1).rewind=true;
    }
    a.fan(e,aim,hard?4:3,.38,132,0);
    a.flash=.08;
  }
  if(k===19){
    if(n%2===0){
      e.print=clamp(p.y,55,280);
      a.laser(e,e.print,42,1.13);a.fan(e,aim,4+hard,.22,110,5);
    }else{
      a.laser(e,p.y,26,.89);
      for(let j of [-1,1])a.fan({x:e.x-70,y:e.print+j*40},aim,4+hard,.21,125,0);
    }
  }
}
