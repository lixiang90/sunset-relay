'use strict';
// Simulation units are pixels and seconds. Hit tests run at a fixed 120 Hz.
const guns=[
 ['脉冲炮','双线高速连射，适合中距离点杀。','#69eaff',0],
 ['扇形弹','五路扩散弹，贴近目标时威力极大。','#ffb74c',0],
 ['贯星矛','强光束贯穿整排敌机和碎岩。','#eaa6ff',420],
 ['蜂群弹','自动追踪目标，从侧翼绕过火线。','#93f6ad',620],
 ['回旋刃','穿透后折返，沿原路造成二次伤害。','#65fff1',850],
 ['焰尾雷','命中时爆炸，伤及周围的敌人。','#ff8360',1100],
 ['电弧枪','命中后跳跃，连锁攻击周围三架敌机。','#8fb8ff',1450],
 ['潮汐翼','双轨波动弹，发射时抵消近身敌弹。','#f7a2cf',1850]
];
const issuedGuns=[1,1,0,0,0,0,0,0];
function nextGun(levels,current){
  for(let step=1;step<=levels.length;step++){
    const n=(current+step)%levels.length;
    if(levels[n])return n;
  }
  return 0;
}
const abilities=[
 ['射击','全武器伤害 +8%'],['直觉','暴击率 +4%'],['机动','航速 +5% · 冲刺冷却 −0.12 秒'],['共鸣','过载充能效率 +15%']
];
const parts=[
 ['复合装甲','机体耐久 +28'],['相位屏障','护盾容量 +14'],['循环冷却','护盾每秒回复 +2'],['僚机挂架','侧翼追加一轮追击弹']
];
const difficulties=['悠游','标准','王牌'];
const rankColor={S:'#ffda79',A:'#86fdec',B:'#90ceff',C:'#e8b3f8'};
function loadout(s){
    const [a,b,c,d]=s.skills,[h,j,k,l]=s.parts,v=s.route;
    const has=(i,n)=>v[i]===n?1:0,friend=i=>s.bond[i]>=3&&aboard(i,s.passed)?1:0;
    return {
      hp:110+h*28+has(4,0)*20+has(17,0)*25+friend(3)*25,
      shield:42+j*14+has(0,0)*12+has(10,1)*8+has(19,0)*15+has(27,1)*15+friend(1)*14,
      regen:4+k*2+has(4,1),speed:181*(1+c*.05)+has(2,0)*8,dash:max(.48,1.85-c*.12-has(14,1)*.2),
      damage:1+a*.08+has(0,1)*.06+has(15,1)*.05+has(25,0)*.06+friend(2)*.10,
      crit:.06+b*.04+has(8,0)*.03+has(11,0)*.04+has(17,1)*.04+friend(5)*.08,
      charge:1+d*.15+has(14,0)*.15+has(21,0)*.15+friend(7)*.30,
      start:25+has(6,0)*10+friend(6)*25,repair:26+has(10,0)*12+has(22,0)*10+friend(4)*18,
      pods:l,seek:1+has(19,1)*.3,levels:s.guns.slice(),duration:5+has(25,1),magnet:has(13,0)?132:72
    };
  }
