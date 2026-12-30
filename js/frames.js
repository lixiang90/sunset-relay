'use strict';
// Story tableaux are drawn in the game's own pixel grid. Time starts at each new line.
function rainVeil(g,t,density=130){
  for(let j=0;j<density;j++){
    const x=(j*149+960-(t*107)%960)%960-160,y=(j*91+t*(230+j%3*60))%552-96;
    line(g,j%3?'#bfd4fc55':'#fff6db9c',x,y,x-3,y+9);
  }
}


const ports=new Map();
function portIcon(i){
  if(ports.has(i))return ports.get(i);
  const g=surface(64,58),r=seed(i*31+7),p=skies[skiesAt(i)],k=silhouettes[i],deep='#14132e',plate='#40345f',shadow='#211e43',lt='#fff1c2',gold='#ffb854',fg=p[5],mid=p[10],top=tint(fg,'#fff3c7',.4);
  const B=(...args)=>box(g,...args),L=(...args)=>line(g,...args),P=(...args)=>poly(g,...args);
  g.translate(32,31);
  P(shadow,-25,6,-20,0,18,0,26,6,16,13,4,15,-6,20,-12,13,-21,11);
  P(plate,-25,6,-2,6,-6,18,-13,11,-22,9);
  P(mid,-25,6,-14,-2,10,-4,26,6,9,9,-18,8);
  P(top,-25,5,-10,-2,12,-2,22,4,10,2,-11,2);
  for(let j=-17;j<=16;j+=6)B(j%2?gold:fg,j,9,3,1);
  function tower(x,h,w){
    let y=6-h;
    B(shadow,x,y,w,h);B(fg,x,y,w,2);B(mid,x+1,y+1,2,h-1);B(lt,x,y,3);
    for(let j=4;j<h-1;j+=3)for(let n=3;n<w-1;n+=3)B(r()>.25?gold:mid,x+n,y+j,2);
  }
  function dial(x,y,d){
    for(let j=0;j<40;j++)B(j%3?fg:lt,x+d*cos(j*tau/40),y+d*sin(j*tau/40),2,2);
  }
  if(isBreak(i)){
    if(i===19)g.drawImage(makeFrame(12)[1],-31,-34,62,60);
    else{
      dial(0,-6,16);dial(0,-6,12);
      if(i===9){oval(g,deep,0,-5,10);L(lt,0,-5,-5,-11,2);L(gold,0,-5,6,-8,2);}
      else{oval(g,gold,0,-5,8);oval(g,lt,0,-5,5);twinkle(g,0,-5,9);}
    }
  }else if(k==='tower'||k==='buoy'||k==='wind'||k==='crane'){
    tower(-5,24,9);tower(-14,10,9);tower(3,8,11);
    if(k==='wind')for(let j=0;j<3;j++){
      let a=j*tau/3+.24;
      P(top,-1,-11,17*cos(a),-11+17*sin(a),10*cos(a+.38),-11+10*sin(a));
    }
    else if(k==='crane'){L(top,-17,-18,18,-18,2);L(gold,16,-17,16,-6);B(plate,11,-7,10,6);L(mid,-14,-18,0,-24);L(mid,0,-24,16,-18);}
    else{
      B(fg,-8,-15,15,5);B(lt,-5,-15,8,3);L(gold,0,-16,0,-24);
      twinkle(g,0,-23,3);if(i===8)P('#fff9bf93',4,-13,29,-19,29,-9);
    }
  }else if(k==='rail'||k==='deck'){
    tower(-15,14,6);tower(10,19,7);
    B(shadow,-24,-5,48,5);B(lt,-24,-6,48);B(gold,-19,-13,34,7);B(top,-19,-14,34);
    for(let j=-17;j<14;j+=4)B(deep,j,-11,3,3);
    L(fg,-15,-12,13,-22);L(fg,13,-22,24,-15);
  }else if(k==='cross'||k==='float'){
    tower(-15,12,9);tower(4,14,12);tower(-8,20,16);
    B('#ff5e6d',-3,-19,6,16);B('#ff5e6d',-8,-14,16,6);L(lt,-2,-19,-2,-4,3);L(lt,-7,-13,5,-13,3);
  }else if(k==='mirror'||k==='arch'||k==='ring'||k==='clock'){
    dial(-1,-6,15);dial(4,-6,12);P(fg,-9,-6,1,-21,7,-6,2,7);P(lt,-9,-6,1,-21,1,-6);
    P(mid,1,-6,-9,-6,2,7);twinkle(g,0,-20,2);
  }else if(k==='tree'||k==='awning'){
    for(let x of [-13,12,0]){
      const y=x?-1:-8;
      B(plate,x-2,y,4,8-y);
      for(let j=0;j<3;j++){
        P(j%2?mid:fg,x-9,y-4*j,x,y-4*j-9,x+9,y-4*j);L(lt,x-9,y-4*j,x,y-4*j-9);
      }
    }
  }else{
    for(let x=-16;x<16;x+=7)tower(x,round(r(9,24)),8);
    if(k==='furnace')for(let x of [-13,1])twinkle(g,x,-18,4,'#ff622f');
    if(i===0){L(gold,1,-4,1,-23);P(lt,2,-22,15,-8,2,-8);P('#f55837',0,-17,-15,-7,0,-7);}
  }
  const out=outlined(g.canvas);ports.set(i,out);return out;
}
function umbrella(g,x,y,t,tilt=0){
  g.save();g.translate(round(x),round(y));g.rotate(tilt);
  const A='#521a3d',L='#fff29b',Y='#febc33',M='#f38425',D='#c94725';
  line(g,A,0,-13,0,87,4);line(g,L,0,19,0,87,1);
  oval(g,A,-6,86,9);oval(g,Y,-6,86,6);box(g,'#3f2342',-9,78,6,9);
  poly(g,A,-74,38,-63,17,-44,3,-14,-5,5,-6,42,1,64,16,75,37,59,33,41,37,22,33,2,40,-21,34,-37,37,-56,33);
  for(const [a,b,c,h,u,v,w,k,col] of [
    [-71,34,-61,19,-46,6,1,-4,M],[-69,34,0,-4,-23,12,-41,31,Y],
    [-40,34,-29,14,-12,2,0,-4,L],[-40,34,0,-4,13,9,0,36,Y],
    [1,37,0,-4,31,9,41,34,M],[41,34,0,-4,41,3,70,33,Y],
    [70,33,41,3,61,18,71,34,D]
  ])poly(g,col,a,b,c,h,u,v,w,k);
  line(g,L,-59,16,-41,4,2);line(g,L,-41,4,-3,-4,2);
  for(let k of [-67,-40,0,42,70]){
    box(g,L,k,35,2,3);const z=(t*60+69+k)%46;box(g,'#fff6d9bb',k-1,40+z,1,z<3?3:2);
  }
  g.restore();
}
function roof(g,t,sea){
  weather(g,0,t,true);box(g,grad(g,0,-80,0,235,'#283262bd','#9d436a24','#2b274383'),-160,-96,960,552);
  const n='#171734',a='#322345',b='#51355b',c='#e67a70',shine='#ffe4b2';
  if(!sea){
    for(let u of [-115,27,528,701]){
      box(g,n,u,48,6,204);box(g,b,u+3,48,3,204);
      box(g,a,u-11,65,27,4);box(g,n,u-8,56,4,8);box(g,c,u-7,55,2,3);
      for(let k=0;k<2;k++)for(let j=0;j<52;j++){
        let x=u+10*j;box(g,a,x,59+k*6+sin(pi*j/51)*(39-k*5),11,1);
      }
    }
    for(let x=-160;x<800;x+=42){
      box(g,a,x,178,3,80);box(g,n,x,178,42,3);box(g,b,x,201,42);
    }
    box(g,a,-160,226,960,160);box(g,c,-160,226,960,2);
    box(g,n,48,129,103,106);box(g,b,51,132,87,104);box(g,'#ac554f',51,133,86,7);box(g,'#191c39',58,148,72,45);
    box(g,'#faaf6d',62,151,64,10);lettering(g,'TICKET',75,153,n);
    for(let j=0;j<4;j++)box(g,'#eca877',62+j*17,173,11,8);
    box(g,n,68,202,45,5);box(g,shine,77,203,14,4);glow(g,'#ff9257',89,156,42,.3);
    let x=351; // windblown coat, loose tie and long hair under the awning
    for(let j of [-1,1]){
      line(g,n,x+4*j,187,x+10*j,222,5);box(g,n,x+10*j-5,220,12,6);
    }
    poly(g,n,336,144,354,138,366,164,374,195,337,199,322,193,337,162);
    poly(g,b,340,147,355,148,348,176,327,193,340,165);
    poly(g,c,359,148,362,155,366,174,372,192,365,189);
    oval(g,n,350,134,13,16);
    for(let j=0;j<6;j++){
      const y=157+j*3+sin(j/2+t*3)*3;
      poly(g,j<3?a:n,347,124+j*3,326,145+j,282+j*4,y,314,y-1,339,y-7);
    }
    line(g,shine,339,135,335,146);
    line(g,n,340,157,325,170,6);line(g,n,325,170,320,155,6);
    umbrella(g,330,88,t,.14+.02*sin(3*t));
    for(let j=0;j<38;j++)box(g,'#ffbc9677',j*161%840-110,229+j*37%46,10+j%14);
  }else{
    box(g,grad(g,0,151,0,322,'#b76772','#46376a','#161d3f'),-160,151,960,330);
    for(let j=0;j<286;j++){
      let x=j*157%980-164+sin(t*1.7+j)*7,y=154+j*89%160;
      box(g,abs(x-410)<24+(y-150)*.66?'#ffd988':j%2?'#aa7395':'#604879',x,y,j%25+3,1+j%2);
    }
    const y=165+sin(t*2)*4;
    g.save();g.translate(317,round(y));g.rotate(.06*sin(t*2));
    oval(g,'#2a2245',0,38,86,7);oval(g,'#ffb552',0,37,62,5);
    umbrella(g,0,34,t,pi);
    poly(g,n,-34,-6,-20,-18,3,-33,31,3,-32,3);oval(g,n,17,-22,13);
    line(g,shine,20,-35,27,-31,2);g.restore();
    for(let j=0;j<18;j++)box(g,'#ffe4b8aa',238+j*9+sin(t+j)*8,y+37+j%4*3,11);
  }
  rainVeil(g,t);
}
function cityTrain(g,t,clock){
  weather(g,clock?0:5,t,false,10*t);box(g,'#120e3560',-160,-96,960,552);
  const n='#12112b',m='#383358',l='#736083',a='#ff9e66',h='#ffe092';
  if(clock){
    const gap=min(160,t*7);
    for(let s of [-1,1]){
      g.save();g.translate(round(320+s*(128+gap)),0);
      box(g,n,-109,-86,218,390);box(g,m,-105,-65,210,370);
      for(let j=-4;j<=4;j++){
        box(g,n,j*22,12,12,265);box(g,l,j*22+1,12,1,238);
        for(let k=0;k<15;k++)box(g,j*k%3?h:a,j*22+3,k*18,4,3);
      }
      box(g,h,-s*105,-16,3,290);box(g,n,-118,223,236,52);
      for(let j=0;j<11;j++)box(g,a,-105+j*20,228,12,3);
      g.restore();
    }
    for(let [rad,col] of [[99,n],[95,a],[92,m],[87,n],[84,l],[81,n],[72,m]])oval(g,col,320,146,rad);
    for(let j=0;j<60;j++){
      let u=cos(j*pi/30),v=sin(j*pi/30);
      line(g,j%5?h:a,320+u*81,146+v*81,320+u*(j%5?78:69),146+v*(j%5?78:69),j%5?1:3);
    }
    for(let r of [65,53])for(let j=0;j<102;j++)box(g,l,320+cos(j*tau/102)*r,146+sin(j*tau/102)*r,2,2);
    line(g,h,320,146,278,95,3);line(g,a,320,146,348,109,4);line(g,'#ff7366',320,146,320+67*sin(t/4),146-67*cos(t/4),2);
    oval(g,a,320,146,9);oval(g,h,320,146,6);twinkle(g,320,146,6);
  }else{
    const r=seed(51);
    g.save();g.translate(round(-t*4%300),round(sin(t*1.4)*2));
    for(let j=-1;j<=3;j++){
      let x=j*300+14;
      poly(g,n,x-12,196,x+305,196,x+287,229,x+209,240,x+38,240);
      for(let k=0;k<3;k++){
        const y=r(91,145);box(g,m,x+k*93+7,y,81,202-y);box(g,l,x+k*93+7,y,81,3);
        line(g,m,x+k*93+32,y,x+k*93+32,y-42,3);box(g,a,x+k*93+32,y-42,2,2);
        for(let p=0;p<6;p++)for(let v=0;v<8;v++){
          const u=x+k*93+13+p*12;box(g,r()>.35?a:n,u,y+11+v*9,8,6);box(g,h,u,y+11+v*9,5,1);
        }
      }
      box(g,n,x,153,290,59);box(g,l,x,155,290,2);box(g,a,x,199,289,3);
      for(let z=0;z<9;z++){
        let u=x+6+31*z;box(g,m,u,164,28,30);box(g,z%3?'#ffbc75':'#ffd680',u+2,166,24,24);
        box(g,a,u+3,167,23,3);box(g,n,u+13,166,1,26);box(g,n,u,178,28,1);
        if(z===2){box(g,'#fff1a9',u+11,169,6,18);box(g,'#fff1a9',u+5,175,18,6);}
        else if(z%4){oval(g,m,u+6,182,3);box(g,m,u+3,184,7,7);}
        if(z%3)glow(g,'#ff914e',u+13,177,25,.33);
      }
      for(let n1=0;n1<4;n1++){box(g,m,x+19+n1*70,212,56,11);box(g,'#7af8fe',x+25+n1*70,220,44,2);}
    }
    g.restore();
    for(let j=0;j<23;j++){
      let x=(j*91+t*3)%941-150,y=(j*83+t*6)%245;
      poly(g,'#292946',x,y,x+5,y-8,x+20,y,x+6,y+3);line(g,l,x,y,x+6,y-8,2);
    }
  }
  for(let j=0;j<86;j++)box(g,j%2?'#ffe1af':'#ed8249',j*117%890-110+sin(t+j)*9,255-(j*81+t*19)%277,2,j%3+1);
}
function doorway(g,t,open=false){
  const n='#0c1024',m='#292440',l='#55415a',h='#ffe9a1',a='#f09060';
  box(g,grad(g,0,-55,0,280,n,'#41304c',n),-160,-97,960,554);
  const gap=open?min(113,3+37*t):1;
  for(let i=0;i<21;i++)box(g,m,i*50-160,-96,3,363);
  for(let i=-6;i<=6;i++)line(g,l,320+i*15,222,320+i*114,405,2);
  box(g,n,226,-2,189,227);box(g,l,231,4,179,220);box(g,n,235,8,171,216);
  box(g,grad(g,0,60,0,225,a,h),244,14,152,210);
  box(g,m,244,14,152-gap,208);
  box(g,l,244,14,152-gap,2);
  for(let u of [38,159]){box(g,n,253,u,133-gap,46);box(g,m,255,u+2,128-gap,42);}
  box(g,n,265,96,max(13,104-gap),17);box(g,a,268,98,max(7,98-gap),2);
  box(g,n,367-gap,118,19,32);oval(g,a,376-gap,131,6);oval(g,h,376-gap,129,4);
  poly(g,'#ffaa644f',243,223,396,223,712,455,71,455);
  poly(g,'#ffc37266',396-gap,223,396,223,721,455,631-gap*3,455);
  glow(g,'#ffb05c',392-gap*.45,144,48+gap,.24+gap/244);
  for(let j=0;j<126;j++)box(g,'#ffcd866c',(j*137+t*6)%900-130,258-(j*53+t*6)%280,1+j%2,1);
  for(let j of [0,.5]){
    let u=t-j;if(u<0||u>1.6)continue;
    g.globalAlpha=1-u/1.6;
    for(let n=0;n<76;n++)box(g,h,318+cos(n*tau/76)*u*40,128+sin(n*tau/76)*u*40,1,2);
  }
  g.globalAlpha=1;
}
function storyFrame(g,d,row,t){
  if(row.pass){boardingPass(g,t);return true;}
  if(d.kind==='opening'&&d.page===4){morningPost(g,t,1);return true;}
  if(d.kind==='opening'&&d.page===10){evidenceFrame(g,0,t);return true;}
  if(d.kind==='opening'&&d.page===17){roof(g,t,false);return true;}
  if(d.kind==='wreck'&&d.page<=1){roof(g,t,true);return true;}
  if(d.kind==='post'&&row.cut){
    if(d.i===9){cityTrain(g,t,true);return true;}
    if(d.i===19||d.i===23){cityTrain(g,t,false);return true;}
  }
  if(d.kind==='post'&&d.i===FINAL&&(row.id===-1&&d.page<14||row.text==='咚。')){
    doorway(g,t,row.text==='咚。');return true;
  }
  return false;
}


