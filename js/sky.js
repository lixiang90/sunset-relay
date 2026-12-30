'use strict';
// Pigments run from the zenith to the horizon, then into the shadow of the cloud bank.
const skies=[
 ['#100e36','#24215c','#58347f','#bc507c','#ff7669','#ffae61','#ffde81','#fff8bc','#ffcb64','#fa7662','#be4c71','#663678','#34205f','#14153d','#090c25'],
 ['#081836','#173576','#3167a0','#47a7bd','#6dced0','#baf7db','#ffebb2','#ffffe3','#ffe9ad','#90cfc4','#579ab3','#375889','#303f75','#122747','#080f26'],
 ['#0a0a25','#151347','#332471','#62388c','#9956ab','#eb799d','#ffbe91','#fff2c7','#ffc098','#da6d95','#9a518b','#5b3b85','#312362','#171337','#0c0e26'],
 ['#030b1a','#071c36','#0a3351','#0f5365','#277b83','#48ada2','#93ebbe','#dbffe1','#91ebcc','#369f99','#256782','#223c62','#102646','#09182d','#050c20'],
 ['#180f27','#40163e','#7e2344','#bf334f','#f05741','#fa873a','#ffc877','#ffefba','#ffab49','#d45636','#952847','#661e46','#361739','#1d122d','#0e0b20'],
 ['#05081e','#0b0e30','#1e2053','#323477','#53539d','#b074b7','#ffafac','#fff1db','#f697b5','#9964b3','#604a96','#353678','#1f1f4e','#0e1230','#06081e'],
 ['#141439','#37276a','#824e95','#e87c92','#ff9e74','#ffcc80','#ffe2a0','#fffad6','#ffdf87','#f28e6c','#cb6576','#804676','#432a60','#241d48','#0c102a']
];
const VISTA=960, OFF=160, UP=96;
function noiseField(r) {
  const a=Float32Array.from({length:65536},()=>r()-.5);
  return (x,y)=>{
    let i=floor(x),j=floor(y),u=x-i,v=y-j;
    const k=(i+j*256)&65535;
    u*=u*(3-2*u);v*=v*(3-2*v);
    return mix(mix(a[k],a[k+1&65535],u),mix(a[k+256&65535],a[k+257&65535],u),v);
  };
}
// Small clusters of lit cumulus. Layered lobes are warped by two wind scales.
function cloud(g,rand,noise,pal,sx,base,w,h,dir=1,shade=0) {
  const lobes=[];
  for(let i=0;i<17;i++){
    const x=rand(-.89,.89), peak=h*(1-abs(x)**1.35)*rand(.52,1.09);
    const rx=rand(.09,.25)*w,ry=min(rx*rand(.5,.95),peak*rand(.56,.94));
    lobes.push([x*w,ry-peak,rx,ry]);
    for(let j=0;j<4;j++){
      let a=rand(pi,2*pi),d=rand(.2,.53);
      lobes.push([x*w+cos(a)*rx,ry-peak+sin(a)*ry,d*rx,d*ry]);
    }
  }
  const colors=pal.slice(7+shade).slice(0,6), color=i=>colors[min(colors.length-1,i)];
  const left=-Math.ceil(w*1.34),right=-left,top=-Math.ceil(h*1.46);
  const hm=new Float32Array(right*2+1);hm.fill(0);
  for(const [x,y,rx,ry] of lobes){
    for(let dx=Math.ceil(x-rx);dx<=x+rx;dx++){
      const q=dx-left;
      hm[q]=min(hm[q],y-ry*sqrt(max(0,1-((dx-x)/rx)**2)));
    }
  }
  const ox=rand(100),oy=rand(100);
  for(let x=left;x<right;x++){
    let y0=hm[x-left];if(!y0)continue;
    const k=x+sx,l=x*dir/w;
    const u=ox+x*.043;
    const skirt=abs(y0)*.3*(.8+.5*noise(u*2,oy))+.8;
    for(let y=max(top,floor(y0)-6);y<skirt;y++){
      let v=oy+y*.076;
      const n=noise(u,v)*.52+noise(u*2,v*2)*.27+noise(u*4,v*4)*.17+noise(u*8,v*7)*.09;
      let d=(y-y0)+n*clamp(h*.26,4,18);
      if(d<0)continue;
      let z=d/h;
      const crest=(hm[clamp(x-left+dir*4,0,right*2)]-y0)/h;
      let colorIndex=clamp(floor((z*.67+n*.79-.68*crest-l*.17+.14+y/h*.18)*7)+1,1,5);
      if(d<1.1||z<.055+crest*.32&&n<.1)colorIndex=0;
      if(y>-h*.19 && n>-.18)colorIndex=min(5,colorIndex+1);
      if(y>=0)colorIndex=min(5,colorIndex+1);
      box(g,color(colorIndex),k,y+base);
    }
  }
}
function citadel(g,r,p,x,y,s,col=11) {
  const D=p[col+1], M=p[col], L=p[max(8,col-1)],day=p[8];
  const B=(c,a,b,w,h)=>box(g,c,x+a*s,y+b*s,max(1,w*s),max(1,h*s));
  const bank=(dx,dy,w,h)=>{
    B(D,dx,dy,w,h);B(M,dx+w*.54,dy,w*.46,h);
    B(L,dx+w-1,dy,1,h);B(L,dx,dy,w,1);
    for(let i=1;i<h-1;i+=3)if(r()<.65)B(r()<.4?day:M,dx+1,dy+i,r(.5,w*.48),.5);
  };
  for(let k=0;k<19;k++){
    let a=r(-36,30),h=r(4,21)*(1-abs(a/44));
    bank(a,-h,r(2,7),h+5);
  }
  bank(-6,-48,11,50);bank(-4,-60,7,18);bank(-2,-70,4,11);
  B(D,0,-94,.8,27);B(M,3,-73,.7,22);B(L,-12,-61,.7,41);
  B(day,0,-95,1,2);bank(6,-28,5,29);bank(-12,-34,6,35);
  B(D,-10,-47,21,3);B(L,-10,-47,21,1);
  B(M,-15,-43,30,1);B(day,-4,-49,8,.7);
  for(let j of [-1,1])line(g,M,x,y-58*s,x+26*j*s,y-8*s);
}
function makeSky(id,title){
  const g=surface(VISTA,552),r=seed(7830+id*47),noise=noiseField(r),p=skies[id];
  g.translate(OFF,UP);
  const sunX=title?471:[430,206,486,346,232,510,408][id],sunY=title?146:[133,84,105,135,145,70,150][id],
    rad=title?82:[60,46,71,88,76,50,87][id];
  const gs=[-94,0,51,91,130,169,210,245];
  for(let i=-UP;i<456;i++){
    let j=0;while(j<6&&i>gs[j+1])j++;
    box(g,tint(p[j],p[j+1],floor(18*(i-gs[j])/(gs[j+1]-gs[j]))/18),-OFF,i,VISTA);
  }
  // The sparse top of the atmosphere
  for(let i=0;i<(id===5?960:480);i++){
    let x=r(-160,800),y=r(-96,138);
    g.globalAlpha=clamp((1-y/149)*r(.15,.95),.12,1);
    if(i%38===0)twinkle(g,x,y,1);else box(g,r()<.5?'#ffecb4':'#c1dcff',x,y);
  } g.globalAlpha=1;
  for(let i=0;i<12;i++){
    let x=r(0,820),y=r(-40,114);
    g.globalAlpha=.4;
    const d=r(14,88);line(g,grad(g,x,y,x+d,y-d*.49,'#fff3cd','#ffe2be00'),x,y,x+d,y-d*.49);
  }g.globalAlpha=1;
  // Long, broken brush strokes and islands of high cirrus.
  for(let i=0;i<215;i++){
    let x=r(-148,812),y=r(38,225),w=r(10,93);
    const bright=y>98;
    g.globalAlpha=r(.08,.36);
    for(let j=0;j<14;j++){
      let d=r(-.55,.55);
      box(g,j<5?p[bright?6:4]:p[bright?3:2],x+d*w,y+r(-2,5)-min(4,w*.09)*(1-abs(d)),r(2,w*.58),r(.55,2.5));
    }
  }g.globalAlpha=1;
  glow(g,p[5],sunX,sunY,rad*2.45,.52);
  glow(g,p[6],sunX,sunY,rad*1.38,.58);
  let hot=grad(g,0,sunY-rad,0,sunY+rad,p[7],p[7],p[6],p[8]);
  oval(g,hot,sunX,sunY,rad);
  if(id===3||id===5){
    oval(g,grad(g,0,sunY-rad,0,sunY+rad,p[0],p[2],p[4]),sunX-3,sunY-2,rad-1);
    for(let a=0;a<tau;a+=.004){
      let x=cos(a)*rad*1.85,y=sin(a)*rad*.265;
      if(y>0||abs(x)>rad)box(g,p[6],sunX+x,sunY+y-x*.24,1,2);
    }
  }else{
    for(let i=0;i<9;i++){
      const v=rad*(.03+i*.11),w=sqrt(rad**2-v**2);
      g.globalAlpha=.62;box(g,p[5],sunX-w-1,sunY+v,2*w+3,max(1,i*.66));
    }g.globalAlpha=1;
  }
  for(let i=0;i<48;i++){
    let x=r(sunX-156,sunX+120),y=r(sunY+24,229);
    g.globalAlpha=r(.25,.65);box(g,p[r()<.52?7:5],x,y,r(12,85),r(.6,2.8));
  }g.globalAlpha=1;
  let horizon=244;
  // Coral haze and islands leading into the sea.
  for(let i=0;i<22;i++) cloud(g,r,noise,p,r(-130,806),r(204,232),r(26,92),r(7,31),r()<.5?1:-1);
  for(let j=0;j<3;j++){
    for(let i=-OFF;i<800;i++){
      let height=(abs(noise(i*.011,j*12+12))*40+noise(i*.045,j*27)*10+noise(i*.11,j)*5+8)*(1-.25*j);
      box(g,tint(p[5],p[10],.2+j*.19),i,horizon-height-9+j*5,1,height+12);
    }
  }
  for(let i=0;i<13;i++)citadel(g,r,p,r(-150,764),242,r(.14,.46),9);
  if(title){
    citadel(g,r,p,292,244,.87,10);citadel(g,r,p,257,241,.42,10);
    citadel(g,r,p,566,246,.8,10);citadel(g,r,p,615,240,1.22,11);
  }
  box(g,grad(g,0,243,0,347,p[6],p[9],p[11],p[12]),-160,244,VISTA,220);
  for(let i=0;i<6200;i++){
    let x=r(-160,800),y=r(244,355),d=abs(x-sunX);
    g.globalAlpha=r(.15,.96);
    box(g,(d<r(10,115)&&r()<.74)?p[r()<.54?7:8]:p[floor(r(8,13))],x,y,r(1,(y-222)*.32));
  }g.globalAlpha=1;
  // Large cloud banks frame the runway of sky.
  if(title){
    for(const [x,y,w,h,dir,s] of [
      [744,166,134,101,-1,0],[631,208,99,72,-1,0],[695,245,167,69,-1,1],
      [553,222,49,21,-1,0],[-53,149,185,87,1,2],[52,187,120,64,1,1],
      [185,202,86,44,1,0],[88,231,160,86,1,2],[171,245,94,41,1,2],
      [249,260,71,24,1,1],[47,271,183,56,1,3],[616,283,112,42,-1,1]
    ])cloud(g,r,noise,p,x,y,w,h,dir,s);
  }
  for(let i=0;i<3;i++){
    for(let j=0;j<11;j++){
      let x=j*99-146,y=305+i*43-abs(x-425)*.106;
      cloud(g,r,noise,p,x,y,r(85,164),r(34,73),x<400?1:-1,i+1);
    }
  }
  box(g,p[13],-160,367,960,150);
  if(!title) {
    specialHorizon(g,id,p,r,noise,sunX,sunY);
    const shade=grad(g,0,-60,0,355,'#07062744','#0908306e','#09082870','#080a24a3');
    box(g,shade,-160,-96,VISTA,552);
  }
  return g.canvas;
}
function makePort(id,title){
  const g=surface(960,552),p=skies[id],r=seed(711+id*39);
  g.translate(OFF,UP);
  function skyline(x0,x1,h,delta,n){
    let x=x0,c0=p[n],c1=p[n+1],edge=p[n-1];
    while(x<x1){
      let w=floor(r(4,27)),y=round(h+(x-x0)*delta+r(-16,12));
      box(g,c1,x,y,w,470-y);box(g,c0,x+w-4,y,4,410-y);
      box(g,edge,x,y,w);box(g,c1,x+w*.3,y-4,w*.4,4);
      if(r()>.5)box(g,c1,x+w*.4,y-r(7,22),1,21);
      if(r()>.82)box(g,p[8],x+w*.3,y-4,w*.3);
      for(let j=y+3;j<min(410,y+65);j+=3)for(let i=2;i<w-5;i+=3)
        if(r()<.44)box(g,r()<.32?p[8]:edge,x+i,j,r(1,2));
      x+=w;
    }
  }
  function antenna(x,y,s){
    const D=p[14],b=p[12],m=p[11],l=p[9];
    const B=(c,dx,dy,w,h)=>box(g,c,x+dx*s,y+dy*s,max(1,w*s),max(1,h*s));
    for(let k=0;k<2;k++) {
      line(g,D,x,y-56*s,x+(k?13:-13)*s,y+56*s,2);
      line(g,b,x+2,y-56*s,x+(k?13:-13)*s+2,y+56*s);
    }
    B(D,-2,-70,5,128);B(D,0,-95,1,32);B(m,0,-76,1,13);B(D,-4,-56,10,6);
    B(D,-8,-49,18,2);B(l,-8,-49,17,.8);
    for(let j=0;j<7;j++){
      B(D,-5-j,-35+j*12,10+j*2,2);
      line(g,D,x-(j+5)*s,y+(-34+j*12)*s,x+(j+6)*s,y+(-23+j*12)*s);
    }
    B(b,-7,-26,6,12);B(m,-7,-26,1,12);
    B(D,6,-67,1,41);B(m,6,-67,.8,11);B(D,-9,-39,17,3);
    for(let i of [-95,-70,-52,-39,-18])B(p[8],i===-39?-8:0,i,1.4,1.3);
    glow(g,'#ff3c29',x,y-95*s,6,.75);
  }
  if(title){
    skyline(-160,317,222,.2,11);skyline(519,800,302,-.36,11);
    skyline(-160,247,255,.174,12);skyline(563,800,318,-.29,12);
    skyline(-160,820,357,.01,13);
    skyline(-160,128,283,.12,13);skyline(580,820,351,-.32,13);
    for(let i of [[29,315,1.26],[78,321,.6],[241,328,.4],[587,351,.72],[627,325,1.4],[671,304,1.72],[-68,242,1.32]])antenna(...i);
    for(let [x,y,u,v,bend] of [[-48,206,28,248,24],[28,248,82,292,8],[29,253,78,296,6],[627,256,711,163,24],[627,271,587,321,5]]){
      for(let i=0;i<200;i++){
        let t=i/199;box(g,p[14],mix(x,u,t),mix(y,v,t)+sin(pi*t)*bend);
      }
    }
    box(g,grad(g,0,306,0,379,'#08082400','#090921e6'),-160,302,960,168);
  }else{
    for(let i=0;i<18;i++){
      if(id===0||id===2||id===6||id===1)citadel(g,r,p,r(-130,785),358,r(.43,1.4),12);
    }
    skyline(-160,808,351,0,13);
    for(let j=0;j<5;j++)antenna(-118+j*185,368,r(.5,1.03));
  }
  return g.canvas;
}
const landscapes=new Map();
function scenery(id,title=false){
  const key=title?'title':id;
  if(!landscapes.has(key))landscapes.set(key,[makeSky(id,title),makePort(id,title)]);
  return landscapes.get(key);
}
function weather(g,id,t,title=false,speed=0){
  const [bg,port]=scenery(id,title),p=skies[id];
  g.drawImage(bg,-OFF,-UP);
  const r=seed(991);
  for(let j=0;j<42;j++){
    let x=r(-80,750),y=r(-52,124),s=sin(t*2+r(45));
    if(s>.28){
      g.globalAlpha=(s-.28)*1.15;
      if(j%3===0)twinkle(g,x,y,round(1+s),'#fff4d7');else box(g,p[7],x,y,1,2);
    }
  }g.globalAlpha=1;
  if(title){
    for(let j=0;j<42;j++){
      let x=r(342,522),y=r(246,280);
      g.globalAlpha=.53+sin(t*2+j)*.45;
      box(g,p[7],x+sin(t+j)*5,y,r(1,9));
    }g.globalAlpha=1;
    for(let j=0;j<5;j++){
      let x=(768+51*j-t*(2+j*.4))%934-114,y=195+sin(j*5)*11;
      g.globalAlpha=.62;line(g,p[7],x,y,x+18,y);
      box(g,p[11],x-4,y,9);box(g,p[11],x,y-1,3,3);
    }g.globalAlpha=1;
  }
  if(!title){
    // Drifting rocks, orbital gantries and archipelagos specific to each leg.
    if([2,3,4,5].includes(id))for(let j=0;j<24;j++){
      let s=r(3,28),x=(r(1100)-speed*(.11+s/130)%1100+1100)%1100-220,y=r(-17,383);
      if(id===3||id===5){
        if(j%4===0) {
          g.globalAlpha=.65;line(g,p[12],x,-42,x-155,390,6);line(g,p[11],x+7,-42,x-148,390,2);
          for(let i=0;i<12;i++)box(g,p[13],x-13*i-7,36*i-42,23,12);
        }
      }else{
        g.globalAlpha=.67;
        poly(g,p[13],x-s,y,x-.5*s,y-.63*s,x+.6*s,y-s,x+s,y,x+s*.2,y+s*.68,x-s*.6,y+s*.44);
        poly(g,p[11],x-s,y,x-.5*s,y-.63*s,x+.6*s,y-s,x+s*.1,y-s*.41);
        line(g,p[10],x+s*.6,y-s,x+s,y);
      }
    }g.globalAlpha=1;
  }
  if(!title) movingHorizon(g,id,p,t,speed);
  let dx=round(speed*.48)%960;g.drawImage(port,-OFF-dx,-UP);if(dx)g.drawImage(port,800-dx,-UP);
  if(title){
    for(let [x,y] of [[29,195],[627,192],[587,283],[78,264]]){
      let v=sin(t*2.53+x);
      if(v>.1){glow(g,'#ff3722',x,y,7,v);box(g,'#ffce83',x,y,1,2);}
    }
  }
  for(let j=0;j<75;j++){
    let x=((r(960)-t*(5+r(32))-speed*r(.2,1.5))%960+960)%960-160;
    let y=r(92,396)+sin(t*r(.15,.8)+j)*6;
    g.globalAlpha=.45+.35*sin(j+t*3);
    box(g,j%3?p[7]:p[8],x,y,title?1:r(1,5));
  }g.globalAlpha=1;
}