const foeColors=['#fa5870','#ff9a3c','#b784ff','#56d3cf','#f05b42','#c09680','#ffe282','#ea518e','#ffb941','#ff796c','#61edfe','#ffa4c0','#a997ff','#f99854','#e0f7ff',...raiders.map(r=>r[2])];
const bossColors=['#ff5350','#38dbec','#f27cff','#96ed91','#ff7a24','#e5efff','#ffcc4c','#ffb74e','#57e6dd','#8e8aff','#f6e2d8','#8de770','#ff8754','#ed84ff','#ff6359','#6fbbff','#62f5dd','#ff719e','#eed361','#fa794b'];
const sprites=new Map();
function outlined(img,color='#09091f'){
  let g=surface(img.width,img.height);
  for(let [x,y] of [[0,1],[1,0],[-1,0],[0,-1]])g.drawImage(img,x,y);
  g.globalCompositeOperation='source-in';box(g,color,0,0,img.width,img.height);
  g.globalCompositeOperation='source-over';g.drawImage(img,0,0);return g.canvas;
}
function smallCraft(k){
  if(sprites.has(k))return sprites.get(k);
  const g=surface(52,48);g.translate(26,24);
  let c=foeColors[k],d='#222039',m='#55547b',l='#adb0d2',w='#fff9da',f='#ecf6fc',n='#100d22';
  const P=(col,...v)=>poly(g,col,...v),B=(col,...v)=>box(g,col,...v),E=(col,...v)=>oval(g,col,...v);
  if(k>=15)raiderArt(g,k,c);
  else if(k>=8)interceptor(g,k,c);
  else if(k===-1){
    P(l,-12,-1,-21,-12,-12,-11,7,-4,19,0,1,5,-12,6,-18,4);
    P(f,-11,-3,-20,-11,-11,-10,6,-4,-1,2);
    P('#ee433f',-21,-12,-13,-11,-8,-8,-17,-8);B(n,-17,0,16,4);
    P(m,-13,1,-20,12,-10,11,9,3,23,-1,-1,-2);
    P(f,-10,1,-17,10,-9,10,12,1,23,-1,5,-4,-6,-2);
    P('#e83a3e',-15,7,-6,7,-10,11,-18,11);P('#ff4232',13,-2,23,-1,15,2,8,2);
    P(d,-7,-2,2,-6,8,-6,14,-2,6,0,-1,0);P('#47eeff',-2,-3,4,-6,8,-5,11,-3,3,-2);
    B(w,3,-5,5);B('#ed4134',-14,-5,10,2);
    for(let y of [-4,3]){B(m,-17,y,11,3);B(d,-15,y+2,10);B('#8ffcff',-18,y,3,3);B(w,-14,y,6);}
  }else if(k===5){
    const r=seed(185);
    E('#313052',0,0,13,12);
    for(let i=0;i<16;i++){
      let a=i*2.4,u=sin(a)*11,v=cos(a)*11;
      P(i%3===0?'#584661':m,u-5,v-3,u+1,v-6,u+6,v+2,u-4,v+6);
      P(i%3===0?c:l,u-5,v-3,u+1,v-6,u+4,v-2,u,v-3,u-4,v+1);
      B(d,u,v,r(1,4),r(1,3));
    }
  }else{
    for(let j of [-1,1]){
      g.save();g.scale(1,j);
      if(k===0||k===1){
        P(m,-11,0,-5,7,k===1?6:13,k===1?15:10,5,3,10,0);
        P(c,-10,0,-6,5,11,10,2,4);P(w,-8,2,-6,5,3,7);
        if(k===1){P(c,-5,5,5,14,1,5);B(d,-11,6,13,3);B(l,-10,6,9);}
      }else if(k===2||k===7){
        P(c,-8,1,-11,15,0,11,10,17,5,5,14,0);P(l,-8,4,-9,12,-2,8,6,13,2,4);
        B(d,-12,4,15,5);B(m,-13,5,12,2);B(w,-13,5,5);
        if(k===7)B(c,9,3,4,9);
      }else if(k===3){
        P(l,-6,0,-16,12,-4,10,8,4,10,0);P(c,-12,10,-4,3,4,4);
        B(d,2,4,9,3);B(w,7,4,4);
      }else{
        P(m,-16,4,-9,13,10,10,15,5,13,0,-12,0);B(c,-6,6,18,4);B(l,-13,7,10,2);
        B(d,-19,4,14,4);B(l,-18,5,8);B(c,-16,2,3,2);
        if(k===6)P(c,-14,8,-4,20,0,14,6,10);
      }
      g.restore();
    }
    E(d,0,0,10,5);P(c,-13,1,-6,-5,6,-5,11,0,-3,2);P(l,-12,1,-2,-5,7,-4,2,-2);
    E(n,-5,0,5,3);B(c,-9,-1,7,3);B(w,-8,-1,4,1);B(c,8,-2,3,5);
  }
  let art=outlined(g.canvas);sprites.set(k,art);return art;
}
// Large bosses use three articulated sections painted once, with mirrored running gear.
function dreadnought(k){
  const key='boss'+k;
  if(sprites.has(key))return sprites.get(key);
  const col=bossColors[k],a='#181431',b='#302b50',m='#534f77',l='#9092b6',s='#e5e1df',w='#fff8ce',o=tint(a,col,.52),r=seed(k*560+7);
  const pieces=[];
  for(let part=0;part<2;part++){
    const g=surface(190,192);g.translate(95,96);
    const P=(c,...v)=>poly(g,c,...v),B=(c,...v)=>box(g,c,...v),E=(c,...v)=>oval(g,c,...v),L=(c,...v)=>line(g,c,...v);
    if(!part){
      // ventral pods, half-moon blades, solar vanes
      switch(k){
        case 0:
          P(b,-33,-16,-7,-46,32,-53,50,-45,38,-18,52,-10,10,-4);
          P(l,-31,-22,-4,-46,37,-51,46,-45,1,-32);
          P(col,-14,-38,-4,-46,33,-51,17,-44);
          P(o,-10,-31,18,-39,35,-38,29,-29,-1,-21);break;
        case 1:
          P(m,-12,-9,33,-39,81,-65,60,-26,19,-3);
          P(col,4,-18,79,-63,45,-38);P(l,24,-16,74,-55,60,-31);
          B(a,29,-24,22,7);B(s,36,-23,12,2);break;
        case 2:
          P(o,16,-4,-40,-41,-36,-68,26,-82,67,-72,33,-22);
          P(col,13,-12,-32,-44,-31,-63,26,-80,57,-71,25,-26);
          P(b,10,-15,-24,-44,-22,-60,23,-74,51,-69);
          P(m,-8,-40,-15,-57,42,-68,-5,-49);P(s,5,-26,45,-63,22,-30);break;
        case 3:
          P(b,-36,-29,-28,-71,-12,-86,30,-76,36,-22,20,-4);
          P(l,-28,-70,-12,-84,28,-75,-6,-66);B(m,-22,-65,44,34);
          for(let i=0;i<5;i++){B(a,-18+8*i,-64,6,33);B(col,-16+8*i,-61,2,28);}
          B(col,-30,-70,22,4);break;
        case 4:
          P(b,-36,-21,-58,-53,-23,-43,9,-82,11,-58,61,-56,34,-23);
          P(col,-49,-47,-18,-37,8,-76,8,-50,53,-53,21,-23);
          P(o,-37,-40,-13,-27,15,-47,40,-48,21,-26);
          P(l,-18,-31,18,-40,35,-29,11,-15);break;
        case 5:
          P(m,-34,-11,62,-68,54,-32,10,-8);
          P(s,-28,-14,62,-67,50,-45,6,-16);P('#eb3758',19,-40,62,-67,37,-43);
          P(l,-7,-16,44,-30,68,-23,13,-10);P(s,23,-20,63,-22,41,-17);break;
        case 6:
          for(let i=0;i<6;i++){
            g.save();g.rotate((i+.34)*pi/6);
            P(a,-25,-5,-82,-11,-90,-1,-74,13,-25,7);
            P(col,-28,-3,-80,-8,-87,-1,-71,10,-29,6);
            P(b,-35,0,-82,-2,-70,6,-38,5);B(s,-75,-7,26,1);g.restore();
          }
      }
      let dx=k===2?-35:-46,y=[-28,-21,-36,-36,-27,-19,-32][k];
      B(a,dx,y-7,54,15);B(m,dx+4,y-6,35,4);B(l,dx,y-6,29,2);
      B(col,dx+2,y-2,36,2);B(s,dx,y-4,3,8);
      for(let i=0;i<5;i++){B(b,dx+7+5*i,y-6,2,13);B(m,dx+7+5*i,y+2,2,4);}
      P(b,-10,y+5,-7,y-9,25,y-14,36,y,14,y+10);P(l,-9,y-6,23,y-13,9,y-4);
      P(o,-1,y-1,21,y-7,27,y+2,4,y+4);L(col,4,y,21,y-4,2);
      for(let i=0;i<15;i++)B(r()<.5?s:col,r(-4,26),r(y-10,y+8),r(1,4));
    }else{
      for(let j of [1,-1]){
        g.save();g.scale(1,j);
        P(a,-51,0,-27,-23,14,-26,52,-17,63,0);
        P(m,-48,0,-26,-22,17,-24,45,-15,56,0);
        P(j===1?l:b,-46,-2,-26,-21,25,-21,39,-16,-20,-11);
        P(j===1?s:m,-45,-3,-28,-19,13,-23,-13,-16);
        P(col,-43,-3,-25,-13,-10,-14,-25,-7);
        B(a,6,-12,57,11);B(o,15,-10,47,6);B(col,16,-9,46,2);
        for(let i=0;i<6;i++)B(b,21+i*6,-14,3,13);
        L(w,-30,-19,-10,-21);
        g.restore();
      }
      for(const [rad,color] of [[23,a],[21,l],[19,b],[16,o],[14,a],[10,col],[6,w]])E(color,-3,0,rad);
      for(let i=0;i<16;i++)B(i%4===0?w:m,-4+cos(i*pi/8)*18,sin(i*pi/8)*18-1,3,3);
      if(k===1){
        P(a,-58,-8,-42,-32,-7,-43,41,-33,68,-11,53,22,4,40,-40,30);
        P(m,-58,-7,-41,-31,-6,-42,39,-33,62,-16,10,-8,-29,-1);
        P(l,-55,-10,-37,-31,2,-41,35,-32,-11,-30);
        P(s,-40,-26,-6,-40,13,-38,-17,-32);
        P(b,1,-34,28,-54,31,-32);L(col,9,-39,27,-52);
        P(b,-52,2,-25,-7,-16,5,25,11,47,1,63,-16,43,22,0,33,-44,23);
        P(l,-52,7,-42,26,8,36,28,24,-24,17);
        for(let i=0;i<10;i++)L(a,-44+i*5,11+i,-41+i*5,24+i,2);
        for(let i=0;i<4;i++)L(col,21+i*8,-14,17+i*8,4,3);
        E(a,-21,-13,13,11);E(col,-21,-13,10,7);E(w,-24,-14,5,3);
        P(a,-20,-11,12,-4,29,17,-1,20);
        P(m,-17,-9,11,-3,24,16,6,12);L(l,-13,-6,9,-1);
      }
      if(k===2){
        P(a,-41,-12,-15,-21,59,-10,77,0,59,10,-15,21,-41,12);
        for(let x=62;x>0;x-=11){E(b,x,0,10,17-x*.17);E(o,x-4,0,8,15-x*.17);B(col,x-3,-5,3,10);}
        for(let j of [-1,1]){
          L(a,-35,0,-56,24*j,3);L(col,-48,14*j,-56,24*j);
          E(o,-56,24*j,5);E(col,-56,24*j,3);
          P(l,-38,0,-19,26*j,-7,14*j,-2,0);
        }
        E(a,-22,0,22);E(o,-22,0,18);E(col,-22,0,13);E(w,-24,0,8);
        E(a,-4,0,4,11);
      }
      if(k===3){
        E(a,0,0,52,46);E(m,0,0,47,43);E(b,0,0,43,39);
        for(let j of [-1,1]){
          B(a,j*37-6,-31,13,62);B(l,j*37-2,-28,5,56);B(s,j*37-2,-27,1,31);
          B(b,-34,j*29-9,69,18);B(col,-31,j*29-1,62,2);
        }
        P(l,0,-36,28,-17,28,17,0,36,-28,17,-28,-17);
        P(a,0,-33,24,-15,24,15,0,33,-24,15,-24,-15);
        P(o,0,-28,17,-11,17,11,0,28,-17,11,-17,-11);
        P(col,0,-24,11,-8,11,9,0,24,-11,8,-11,-8);E(w,-2,0,4,15);
      }
      if(k===4){
        E(a,0,0,46,42);E(o,0,0,40,36);E(col,0,0,38,32);
        E('#d02a34',0,0,33,28);E('#ff9742',-3,0,24,24);E(w,-4,0,15);
        for(let j=0;j<9;j++){
          g.save();g.rotate(j*tau/9);
          P(a,17,-4,38,-14,49,7,33,14);P(m,21,-4,35,-11,44,4,33,10);
          L('#ffb552',23,-6,32,6);g.restore();
        }
        for(let j=0;j<9;j++)B('#fff7a6',r(-32,32),r(-32,32),2,2);
      }
      if(k===5){
        P(b,-78,0,-14,-20,53,-19,66,0,47,18,-27,16);
        P(s,-75,0,-17,-18,48,-18,5,-5);P(l,-75,1,26,4,44,16,-23,15);
        P(m,-49,8,-25,7,49,14,-17,14);P('#ec3366',-74,0,-36,-11,-40,-4);
        P(a,-29,-8,-14,-22,6,-24,25,-15,1,-5);
        P('#da3063',-24,-9,-10,-20,6,-21,17,-15,-2,-9);
        L(s,-12,-19,7,-20,2);L('#ffbdce',-39,1,-6,1,2);
        for(let u of [-1,1]){
          P(s,-8,u*6,55,u*30,45,u*13,18,u*6);L('#ec3366',20,u*10,44,u*16,3);
          B(a,20,u*5-4,41,8);B('#f54778',25,u*5-1,34,2);
        }
      }
      if(k===6){
        g.clearRect(-95,-96,190,192);
        for(let [rad,c] of [[47,a],[44,col],[42,b],[34,l],[31,a],[27,o],[23,col],[17,w]])E(c,0,0,rad);
        for(let i=0;i<24;i++){g.save();g.rotate(i*pi/12);B(i%3?a:w,35,-2,8,4);g.restore();}
        P(o,0,-17,6,-6,17,0,6,6,0,17,-6,6,-17,0,-6,-6);
        E(w,0,0,4);
      }
    }
    pieces.push(outlined(g.canvas));
  }
  sprites.set(key,pieces);return pieces;
}
function paintBoss(g,e,t){
  if(e.stage>=7)return guardian(g,e,t);
  const k=e.stage,col=bossColors[k],[wing,body]=dreadnought(k);
  g.save();g.translate(round(e.x),round(e.y));
  if(e.flash>0)g.filter='brightness(190%)';
  if(k===6)g.rotate(e.age*.27);
  for(let j of [-1,1]){
    g.save();g.scale(1,j);
    if(k===2||k===5)g.rotate(sin(t*3)*.14);
    g.drawImage(wing,-95,-95-(k===6?0:round(sin(t*3)*3)));
    g.restore();
  }
  if(k===6)g.rotate(-e.age*.27);
  if(k!==6)glow(g,col,52,0,28,.57);
  g.drawImage(body,-95,-96);
  glow(g,col,[ -3,-21,-22,0,-3,-9,0 ][k],[0,-13,0,0,0,-13,0][k],25,.38+sin(t*7)*.18);
  g.restore();
}