// Each destination has its own company, light and souvenirs for the final photograph.
function farewell(g,kind,t){
  const views=[0,3,6,6,5,4,1,2,0,3,1,6,6],pairs=[[3,0],[5,6],[0,6],[2,1],[0,1],[0,2],[5,4],[7,0],[0,3],[0,4],[5,0],[6,0],[1,7]];
  weather(g,views[kind],t,false,t*4);
  box(g,grad(g,0,182,0,347,'#0e102300','#0e1023aa','#0e1023'),-160,151,960,335);
  const [a,b]=pairs[kind];
  glow(g,crew[b].tone,122,138,159,.36);
  for(let j=0;j<3;j++){
    const x=79+j*60;twinkle(g,x,54+sin(t+j)*13,j===1?5:2);
  }
  actor(g,a,75,t,1,true,'笑',.91,293);
  actor(g,b,179,t,-1,true,'笑',.97,309);
  box(g,grad(g,0,250,0,335,'#0c0d2100','#0c0d21'),-160,249,960,133);
  for(let j=0;j<47;j++){
    let y=(j*37+t*(8+j%5))%419-78,x=(j*143+sin(t+j)*16)%880-98;
    let w=round(4+3*sin(t+j));box(g,j%3?'#fff2b1aa':'#fc8e7e99',x,y,w,3);box(g,'#ffc586',x,y,w);
  }
}