// Paint the landmarks only once. Moving machinery is composited separately at flight time.
function specialHorizon(g,id,p,r,noise,u,v){
  if(id===1){
    // Wind farm on the shallows
    box(g,grad(g,0,209,0,322,'#63bec8','#26729c','#1c2856'),-160,211,960,246);
    for(let i=0;i<5200;i++){
      let y=r(211,350),x=r(-160,800);
      box(g,x>110&&x<310?'#d4ffef6e':r()<.5?'#174b725c':'#9bebf35c',x,y,r(1,24));
    }
    for(let i=0;i<17;i++){
      let x=i*59-155,h=r(6,40);
      poly(g,p[11],x-3,218,x,218-h,x+3,218);
      box(g,p[11],x-15,218-h,30,1);
    }
  }
  if(id===2){
    for(let j=0;j<48;j++){
      let x=r(-135,818),y=r(110,249),sz=r(3,37);
      poly(g,p[10],x-sz,y,x+sz,y-7,x-sz*.36,y+sz);
      poly(g,p[11],x+sz,y-7,x-sz*.36,y+sz,x+sz*.14,y+5);
      line(g,p[7],x-sz,y,x+sz,y-7);
    }
  }
  if(id===3||id===5){
    // Stars to the waterline, fragments of the old orbital lift
    box(g,grad(g,0,140,0,315,p[0]+'00',p[1],p[0]),-160,140,960,370);
    for(let j=0;j<860;j++)box(g,j%5?p[8]+'80':p[6],r(-160,800),r(0,348));
    if(id===3){
      for(let x of [8,92,542]){
        poly(g,p[13],x-8,-96,x+21,-96,x+56,321,x+9,321);
        line(g,p[10],x+14,-96,x+40,321,4);
        for(let j=0;j<9;j++){
          box(g,p[12],x-13+j*3,j*44,57,9);
          box(g,p[8],x-13+j*3,j*44,57,1);
        }
      }
    }else{
      oval(g,'#b4d2ea',62,591,423);
      oval(g,'#7068ae',62,598,427);
      oval(g,p[12],62,608,435);
      for(let x=-160;x<480;x++){
        let y0=608-sqrt(435*435-(x-62)**2);
        for(let y=Math.ceil(y0);y<356;y++){
          let k=noise((x-y)*.036,y*.052)+noise(x*.016-y*.043,y*.019)+noise(x*.08,y*.09)*.32;
          if(k>.14)box(g,k>.41?p[11]:p[13],x,y);
          if(k>.12&&k<.21&&r()<.12)box(g,p[6],x,y);
        }
      }
      for(let j=0;j<6;j++)line(g,p[j%3+2],-160,210+j*2,790,418+j*2);
    }
  }
  if(id===4){
    // Geothermal furnaces and molten slag
    for(let i=0;i<18;i++){
      let x=i*58-160,w=r(15,45),y=r(143,240);
      poly(g,p[12],x-w,y,x+w,y,x+w*.85,y+71,x+w*1.46,331,x-w*1.47,331,x-w*.7,y+75);
      for(let j=-.8;j<1;j+=.22)line(g,p[11],x+j*w,y,x+j*w*.75,y+72,2);
      for(let j=1;j<4;j++)box(g,p[13],x-w,y+5*j,2*w,3);
      box(g,p[8],x-w,y,2*w,2);glow(g,p[4],x,y,w*2,.73);
      cloud(g,r,noise,p,x,y,r(22,39),r(42,110),1,3);
    }
    box(g,grad(g,0,267,0,364,p[9],p[4],p[8]),-160,271,960,89);
    for(let i=0;i<1460;i++)box(g,r()<.6?p[12]:p[7],r(-160,775),r(271,356),r(2,33),r(1,3));
  }
  if(id===6){
    // A broken heliostat around the last sun
    for(let j=0;j<34;j++){
      if(j===7||j===21)continue;
      g.save();g.translate(u,v);g.rotate(j*tau/34);
      box(g,p[11],95,-8,37,16);
      box(g,p[12],95,-6,32,12);
      box(g,p[6],97,-6,30,1);
      box(g,j%2?p[8]:p[9],100,-4,20,8);
      box(g,p[7],96,0,32,1);box(g,p[7],132,-5,2,10);
      g.restore();
    }
    for(let y of [253,272]){
      box(g,p[11],-160,y,960,8);
      for(let i=-160;i<800;i+=41){
        box(g,p[6],i,y,33,2);line(g,p[11],i,y,i+41,y+29,3);
      }
    }
  }
}
function movingHorizon(g,id,p,t,speed){
  const r=seed(id*194+91);
  const xAt=(i,v=1)=>((i-speed*v)%1200+1200)%1200-190;
  if(id===1){
    for(let i=0;i<9;i++){
      let x=xAt(i*146,.22),y=r(104,181),w=r(26,51);
      poly(g,p[12],x-6,256,x-1,y,x+2,y,x+6,256);
      box(g,p[13],x-16,254,32,6);box(g,p[10],x-22,249,44,6);
      for(let j=0;j<3;j++){
        let a=t*.63+i*2+j*tau/3;
        poly(g,p[12],x,y,x+cos(a+.21)*w*.54,y+sin(a+.21)*w*.54,x+cos(a)*w,y+sin(a)*w);
        line(g,p[11],x,y,x+cos(a)*w,y+sin(a)*w);
      }
      oval(g,p[11],x,y,4);box(g,p[9],x-1,y-1,2,2);
    }
    for(let i=0;i<95;i++) {
      let x=xAt(r(1200),1.75),y=(r(430)+t*162)%430-48;
      line(g,'#d6fff633',x,y,x-4,y+9);
    }
  }
  if(id===3){
    for(let i=0;i<2;i++)box(g,p[11],-160,283+i*7,960,3);
    for(let i=0;i<13;i++){
      let x=xAt(i*74,-.47);
      box(g,p[13],x,257,72,26);box(g,p[11],x+3,258,66,19);
      box(g,p[10],x+6,254,61,4);box(g,p[8],x+1,275,70,1);
      for(let j=0;j<7;j++)box(g,r()<.21?p[12]:p[9],x+6+j*9,262,6,7);
    }
  }
  if(id===4)for(let i=0;i<90;i++){
    let y=330-((t*r(12,50)+r(360))%360);
    box(g,'#f5a64c88',xAt(r(1200),.57),y,1,3);
  }
  if(id===6){
    for(let i=0;i<16;i++){
      let x=xAt(i*73,.32),w=abs(sin(t*.54+i))*31+4;
      box(g,p[13],x-2,237,5,84);
      poly(g,p[12],x-w,208,x+w,196,x+w,235,x-w,247);
      poly(g,p[10],x-w+2,210,x+w-2,199,x+w-2,232,x-w+2,244);
      line(g,p[9],x-w,208,x+w,196);
    }
  }
}