const bounty=[20,28,42,24,65,18,85,48,32,80,42,49,55,36,95,69,74,48,82,69,77];
const keys=new Set();
const pressed=(...list)=>list.some(k=>keys.has(k));
const distance=(u,v)=>(u.x-v.x)**2+(u.y-v.y)**2;
const near=(u,v,d)=>distance(u,v)<d*d;

class Sortie {
  constructor(index,s,sim=false){
    this.index=index;this.sim=sim;
    this.cfg={...loadout(s)};this.dif=prefs.difficulty;this.factor=[.66,1,1.32][this.dif];
    this.r=seed(351*(index+1));this.dist=0;this.t=0;this.wave=0;this.nextWave=1;
    this.mode=orderAt(index);this.intro=index===INTRO;this.rank=this.intro?0:index>INTRO?sideRank[index-INTRO]:index;
    this.stage=bossAt(index);this.flags=s.route;this.saved=0;this.signals=0;this.team=complement(s.passed);
    this.links=[];this.period=this.intro?3.15:index===FINAL?2.95:4.6-actOf(index)*.27;
    this.bossAt=waves[index].length*this.period+(this.stage<0?4:1.7);
    if(this.mode==='escort'){
      let hp=125+this.rank*4+(index===6&&s.route[6]===1?50:0);
      this.carrier={x:49,y:193,hp,max:hp,ifr:0};
    }
    outfit(this,s);
    if(this.intro)Object.assign(this.cfg,{levels:issuedGuns.slice(),pods:0,start:100});
    if(index===13&&s.route[13]===1)this.cfg.pods+=2;
    if(index===15&&s.route[15]===0)this.factor*=.64;
    if(index===FINAL){if(s.route[29]===0)this.cfg.start=100;else if(s.route[29]===1)this.cfg.shield+=40;}
    this.factor*=1+this.rank*[.019,.038,.047][this.dif];
    if(this.dif===2){this.factor*=1.12;this.cfg.regen*=.82;}this.boss=null;this.warn=false;
    this.p={x:90,y:172,vx:0,vy:0,hp:this.cfg.hp,shield:this.cfg.shield,energy:this.cfg.start,delay:0,cool:0,ifr:2,boost:0,dash:0,cd:0,podcd:0};
    this.completed=s.passed;this.mounts=mountLevels(s);
    this.aux=this.mounts[s.aux]?s.aux:0;this.auxWait=0;this.auxSpan=1;this.pulses=[];
    this.guide=index===0&&!sim;this.promise=s.promise;this.lamp=null;
    this.airman=index===7?null:s.airman;this.lark=null;
    this.weapon=this.cfg.levels[s.equipped]?s.equipped:0;
    this.shots=[];this.enemies=[];this.bullets=[];this.effects=[];this.beams=[];this.items=[];this.labels=[];
    this.kills=this.spawned=this.points=this.graze=this.combo=this.maxCombo=this.comboTime=this.shake=this.flash=0;
    this.mail=this.hits=this.credit=0;this.done='';this.delay=0;this.acc=0;this.drag=null;this.rad=null;this.paused=false;
    this.total=waves[index].join('').length;
    this.assist=!!(s.losses>=2&&!sim);if(this.assist){this.p.shield+=35;this.cfg.shield+=35;}
  }
  say(who,text,d=3.4){
    if(this.sim){
      who=0;
      if(text===charts[this.index][5])text=orders[this.mode][1]+'。';
      if(text===charts[this.index][6])text=charts[this.index][4];
    }
    this.rad={who,text,left:d};
  }
  guideLight(n,y){
    this.lamp={n,y,at:this.t};
    const line=['第一盏。邮袋在上面，我照给你看。','第二盏。下面还有一封，量力而行！',
      ['第三盏。后座先给我留着！','第三盏。你要的那几页纸，写好了。','第三盏！按说好的，快撤！'][this.promise]||'第三盏。邮筒到手，回船！'][n];
    this.say(1,line,3);
  }
  label(x,y,str,col,life=.56){this.labels.push({x,y,str,col,life,ttl:life});}
  particle(x,y,vx,vy,time,col,d=2){this.effects.push({x,y,vx,vy,time,max:time,col,d});}
  boom(x,y,col='#ff9859',n=13){
    for(let i=0;i<n;i++){
      let a=this.r(tau),s=this.r(14,120);
      this.particle(x,y,cos(a)*s-21,sin(a)*s,this.r(.18,.61),[col,'#ff6a42','#fff4b9','#f28646'][i%4],this.r(2,6));
    }
    this.particle(x,y,0,0,.27,col,-1);
  }
  switchGun(num=-1){
    if(this.done||this.paused)return;
    if(num<0)num=nextGun(this.cfg.levels,this.weapon);
    if(!this.cfg.levels[num]){toast(this.intro?'邮航局只配发脉冲炮和扇形弹':'这种武器需要先在研发室解锁');return;}
    this.weapon=num;sfx('move');
  }
  charge(n){
    let p=this.p;
    if(p.boost>0)return;
    if(p.energy<100){
      p.energy=min(100,p.energy+n*this.cfg.charge);
      if(p.energy===100){sfx('cash');this.label(p.x,p.y-18,'READY','#ffdb68',1);}
    }
  }
  boost(){
    const p=this.p;
    if(p.energy<100||this.done||this.paused||p.boost>0)return;
    p.energy=0;p.boost=this.cfg.duration;p.ifr=max(p.ifr,1.65);p.shield=min(this.cfg.shield,p.shield+15);
    this.shake=4;this.flash=.28;sfx('boost');
    for(const b of this.bullets)this.particle(b.x,b.y,25,-10,.32,'#fff4c0',4);
    this.bullets=[];this.beams=[];this.label(p.x+18,p.y-17,'OVERDRIVE','#ffffa6',1);
  }
  dash(){
    let p=this.p;if(p.cool>0||this.done||this.paused)return;
    let [x,y]=this.direction();if(!x&&!y){x=p.x>508?-1:1;y=0;}
    p.dx=x;p.dy=y;p.dash=.157;p.cool=this.cfg.dash;p.ifr=max(.35,p.ifr);sfx('dash');
    this.particle(p.x,p.y,0,0,.23,'#77f9ff',-1);
  }
  direction(){
    const p=this.p;
    let x=Number(pressed('KeyD','ArrowRight'))-Number(pressed('KeyA','ArrowLeft'));
    let y=Number(pressed('KeyS','ArrowDown'))-Number(pressed('KeyW','ArrowUp'));
    if(!x&&!y&&this.drag){x=this.drag.x-p.x;y=this.drag.y-p.y;}
    const n=hypot(x,y)||1;return [x/n,y/n];
  }
  move(dt){
    let p=this.p,cfg=this.cfg;
    for(let key of ['cd','podcd','cool','delay','boost','dash','ifr'])p[key]=max(0,p[key]-dt);
    const [x,y]=this.direction(),focus=pressed('ShiftLeft','ShiftRight');
    let v=cfg.speed*(focus?.48:1);
    if(this.drag)v=min(v*1.44,hypot(this.drag.x-p.x,this.drag.y-p.y)*11);
    p.vx=mix(p.vx,x*v,dt*20);p.vy=mix(p.vy,y*v,dt*20);
    if(this.drag&&!p.dash&&hypot(this.drag.x-p.x,this.drag.y-p.y)<1){p.vx=p.vy=0;}
    p.x=clamp(p.x+(p.dash>0?p.dx*570:p.vx)*dt,23,611);
    p.y=clamp(p.y+(p.dash>0?p.dy*570:p.vy)*dt,43,307);
    if(p.dash>0)this.particle(p.x,p.y,-35,0,.21,'#baf9ff',12);
    if(!p.delay)p.shield=min(cfg.shield,p.shield+dt*cfg.regen);
    this.charge(dt*(this.boss?3.6:1.35));
    this.auxWait=max(0,this.auxWait-dt);
    if((prefs.auto||pressed('KeyJ')||this.drag)&&this.t>.32){
      if(!p.cd)this.fire();
      if(!this.auxWait)launchAux(this);
      if(cfg.pods&&!p.podcd){
        p.podcd=1.15;
        for(let i=0;i<cfg.pods;i++)this.playerShot(p.x-6,p.y+(i%2?15:-15),.65*(i%2?1:-1),236,10*cfg.seek,3,true);
      }
    }
  }
  playerShot(x,y,a,v,d,k,pod=false){
    const crit=this.r()<this.cfg.crit;
    this.shots.push({x,y,age:0,a,v,d:d*this.cfg.damage*(crit?1.85:1)*(this.p.boost>0?1.4:1),crit,k,pod,hit:k===2||k===4?new Set():null});
  }
  fire(){
    const p=this.p,k=this.weapon,lv=this.cfg.levels[k],n=1+.17*(lv-1);
    p.cd=[.127,.235,.42,.19,.38,.53,.28,.247][k]*(p.boost>0?.60:1);
    const x=p.x+15,y=p.y;sfx(k===2?'ray':'fire');
    if(k===0){
      for(let u of [-1,1])this.playerShot(x,y+u*3,0,475,5.4*n,0);
      if(lv>=4)this.playerShot(x,y,0,512,3,0);
    }
    if(k===1)for(let i=-2;i<=2;i++)this.playerShot(x,y,i*.138,390,(i===0?10:6)*n,1);
    if(k===2)this.playerShot(x,y,0,664,38*n,2);
    if(k===3)for(let j of [-1,1])this.playerShot(x,y+j*5,j*.42,310,5.7*n*this.cfg.seek,3);
    if(k===4)this.playerShot(x,y,0,488,25*n,4);
    if(k===5)this.playerShot(x,y,0,370,60*n,5);
    if(k===6)this.playerShot(x,y,0,560,23*n,6);
    if(k===7){
      for(let j of [-1,1])this.playerShot(x,y,j*.1,390,10.5*n,7);
      const b=this.bullets.find(q=>near(q,p,48));
      if(b){this.bullets.splice(this.bullets.indexOf(b),1);this.particle(b.x,b.y,0,0,.15,'#ffacff',-1);}
    }
  }
  spawn(k,i=0,len=1,y=160,x=665){
    const r=this.r,idx=this.rank;
    const hp=[17,26,45,19,96,36,120,42,22,67,39,36,47,29,82,48,72,31,44,55,46][k]*(1+idx*.076)*(this.dif===0?.81:this.dif===2?1.23:1);
    const e={k,x,y,y0:y,hp,max:hp,age:0,phase:i*.68,r:[10,10,13,10,16,14,18,12,11,15,12,14,12,12,16,13,16,13,12,14,13][k],v:[89,78,50,142,43,75,48,76,67,49,81,73,49,70,46,65,73,86,76,64,90][k]*r(.9,1.11),fire:r(.55,1.35),flash:0,flip:i%2?1:-1};
    if(k===5){e.rot=r(tau);e.v*=r(.87,1.6);}
    this.enemies.push(e);this.spawned++;
  }
  group(){
    let idx=this.index,w=this.wave++,row=waves[idx][w],r=this.r;
    let cy=w===0?170:r(92,256);
    for(let i=0;i<row.length;i++){
      let k=parseInt(row[i],36),len=row.length,off=i-(len-1)/2,
        y=w%3===0?cy+off*40:w%3===1?58+i*(218/max(1,len-1)):cy+sin(i*3.6)*80;
      this.spawn(k,i,len,clamp(y,54,294),663+(w%3===0?abs(off)*39:i*31));
    }
    if(this.intro&&w===0)this.say(0,'岸炮没停……只打无人机，别碰炮艇！',2.8);
    if(w===1)this.say(this.side||(this.intro?1:this.team[idx%this.team.length]),charts[idx][5]);
    if(!this.sim&&idx===7)interceptFlight(this,w);
    if(!this.sim&&idx===28&&this.airman)escortAnswer(this,w);
    if(this.intro&&w===2)this.say(0,'左翼灯，短、短、长。替他们叫船！',2.7);
    if(this.intro&&w===3)this.say(1,this.saved?'吊索吃上劲了。白帆号在掉头！':'海面上有灯回应！他们看见我们了！',3.4);
    const count=waves[idx].length;
    if(w===2||w===count-2){
      const y=w===2?98:238;
      this.items.push({k:'mail',x:657,y,v:68,phase:0});
      if(this.guide)this.guideLight(w===2?0:1,y);
    }
    if(w===floor(count/2))this.items.push({k:'heal',x:655,y:155,v:69,phase:1});
    if(this.mode==='storm'&&w%3===2)this.gate(w);
    if(this.mode==='rescue'&&(w%2===0||idx===22&&this.flags[21]===1&&w===5))
      this.items.push({k:'pod',x:651,y:w%4?89:236,v:74,phase:1});
    if(this.mode==='signal'&&w%2)this.items.push({k:'ring',x:654,y:cy,v:96,phase:2});
    if(this.stage<0&&w===count-1)this.say(this.side||this.team[0],charts[idx][6]);
    this.nextWave+=this.period;
  }
  gate(w){
    const gap=w%2?100:240;
    for(let y of [gap===100?251:96])this.beams.push({x:663,y,w:181,life:2.65,pre:1.35,age:0,side:true});
  }
  summon(){
    let i=this.index,h=this.intro?999999:(895+this.rank*146+this.rank*this.rank*1.9)*(isBreak(i)?1.38:1)*(i===22&&this.flags[22]===1?.68:1)*(this.dif===0?.71:this.dif===2?1.21:1);
    if(!this.intro)h*=1+[0,.009,.016][this.dif]*this.rank;
    this.boss={age:0,k:99,hp:h,max:h,x:718,y:165,r:36,stage:this.stage,flash:0,fire:1.65,turn:0,boss:true,charged:false,sweep:-1};
    this.enemies.push(this.boss);
    this.say(this.side||(this.intro?1:i===19?1:this.team.includes(3)?3:2),charts[i][6]);
    if(typeof audioBus!=='undefined')audioBus.track('bell');
  }
  bullet(x,y,a,v=95,kind=0,d=11){
    let f=[.77,1,1.22][this.dif];
    this.bullets.push({x,y,a,v:v*f,kind,age:0,d,r:kind===2?5:kind===1?4:3});
  }
  fan(e,angle,n,spread,speed,type=0,d=11){
    for(let i=0;i<n;i++)this.bullet(e.x-6,e.y,angle+(i-(n-1)*.5)*spread,speed,type,d);
  }
  laser(e,y,w=12,pre=1.26){
    this.beams.push({x:e.x,y:clamp(y,36,311),w,age:0,pre,life:pre+.42});
  }
  bossAI(e,dt){
    const idx=e.stage,t=e.age,hp=e.hp/e.max,hard=hp<=.5,p=this.p;
    const aim=atan2(p.y-e.y,p.x-e.x);
    if(t<1.55){e.x=mix(718,519,1-(1-t/1.55)**2);return;}
    if(crossing(this,e,dt))return;
    if(!e.charged&&hard){
      e.charged=true;this.flash=.14;this.shake=2;sfx('warn');this.label(e.x-8,e.y-49,'PHASE 2','#ff9072',1);
      this.items.push({k:'heal',x:624,y:clamp(340-p.y,75,269),v:88,phase:0});
    }
    if(idx>=16)return contractPattern(this,e,dt);
    if(idx>=7){
      if(this.index>=[28,23,15,22,18,19,27,24,25][idx-7]&&!isBreak(this.index)&&hard){
        if(!e.secondWave){e.secondWave=1;this.say(2,'它改装过了！我在给你标出增援。',2.2);this.spawn(this.index>=20?14:11,0,1,p.y>160?73:253,600);}
      }
      return pattern(this,e,dt);
    }
    if(idx===6&&!e.last&&hp<.25){
      e.last=true;this.say(7,'我收到了……有人在里面敲门！');this.bullets=[];this.flash=.17;
      this.items.push({k:'heal',x:580,y:175,v:93,phase:1});
    }
    if(e.sweep>=0){
      e.sweep+=dt;
      if(e.sweep>1)e.x=510-650*(e.sweep-1);
      if(e.x<-64){e.x=702;e.sweep=-1;e.fire=1.6;}
      return;
    }
    e.x=mix(e.x,505+sin(t*.9)*31,dt*3);
    e.y=168+sin(t*(.75+idx*.045))*[89,76,74,65,73,83,71][idx];
    e.fire-=dt;if(e.fire>0||e.x>600)return;
    const turn=e.turn++,f=hard?1:0,N=idx===6?[0,2,3,4,1,5][turn%6]:idx;
    e.fire=([1.48,1.45,1.04,1.6,1.31,1.19,1.07][idx]-.19*f)*(this.dif===0?1.2:1);
    if(e.last){e.fire*=.8;for(let j=0;j<14;j++)this.bullet(e.x,e.y,j*pi/7+t,106,5);}
    if(N===0){
      if(turn%3===2||idx===6){
        this.laser(e,p.y,hard?18:14);if(hard)this.laser(e,p.y+(p.y>160?-68:68),10);
      }else this.fan(e,aim,5+f*2,.19,104+f*25);
    }else if(N===1){
      for(let j of [-1,1])this.bullet(e.x-30,e.y+28*j,pi+j*.5,88+f*15,1,15);
      this.fan(e,aim,3+f*2,.23,130);
    }else if(N===2){
      for(let i=0;i<16+f*6;i++)this.bullet(e.x,e.y,t*.91+i*tau/(16+f*6),86+f*10,0);
      if(turn%2===0)this.fan(e,aim,3,.21,146);
    }else if(N===3){
      if(turn%2||idx===6){
        this.laser(e,p.y-27,14,1.1);this.laser(e,p.y+27,14,1.1);
        if(hard)this.spawn(3,0,1,p.y>160?79:259,575);
      }else {this.spawn(0,0,1,64,571);this.spawn(0,1,1,277,573);this.fan(e,aim,6,.24,112);}
    }else if(N===4){
      this.fan(e,aim,hard?4:3,.36,92,2,14);
      if(hard)this.fan(e,aim,3,.18,144);
    }else{
      if(turn%4===3&&idx!==6){
        e.sweep=0;e.y=p.y;this.laser(e,e.y,46,1.02);sfx('warn');
      }else {
        this.fan(e,aim,5,.2,161);
        for(let j of [-1,1])this.fan(e,aim+j*.44,2+f,.18,87,idx===6?1:0);
      }
    }
  }
  foeAI(e,dt){
    e.age+=dt;e.flash=max(0,e.flash-dt);
    if(e.gunpod)return guideGunpod(this,e,dt);
    if(e.boss)return this.bossAI(e,dt);
    if(e.mount)return batteryAI(this,e,dt);
    const t=e.age,k=e.k,p=this.p;
    if(k>=15)return raiderAI(this,e,dt);
    if(k>=8)return droneAI(this,e,dt);
    e.x-=dt*(k===2&&e.x<501&&t<5.8?10:k===4&&e.x<512&&t<7?6:e.v);
    if(k===3)e.y+=clamp(p.y-e.y,-112,112)*dt;
    else if(k!==5)e.y=clamp(e.y0+sin(e.phase+t*[2.2,3.5,1.25,1,1.2,0,1.9,4][k])*[24,48,67,0,42,0,47,55][k],37,309);
    if(k===5){e.rot+=dt;return;}
    e.fire-=dt;
    if(e.x>618||e.x<56||e.fire>0||e.x<p.x-10)return;
    const a=atan2(p.y-e.y,p.x-e.x);
    if(k===0)this.bullet(e.x-10,e.y,a,88);
    if(k===1)this.fan(e,pi,3,.23,108);
    if(k===2)this.fan(e,a,3,.16,116);
    if(k===3&&t<2)this.bullet(e.x,e.y,a,114);
    if(k===4)this.fan(e,a,5,.24,96);
    if(k===6)this.laser(e,p.y,8,1.3);
    if(k===7)this.bullet(e.x,e.y,a,81,1,13);
    e.fire=[2.47,2.65,2.35,4,2.59,9,3.7,2.2][k]*this.r(.95,1.31);
  }
  wound(d){
    const p=this.p;if(p.ifr>0||this.done)return;
    d=round(d*this.factor);
    p.hp=max(0,p.hp-max(0,d-p.shield));p.shield=max(0,p.shield-d);
    p.delay=this.dif===2?4:3.35;p.ifr=this.dif===2?.65:.88;this.hits++;this.combo=0;this.shake=3.6;this.flash=.11;
    this.label(p.x,p.y-7,'-'+d,'#ff7784');this.boom(p.x-6,p.y,'#5ffaff',6);sfx('hit');
    if(!p.shield&&this.cfg.backup){
      this.cfg.backup=false;p.shield=this.cfg.shield;this.label(p.x,p.y+19,'REBOOT','#8afffa',1);
    }
    if(this.device===0&&!this.repaired&&p.hp>0&&p.hp<=this.cfg.hp*.4){
      this.repaired=true;p.hp=min(this.cfg.hp,p.hp+36);this.label(p.x+10,p.y+16,'ARMOR +36','#87ffac',1);
    }
    if(!p.hp)this.end(false);
  }
  kill(e){
    e.dead=true;
    if(e.gunpod){ejection(this,e);return;}
    if(e.boss){this.end(true);return;}
    this.kills++;this.combo++;this.maxCombo=max(this.combo,this.maxCombo);this.comboTime=3.7;
    this.points+=bounty[e.k]*(10+min(20,this.combo));this.charge(3.15);this.credit+=5+floor(bounty[e.k]/12);
    this.boom(e.x,e.y,foeColors[e.k],e.k===4?23:12);sfx('pop');
    if(this.kills%4===1)this.items.push({x:e.x,y:e.y,k:'coin',v:83,phase:e.age});
    if(this.combo%10===0)this.label(e.x,e.y+7,this.combo+' CHAIN','#ffe278',1);
  }
  end(win){
    if(this.done)return;
    this.done=win?'win':'lost';this.delay=win?2.5:1.6;this.shake=6;this.flash=.4;this.drag=null;
    const at=win?(this.boss||{x:637,y:173}):this.p;
    this.boom(at.x,at.y,'#ffc35e',55);sfx('big');
    this.enemies=[];this.bullets=[];this.beams=[];this.shots=[];this.rad=null;
    if(this.guide&&win)this.guideLight(2,this.p.y);
    this.points+=win?5000+this.graze*80+this.mail*1250+round(this.p.hp*10):0;
    this.grade=!win?'C':this.hits<=2&&this.kills>=this.total*.7?'S':this.hits<=6?'A':this.hits<=12?'B':'C';
    this.xp=95+6*this.kills+this.graze*2+this.mail*35+this.rank*12+this.saved*22+this.signals*12;
    this.pay=170+this.credit+this.mail*52+this.rank*35+this.saved*48+this.signals*32+({S:155,A:88,B:40,C:0})[this.grade];
  }

