'use strict';
// One auxiliary mount. A volley owns its reload time, even after a switch.
const auxTypes=[
  {key:'Z',name:'双燕弹',at:0,cost:0,color:'#84f4b8',period:1.08,hint:'双弹分头追击',info:'两发导弹分头追击，优先清理靠近战机的敌人。雾笛会干扰制导。'},
  {key:'X',name:'凿岩矛',at:2,cost:360,color:'#ffb15b',period:1.64,hint:'贯穿 · 破甲两秒',info:'沿机头贯穿一列敌人。装甲命中后失效两秒，趁机集中主炮火力。'},
  {key:'C',name:'霜花雷',at:5,cost:600,color:'#70ebff',period:1.85,hint:'范围爆破减速',info:'向前投雷，接敌或到达射程时爆炸。附近敌弹减速，适合密集编队。'},
  {key:'V',name:'回光环',at:8,cost:860,color:'#f6a2f9',period:1.52,hint:'截三弹并反击',info:'拦截身边至多三发敌弹，每拦一发追加一道反击光束。无法拦截激光。'}
];
const auxKeys=auxTypes.map(z=>'Key'+z.key);
const auxCost=(i,lv)=>lv?160+60*i+165*(lv-1):auxTypes[i].cost;
const auxHint=(i,passed)=>passed<auxTypes[i].at?'通关 '+pad(auxTypes[i].at)+' 获图纸':'研发 '+auxTypes[i].cost+' CR';
// The original save never sold auxiliary equipment. Honour the mounts already
// reached on that voyage without charging the pilot for them a second time.
function mountLevels(pilot){
  return auxTypes.map((z,i)=>pilot.passed<z.at?0:
    clamp(Math.floor(Number(pilot.mounts?.[i])||0),i?0:1,7));
}
function researchAux(pilot,i){
  const spec=auxTypes[i],lv=pilot.mounts[i];
  if(!spec||pilot.passed<spec.at||lv>=7)return false;
  const amount=auxCost(i,lv);
  if(pilot.money<amount)return false;
  pilot.money-=amount;pilot.mounts[i]++;
  return true;
}
let practiceAux=0;
const auxReady=e=>!e.dead&&e.intermission!==1&&e.x>-12&&e.x<655;
function armAux(b,n){
  if(b.done||b.paused||!auxTypes[n]||n===b.aux)return;
  if(!b.mounts[n]){toast(auxTypes[n].name+'　·　'+auxHint(n,b.completed));return;}
  b.aux=n;sfx('move');
}
function launchAux(b){
  const p=b.p,k=b.aux,spec=auxTypes[k];
  if(!b.mounts[k])return;
  const targets=b.enemies.filter(auxReady).sort((a,c)=>distance(a,p)-distance(c,p));
  const capt=k===3?b.bullets.filter(v=>!v.dead&&near(v,p,86)).sort((a,c)=>distance(a,p)-distance(c,p)).slice(0,3):[];
  if(!targets.length&&!capt.length)return;
  b.auxSpan=spec.period*(p.boost?.76:1);
  b.auxWait=b.auxSpan;
  const strength=b.cfg.damage*(1+.12*(b.mounts[k]-1))*(p.boost?1.3:1);
  function shot(x,y,a,speed,d,target){
    b.shots.push({aux:k,x,y,a,v:speed,d:d*strength,target,age:0,hit:k===1?new Set():null});
  }
  if(k===0){
    for(let i=0;i<2;i++){
      const sign=2*i-1,e=targets[i%targets.length];
      shot(p.x-4,p.y+7*sign,atan2(e.y-p.y,e.x-p.x)+sign*.57,304,7.2*b.cfg.seek,e);
    }
  }else if(k===1){
    shot(p.x+12,p.y,0,563,32);
    b.particle(p.x+19,p.y,45,0,.13,spec.color,-1);
  }else if(k===2){
    // Close enemies can be hit even when the pilot is near the right wall.
    shot(p.x+8,p.y,0,246,24);
  }else{
    for(const v of capt){
      v.dead=true;
      b.particle(v.x,v.y,0,0,.2,spec.color,-1);
      b.links.push({x:v.x,y:v.y,X:p.x,Y:p.y,ttl:.14});
    }
    if(capt.length)b.bullets=b.bullets.filter(v=>!v.dead);
    b.pulses.push({x:p.x,y:p.y,t:0,r:86,k});
    for(let j=0;j<=capt.length;j++){
      const e=targets[j%max(1,targets.length)];
      shot(p.x,p.y+(j-capt.length/2)*6,e?atan2(e.y-p.y,e.x-p.x):0,520,j?6:7);
    }
  }
  sfx(['auxFly','auxPike','auxIce','auxGuard'][k]);
}
function auxDamage(b,q,e){
  const color=auxTypes[q.aux].color,breach=q.aux===1;
  if(breach&&e.armor){
    e.breached=2;
    b.label(e.x-8,e.y-e.r-12,'BREAK',color,.64);
  }
  const d=q.d*(e.armor&&!e.breached?(b.device===1?.8:.19):1);
  e.hp-=d;e.flash=.067;
  b.particle(e.x-e.r,e.y,-60,-12,.22,color,5);
  if(!e.boss||breach||q.aux===2)b.label(e.x,e.y+e.r+5,String(round(d)),color,.48);
  if(e.hp<=0)b.kill(e);
}
function stepAux(b,q,dt){
  if(q.aux===0&&!b.enemies.some(e=>!e.dead&&e.k===19&&near(e,q,153))){
    if(!q.target||!auxReady(q.target)||!b.enemies.includes(q.target))
      q.target=b.enemies.filter(auxReady).sort((a,c)=>distance(a,q)-distance(c,q))[0];
    const e=q.target;
    if(e){
      const a=atan2(e.y-q.y,e.x-q.x)-q.a;
      q.a+=clamp(atan2(sin(a),cos(a)),-dt*9,dt*9);
    }
  }
  q.x+=dt*q.v*cos(q.a);q.y+=dt*q.v*sin(q.a);
  if(q.aux===2){
    if(q.age<1.45&&q.x<626&&!b.enemies.some(e=>auxReady(e)&&near(q,e,e.r+19)))return;
    q.dead=true;b.pulses.push({x:q.x,y:q.y,t:0,r:83,k:2});
    for(const v of b.bullets)if(near(q,v,83))v.frost=1.65;
    for(const e of b.enemies){
      if(auxReady(e)&&near(e,q,83+e.r))auxDamage(b,q,e);
      if(b.done)break;
    }
    return;
  }
  for(const e of b.enemies){
    if(!auxReady(e)||q.hit?.has(e)||!near(e,q,e.r+5))continue;
    auxDamage(b,q,e);
    if(!q.hit||b.done){q.dead=true;return;}
    q.hit.add(e);
  }
}
function paintAuxRound(g,q,t){
  const c=auxTypes[q.aux].color;
  g.save();g.translate(round(q.x),round(q.y));g.rotate(q.a);
  if(q.aux===0){
    poly(g,c+'85',-20,0,-4,-2,-4,3);
    poly(g,'#122141',-6,-4,7,0,-6,4,-3,0);
    box(g,c,-6,-2,7,5);box(g,'#f5fff5',-4,-1,9,3);box(g,c,5,0,2);
  }else if(q.aux===1){
    poly(g,c+'66',-78,0,-6,-4,13,0,-6,5);
    for(let y of [-2,2])box(g,c,-32,y,34,1);
    poly(g,c,-8,-6,12,0,-8,6,-2,0);
    box(g,'#fff7bf',-27,-1,35,3);
  }else if(q.aux===2){
    glow(g,c,0,0,19,.42);g.rotate(5*t);
    for(let j=0;j<6;j++){g.rotate(tau/6);box(g,c,1,-1,9,2);box(g,'#efffff',7,-2,2,4);}
    oval(g,'#175897',0,0,5);oval(g,c,0,0,3);box(g,'#fff',-1,-1,3,3);
  }else{
    poly(g,c+'6f',-33,0,-3,-3,4,0,-3,3);
    box(g,c,-15,-1,19,3);box(g,'#fff9ff',-12,0,16);
  }
  g.restore();
}
function paintAuxFields(g,b){
  for(const v of b.pulses){
    const a=v.t/.37,d=v.r*(1-(1-a)**3),c=auxTypes[v.k].color;
    g.globalAlpha=1-a;
    for(let i=0;i<106;i++){
      const w=i*tau/106,x=v.x+cos(w)*d,y=v.y+sin(w)*d;
      if(i%3)box(g,c,x,y,2,2);
      if(i%9===0)line(g,c,x,y,v.x+.66*d*cos(w-.1),v.y+.66*d*sin(w-.1));
    }
    g.globalAlpha=1;
  }
  if(b.aux===3&&!b.done){
    for(let j=0;j<3;j++){
      const w=j*tau/3+b.t*3;
      for(let i=0;i<8;i++)box(g,b.auxWait?'#d292fb85':'#ffb5fc',b.p.x+cos(w+i*.063)*25,b.p.y+sin(w+i*.063)*25,2,2);
    }
  }
}
