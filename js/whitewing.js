'use strict';
// In the evacuation, the red target is a separate gun pod. The airframe,
// parachute and friendly aircraft never enter the damageable target list.
function interceptFlight(b,w){
  if(w===2)b.say(3,'先看机腹！青鹭三号有人，打掉挂炮就够了。',4.1);
  if(w!==3)return;
  b.airman=null;
  b.spawn(2,0,1,119,645);
  const pod=b.enemies.at(-1);
  Object.assign(pod,{gunpod:true,r:13,fire:1.48,hp:164,max:164});
  b.lark={pod,at:b.t,ejected:false};
  b.say(0,'我看见她了。她一直在拍舱盖……',3.1);
}
function ejection(b,e){
  if(!b.lark||b.lark.ejected||b.done)return;
  const x=clamp(e.x-29,210,544),y=clamp(e.y-25,77,226);
  e.dead=true;b.lark.ejected=true;b.lark.at=b.t;
  b.lark.x=x;b.lark.y=y;
  b.boom(e.x,e.y,'#ffbb75',14);
  b.items.push({k:'chute',x,y,phase:0,v:x/9.8});
  b.say(1,'金色降落伞！靠近接人，或守住车队让渡船接。',4.7);
  b.airman='relay';
}
function guideGunpod(b,e,dt){
  e.x=mix(e.x,464,dt*1.25);e.y=138+sin(e.age*1.6)*64;
  if(e.age>6.1){ejection(b,e);return;}
  if((e.fire-=dt)<=0){
    b.fan(e,atan2(b.p.y-e.y,b.p.x-e.x),3,.28,117);e.fire=1.68;
  }
}
function escortAnswer(b,w){
  if(w!==3)return;
  b.say(0,'别去够舵，看我两翼的白灯。跟着我，先活下来。',4);
  b.wingAt=b.t;
  const p=b.p;
  if(b.airman==='rescue'){
    p.shield=min(b.cfg.shield,p.shield+32);
    b.label(p.x,p.y-24,'03 / SHIELD +32','#76effe',1.5);
  }else{
    p.hp=min(b.cfg.hp,p.hp+28);
    b.label(p.x,p.y-24,'FERRY / REPAIR +28','#a1ffb2',1.5);
  }
  p.ifr=max(p.ifr,1.5);b.bullets=[];
  b.pulses.push({x:p.x,y:p.y,t:0,r:92,k:3});
}
function drawLark(g,x,y,t,mirror=false){
  g.save();g.translate(round(x),round(y));
  if(mirror)g.scale(-1,1);
  poly(g,'#161935',-16,1,8,-19,20,-19,16,-5,28,-6,26,7,4,6,-1,11,-10,10);
  poly(g,'#659ec4',-12,1,8,-17,18,-17,12,0,18,5,-2,8);
  poly(g,'#e6f3ff',-32,1,-17,-4,-8,-8,4,-8,14,-3,24,-5,24,4,-7,7);
  poly(g,'#222044',-20,-2,-9,-9,1,-9,-6,-2);
  poly(g,'#ffb869',-17,-4,-9,-8,-2,-8,-8,-4);
  poly(g,'#33558b',-4,0,20,-2,16,5,-6,6);
  box(g,'#8ffcff',24,-1,9+sin(t*24)*3,3);waveCrest(g,6,2,.22);
  if(sin(t*6)>0)twinkle(g,13,-17,2,'#ffe998');
  g.restore();
}
function paintGunpod(g,e,t){
  drawLark(g,e.x,e.y-15,t);
  const x=round(e.x),y=round(e.y);
  box(g,'#2c2242',x-13,y-9,26,15);box(g,'#c15336',x-10,y-7,21,11);
  box(g,'#ffcf76',x-15,y-4,22,4);
  for(const d of [-1,1]){
    box(g,'#ff6a60',x+d*19,y-9,2,19);box(g,'#ffd391',x+d*19-(d>0?6:0),y+9,8,2);
  }
  lettering(g,'03',x+24,y-5,'#ffeaaf',2);
  box(g,'#201e33',x-15,y+16,32,4);box(g,'#ffc47a',x-14,y+17,30*e.hp/e.max,2);
}
function paintChute(g,v,t){
  const x=round(v.x),y=round(v.y),ink='#231535',gold='#ffd547';
  glow(g,'#ffe374',x,y,34+4*sin(t*4),.42);
  for(let j=0;j<20;j++){
    const a=t*1.2+j*tau/20;
    box(g,'#fff9c8',x+26*cos(a),y+26*sin(a),2,2);
  }
  for(let d of [-1,0,1]){
    line(g,ink,x+d*17,y-7,x+1,y+9,2);line(g,'#fffadd',x+d*17,y-7,x+1,y+9);
  }
  for(let j=-18;j<=18;j++){
    const height=round(sqrt(324-j*j)*.78);
    box(g,ink,x+j,y-7-height,1,height+2);
    if(abs(j)<17)box(g,abs(j)<6?'#fffbda':gold,x+j,y-6-height,1,height);
  }
  oval(g,ink,x,y+8,6);box(g,gold,x-4,y+6,9,3);box(g,'#3d5585',x-4,y+12,9,6);
  box(g,ink,x-5,y+16,4,4);box(g,ink,x+2,y+16,4,4);
  twinkle(g,x+12,y-18,3);
}
function drawRescueWing(g,b){
  const t=b.t;
  if(b.lark?.ejected){
    const {x,y,at}=b.lark,age=t-at;
    if(age<2){
      const X=x-age*320,Y=y+age*age*126;
      drawLark(g,X,Y,t);
      for(let i=0;i<8;i++)box(g,'#ff9147',X+19+i*7,Y-4-i*i*.23+sin(i+t*12)*4,6-i/2,3);
    }
  }
  if(b.wingAt){
    const age=t-b.wingAt;
    if(age>3.8)return;
    const x=age*210-64,y=242-143*easeIn(age/3.8);
    drawLark(g,x,y,t,true);
    for(let i=0;i<32;i++)box(g,'#fff6cf9a',x-i*4-15,y+i*i*.02,2,1);
    lettering(g,'03',x-8,y+15,'#fffad9',2);
  }
}