  simulate(dt){
    this.t+=dt;this.dist+=dt*51;const p=this.p,idx=this.index;
    this.shake=max(0,this.shake-16*dt);this.flash=max(0,this.flash-dt);
    if(this.rad&&(this.rad.left-=dt)<=0)this.rad=null;
    if(this.comboTime>0&&(this.comboTime-=dt)<=0)this.combo=0;
    for(let q of this.effects){q.x+=q.vx*dt;q.y+=q.vy*dt;q.time-=dt;q.vx*=.983;q.vy*=.983;}
    for(let q of this.labels){q.y-=dt*22;q.life-=dt;}
    this.effects=this.effects.filter(q=>q.time>0);
    if(this.pulses.length)this.pulses=this.pulses.filter(v=>(v.t+=dt)<.37);
    this.labels=this.labels.filter(q=>q.life>0);
    if(this.done){
      this.delay-=dt;
      if(this.done==='win'){
        if(this.boss&&this.delay>1.42&&this.r()<dt*10)this.boom(this.boss.x+this.r(-44,45),this.boss.y+this.r(-46,46));
        if(this.delay<1.28)p.x+=dt*590;
      }
      return;
    }
    this.move(dt);
    this.links=this.links.filter(l=>(l.ttl-=dt)>0);
    let boat=this.carrier;
    if(boat){
      boat.y=171+sin(this.t*.74)*91;boat.ifr=max(0,boat.ifr-dt);
      if(near(p,boat,70))boat.hp=min(boat.max,boat.hp+dt*(this.cfg.winch?30:10));
    }
    if(this.stage<0&&this.t>=this.bossAt){this.end(true);return;}
    if(this.wave<waves[idx].length&&this.t>=this.nextWave)this.group();
    if(this.lark&&this.airman==='relay'&&!this.lark.hailed&&!this.items.some(v=>v.k==='chute')){
      this.lark.hailed=true;this.say(3,'渡船回电。人捞到了！你留在车队上空。',3.3);
    }
    if(!this.intro&&this.t>this.bossAt*.54&&!this.checkin&&!this.rad){
      this.checkin=true;
      const id=this.team[(this.index+1)%this.team.length];
      const text={storm:'红线出现了！去另一半空域。',signal:'穿过青环补充过载，不要勉强。',escort:'贴近运输艇就能给它修补护甲。',rescue:'白色救生舱，接住它！',hunt:'第二批邮袋在后面。收好就回来。',guard:'再撑半程。我在另一端接应你。'};
      this.say(this.side||id,this.side?'随行委托加分　·　'+bonusNames[this.side]:text[this.mode],2.9);
    }
    if(this.t>this.bossAt&&!this.warn){
      this.warn=true;this.rad=null;sfx('warn');
      for(let e of this.enemies)this.boom(e.x,e.y,'#ffc26c',5);
      this.enemies=[];this.bullets=[];this.beams=[];
    }
    if(this.t>this.bossAt+2.1&&!this.boss)this.summon();
    for(let e of this.enemies){
      if(e.breached)e.breached=max(0,e.breached-dt);
      this.foeAI(e,dt);
      if(e.x< -34&&!e.boss){e.dead=true;continue;}
      if(near(p,e,e.r+6))this.wound(e.boss?20:13);
    }
    for(let b of this.shots){
      if(this.done)break;
      b.age+=dt;
      if(b.aux!=null){stepAux(this,b,dt);continue;}
      if(b.k===3&&!this.enemies.some(e=>e.k===19&&near(b,e,153))){
        let target=null,dist=1e8;
        for(let e of this.enemies)if(!e.dead&&e.x<675){
          let q=distance(e,b)+(e.x<b.x-8?140000:0);
          if(q<dist){dist=q;target=e;}
        }
        const turn=target?atan2(target.y-b.y,target.x-b.x)-b.a:-b.a;
        b.a+=clamp(atan2(sin(turn),cos(turn)),-dt*7.5,dt*7.5);
      }
      if(b.k===4&&b.age>.96&&!b.reverse){b.reverse=true;b.a=pi;b.hit.clear();}
      if(b.k===7)b.y+=Math.sign(b.a)*cos(b.age*15)*dt*254;
      b.x+=cos(b.a)*dt*b.v;b.y+=sin(b.a)*dt*b.v;
      for(let e of this.enemies){
        if(e.dead||e.x>656||b.hit?.has(e)||!near(e,b,e.r+(b.k===2||b.k>=4?7:3)))continue;
        if(b.hit)b.hit.add(e);else b.dead=true;
        if(e.intermission===1){this.particle(b.x,b.y,-35,45,.15,'#8cf8ff',3);if(b.dead)break;continue;}
        const dealt=b.d*(e.boss&&b.k===3?.86:e.boss&&b.k===4?.8:1)*(e.armor&&!e.breached?(e.k===16&&(this.device===1||b.k===2||b.k===4)?1:this.device===1?.8:.19):1);
        if(b.k===5||b.k===6){
          let origin=e,hit=new Set([e]);
          if(b.k===5)this.boom(e.x,e.y,'#ff975d',19);
          for(let m=0;m<(b.k===6?3:12);m++){
            let target=null,dist=b.k===6?155*155:79*79;
            for(let z of this.enemies)if(!z.dead&&z.intermission!==1&&!hit.has(z)&&z.x<650&&distance(z,origin)<dist){dist=distance(z,origin);target=z;}
            if(!target)break;
            hit.add(target);
            if(b.k===6){this.links.push({x:origin.x,y:origin.y,X:target.x,Y:target.y,ttl:.16});origin=target;}
            target.hp-=b.d*(b.k===5?.73:.88);target.flash=.09;
            if(target.hp<=0)this.kill(target);
            if(this.done)return;
          }
        }
        e.hp-=dealt;e.flash=.054;
        if(!e.boss||this.r()<.23||b.crit)this.label(e.x+this.r(-6,8),e.y-e.r-2,String(round(dealt))+(b.crit?'!':''),b.crit?'#ffdb61':'#fff5d8',.42);
        this.particle(b.x,b.y,-65,this.r(-68,68),.17,'#ffe58c',3);
        if(e.hp<=0)this.kill(e);
        if(b.dead||this.done)break;
      }
    }
    this.shots=this.shots.filter(b=>!b.dead&&b.x<683&&b.x>-50&&b.y>-20&&b.y<380&&b.age<2.8);
    this.enemies=this.enemies.filter(e=>!e.dead);
    for(const b of this.bullets){
      b.age+=dt;
      if(this.device===2&&p.dash>0&&near(p,b,56)){b.dead=true;this.particle(b.x,b.y,30,0,.22,"#adfaff",3);continue;}
      if(b.rewind&&b.age>=1.16&&!b.turned){b.turned=true;b.a=pi-b.a;b.v*=1.17;}
      if(b.kind===1&&b.age<1.25){
        let a=atan2(p.y-b.y,p.x-b.x)-b.a;b.a+=clamp(atan2(sin(a),cos(a)),-dt*1.35,dt*1.35);
      }
      if(b.kind===3&&b.age<2)b.a+=dt*1.64;
      if(b.kind===4&&b.age<1.24)continue;
      if(b.kind===5&&b.age>.78&&b.age<1.91)continue;
      if(b.frost)b.frost=max(0,b.frost-dt);
      const speed=b.v*(b.frost?.36:1);
      b.x+=dt*speed*cos(b.a);b.y+=dt*speed*sin(b.a);
      if(near(p,b,b.r+4)){
        this.wound(b.d);b.dead=true;
      }else if(boat&&near(boat,b,17)){
        if(!boat.ifr){boat.ifr=.56;boat.hp-=b.d*this.factor;this.boom(boat.x,boat.y,'#ffc165',5);
          if(boat.hp<=0){this.end(false);return;}}
        b.dead=true;
      }else if(!b.near&&!p.ifr&&near(p,b,b.r+(this.cfg.foot?29:15))){
        b.near=true;this.charge(this.cfg.wind?10.4:2.6);this.graze++;
        if(this.graze%3===1)this.label(p.x+10,p.y+22,'GRAZE','#9afaff',.58);
      }
      if(b.kind===2&&b.age>1.45&&!b.dead){
        b.dead=true;this.fan(b,b.a,3,.46,126,0,10);
        this.particle(b.x,b.y,0,0,.18,'#ffad4f',-1);
      }
    }
    this.bullets=this.bullets.filter(b=>!b.dead&&b.x>-10&&b.x<690&&b.y>-10&&b.y<370&&b.age<10);
    for(const beam of this.beams){
      beam.age+=dt;
      if(beam.age>beam.pre&&abs(beam.y-p.y)<beam.w*.5+3&&p.x<beam.x)this.wound(19);
    }
    this.beams=this.beams.filter(b=>b.age<b.life);
    for(const i of this.items){
      i.phase+=dt*3;i.x-=i.v*dt;i.y+=sin(i.phase)*dt*12;
      const range=i.k==='coin'?115:i.k==='chute'?38:i.k==='pod'?this.cfg.magnet:i.k==='ring'?(this.cfg.sweep?168:36):i.k==='mail'&&this.cfg.hook?192:63;
      if(near(p,i,range+(this.device===3&&['mail','pod','ring'].includes(i.k)?65:0))){i.x+=dt*6*(p.x-i.x);i.y+=dt*6*(p.y-i.y);}
      if(!near(p,i,22))continue;
      i.dead=true;
      if(i.k==='chute'){
        this.airman='rescue';this.charge(15);p.ifr=max(p.ifr,1.4);
        this.say(0,'我接到她了。先别哭，你抓着的那条是我的手。',3.4);
        this.label(p.x+1,p.y-19,'03 / SAFE','#ffef89',1.1);
      }
      if(i.k==='coin'){this.credit+=15;this.charge(4);this.label(p.x+11,p.y-9,'+15','#ffde76');}
      if(i.k==='pod'){this.saved++;if(this.cfg.medic)p.hp=min(p.hp+24,this.cfg.hp);this.charge(11);p.shield=min(p.shield+10,this.cfg.shield);this.label(p.x,p.y-18,'RESCUE +1','#89fcff',1);}
      if(i.k==='wick'){
        this.torches++;this.charge(22);p.shield=min(this.cfg.shield,p.shield+16);
        this.label(p.x,p.y-18,'LIGHT '+this.torches+'/5','#fffbbc',.95);
      }
      if(i.k==='ring'){this.signals++;this.charge(30);this.label(p.x,p.y-18,'LINK +30','#61ffff',1);}
      if(i.k==='heal'){
        p.hp=min(this.cfg.hp,p.hp+this.cfg.repair);p.shield=min(this.cfg.shield,p.shield+12);
        this.label(p.x,p.y-16,'REPAIR','#7cffb3');
      }
      if(i.k==='mail'){this.mail++;this.charge(15);this.label(p.x,p.y-18,'MAIL '+this.mail+'/2','#fff5af',1.05);}
      sfx(i.k==='coin'?'ping':'cash');
    }
    this.items=this.items.filter(i=>!i.dead&&i.x>-20);
  }
  advance(dt){
    if(this.paused)return;
    this.acc+=min(.09,dt);
    while(this.acc>=1/120){this.simulate(1/120);this.acc-=1/120;}
  }
  paint(g){
    let t=this.t,p=this.p;
    g.save();
    if(this.shake&&prefs.shake)g.translate(round(sin(t*241)*this.shake),round(cos(t*131)*this.shake));
    routeWeather(g,this.index,t,this.dist);
    if(p.boost>0)box(g,'#ba553b29',-156,-96,952,552);
    if(borderX||borderY){
      box(g,'#080c22ca',-160,-96,160,552);box(g,'#080c22ca',640,-96,160,552);
      box(g,'#080c22ca',0,-96,640,96);box(g,'#080c22ca',0,360,640,96);
    }
    g.beginPath();g.rect(0,0,640,360);g.clip();
    for(let i=0;i<39;i++){
      let x=640-((i*37+this.dist*(1+i%5))%682);
      box(g,'#c6e0ff44',x,(i*13)%345,3+i%6);
    }
    if(this.lamp&&t-this.lamp.at<3){
      const {n,y,at}=this.lamp,fade=min(1,(3-t+at)*2,(t-at)*4);
      g.globalAlpha=fade;
      box(g,'#24203a',0,y-9,10,19);box(g,'#ff5960',0,y-7,8,15);
      glow(g,'#ff5948',6,y,26,.85);twinkle(g,7,y,5,'#fff5c2');
      for(let j=0;j<=n;j++)box(g,'#ffeba3',15+5*j,y-2,3,5);
      g.globalAlpha=1;
    }
    for(let b of this.beams){
      let w=floor(b.w/2),x=b.x;
      if(b.age<b.pre){
        box(g,'#ff16402c',0,b.y-w,x,2*w);
        for(let i of [-1,1])box(g,'#ff6c6b',0,b.y+w*i,x,1);
        for(let i=0;i<x/13;i++)box(g,'#ffccb1',i*13-(t*35%13),b.y,7);
        lettering(g,'!',11,b.y-4,'#ffdf64',1,2);
      }else{
        box(g,'#ff256566',0,b.y-w-3,x,b.w+6);box(g,'#ff4333',0,b.y-w,x,b.w);
        box(g,'#ffcb66',0,b.y-w+2,x,b.w-4);box(g,'#ffffd9',0,b.y-w*.5,x,w);
      }
    }
    drawCrossing(g,this);drawEscort(g,this);drawRescueWing(g,this);
    for(let enemy of this.enemies)if(enemy.k>=15&&!enemy.boss)raiderFX(g,enemy);
    for(let i of this.items){
      if(i.k==='chute'){paintChute(g,i,t);continue;}
      if(i.k==='wick'){
        glow(g,'#ffe067',i.x,i.y,26,.59);
        oval(g,'#813644',i.x,i.y,11);oval(g,'#ffac38',i.x,i.y,9);twinkle(g,i.x,i.y,12);
        continue;
      }
      if(i.k==='pod'||i.k==='ring'){rescueIcon(g,i,t);continue;}
      const c={mail:'#ffe09a',heal:'#57ffbe',coin:'#ffd346'}[i.k];
      glow(g,c,i.x,i.y,12+sin(t*4)*3,.5);
      if(i.k==='coin'){
        oval(g,'#60254a',i.x,i.y,5);oval(g,c,i.x,i.y,4);box(g,'#f08232',i.x-1,i.y-2,3,5);
        box(g,'#fffaba',i.x-2,i.y-3,3,2);
      }else if(i.k==='heal'){
        oval(g,'#181938',i.x,i.y,8);box(g,c,i.x-5,i.y-2,11,5);box(g,c,i.x-2,i.y-5,5,11);
      }else{
        box(g,'#40162e',i.x-9,i.y-7,19,15);box(g,c,i.x-8,i.y-6,17,13);
        for(let j of [-1,1])line(g,'#b14545',i.x+j*8,i.y-5,i.x,i.y+1,2);
        box(g,'#ec4946',i.x-1,i.y,4,3);twinkle(g,i.x+7,i.y-7,2);
      }
    }
    for(let e of this.enemies){
      if(e.gunpod){paintGunpod(g,e,t);continue;}
      if(e.boss){paintBoss(g,e,t);continue;}
      g.save();g.translate(round(e.x),round(e.y));
      if(e.k===5||e.k===11||e.k===17)g.rotate(e.rot);
      else {
        box(g,'#ff6a61',7,-1,8+sin(t*52)*2,3);box(g,'#fff896',8,0,6);
      }
      if(e.flash>0)g.filter='brightness(250%)';
      g.drawImage(smallCraft(e.k),-26,-24);g.restore();
      if(e.armor&&!e.breached)line(g,"#89eeff",e.x-16,e.y-13,e.x-16,e.y+13,2);
      if(e.hp<e.max&&!e.dead){
        box(g,'#0d102e',e.x-11,e.y-e.r-7,22,3);box(g,'#ff8294',e.x-10,e.y-e.r-6,20*e.hp/e.max,1);
      }
    }
    paintAuxFields(g,this);
    for(let b of this.shots){
      if(b.aux!=null){paintAuxRound(g,b,t);continue;}
      let c=p.boost>0?'#ffb331':guns[b.k][2],d=b.k===2?59:b.k===1?8:13;
      g.save();g.translate(round(b.x),round(b.y));if(b.a)g.rotate(b.a);
      box(g,'#130e3999',-d,-2,d+4,5);
      box(g,c+'66',-d*1.6,-2,d*1.65,5);box(g,c,-d,-1,d+3,3);box(g,'#fffbe6',-d*.7,0,d*.7+3);
      if(b.k===4){g.rotate(t*20);for(let i=0;i<4;i++){g.rotate(pi/2);poly(g,c,0,-2,7,-9,8,-3,0,4);box(g,'#eeffff',5,-5,2,3);}}
      if(b.k===5){oval(g,c,0,0,9,5);oval(g,'#fff4d0',1,0,6,3);glow(g,c,1,0,18,.39);}
      if(b.k>=6)for(let j=0;j<7;j++)box(g,c,-4*j,3*sin(t*36+j),4,2);
      if(b.k===2){glow(g,c,0,0,13,.54);box(g,'#fffad8',-40,-1,42,3);}
      g.restore();
    }
    for(let b of this.effects){
      const a=b.time/b.max;
      g.globalAlpha=a;
      if(b.d===-1){
        let r=round((1-a)*22+3);
        for(let j=0;j<tau;j+=.06)box(g,b.col,b.x+cos(j)*r,b.y+sin(j)*r,2,2);
        glow(g,b.col,b.x,b.y,22,.8);
      }else box(g,b.col,b.x,b.y,max(1,b.d*a),max(1,b.d*a));
    }
    g.globalAlpha=1;
    if(this.done!=='lost'){
      g.save();g.translate(round(p.x),round(p.y));
      if(p.ifr>0&&!p.dash&&floor(t*15)%2)g.globalAlpha=.55;
      const c=p.boost?'#ff9c28':'#32e6ff';
      for(let i of [-3,4]){
        let d=(p.boost?34:22)+3*sin(t*47+i);
        poly(g,c,-16,i-2,-16,i+3,-d-16,i);
        box(g,'#ffffff',-d*.64-16,i,d*.65,2);
      }
      glow(g,c,-19,0,17,.48);
      g.rotate(p.vy*.00055);g.drawImage(smallCraft(-1),-26,-24);
      if(!this.sim&&(this.intro||this.index===28||this.index===FINAL)){
        for(let d of [-1,1])twinkle(g,-9,10*d,2,'#eeffff');
      }
      if(this.intro&&this.t>7.3){
        const blink=(this.t-7.3)%2.6;
        if(blink<.19||blink>.38&&blink<.57||blink>.8&&blink<1.59)twinkle(g,-9,-10,4,'#ffffbe');
      }
      if(this.cfg.pods>0)for(let i of [-1,1]){
        let y=i*(16+sin(t*5)*2);
        box(g,'#161532',-13,y-2,11,5);box(g,'#bbc4db',-12,y-1,9,3);box(g,c,-14,y,6);
      }
      if(p.ifr>0||p.boost>0){
        g.globalAlpha=.55;
        for(let i=0;i<48;i++)box(g,c,cos(i*tau/48+t)*23,sin(i*tau/48+t)*17,2,2);
      }
      g.restore();
      if(pressed('ShiftLeft','ShiftRight')||prefs.core){
        oval(g,'#1b132e',p.x,p.y,4);oval(g,'#6fffff',p.x,p.y,3);oval(g,'#fff',p.x,p.y,1);
      }
    }
    for(let q of this.labels){
      g.globalAlpha=clamp(q.life*5,0,1);
      let x=clamp(q.x-q.str.length*3,4,633-q.str.length*6),y=clamp(q.y,31,311);
      lettering(g,q.str,x+1,y+1,'#191332');lettering(g,q.str,x,y,q.col);
    }g.globalAlpha=1;
    for(let b of this.bullets){
      let c=b.kind===2?'#ff8321':b.kind===1?'#ff46b7':'#ff2449';
      if(b.kind===4&&b.age<1.24){for(let j=0;j<24;j++)box(g,'#ff935d',b.x+cos(j*pi/12)*16*b.age,b.y+sin(j*pi/12)*16*b.age,3,3);continue;}
      if(b.kind===5&&b.age>.78&&b.age<1.91){c='#9235d3';box(g,'#ffd6fa',b.x-1,b.y-7,2,15);}
      if(b.kind===1)line(g,c,b.x,b.y,b.x-11*cos(b.a),b.y-11*sin(b.a),2);
      if(b.frost)oval(g,'#54ddff',b.x,b.y,b.r+2.5);
      oval(g,'#590c37',b.x,b.y,b.r+1);oval(g,c,b.x,b.y,b.r);oval(g,'#fff59c',b.x,b.y,b.r-1.4);box(g,'#fff',b.x-1,b.y-1,2,2);
    }
    if(this.flash>0&&prefs.shake){g.globalAlpha=this.flash;box(g,this.flash>.12?'#ffffff':'#ff474e',0,0,640,360);g.globalAlpha=1;}
    g.restore();
  }
}
