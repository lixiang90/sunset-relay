'use strict';
// Evidence is drawn at its native resolution, then magnified like a rostrum shot.
const keepsakes=[];
function keepsake(id){
  if(keepsakes[id])return keepsakes[id];
  const g=surface(122,88),r=seed(912+id);
  const ink='#141532',plum='#553553',wood='#934860',copper='#c77652',gold='#f6ae59',ivory='#fff0bf',peach='#ffda92',cool='#54768e',ice='#8ec2c3',blue='#3c436b',aqua='#9cfcda',red='#cd484a';
  const B=(...v)=>box(g,...v),P=(...v)=>poly(g,...v),L=(...v)=>line(g,...v),O=(...v)=>oval(g,...v);
  const rim=(x,y,r,cols)=>cols.forEach((c,j)=>O(c,x,y,r-j));
  g.translate(61,44);
  if(id===0||id===4||id===5){
    // Torn graph paper, contact print, manifest.
    for(let j=0;j<2;j++){
      g.save();g.translate(-8+6*j,2-j*2);g.rotate(j===0?-.17:.045);
      B(plum,-43,-29,89,63);B(j?ivory:peach,-43,-31,88,62);
      if(j){
        if(id===0){
          for(let x=-40;x<44;x+=7)L('#ddbc93',x,-31,x,30);
          for(let y=-29;y<31;y+=7)L('#ddbc93',-43,y,44,y);
          B('#cf6b50',-33,-31,1,62);
          for(let i=0;i<9;i++)O(wood,-43,i*7-27,2);
          lettering(g,'13-1',-29,-15,blue,2,1,2,1);
          L(blue,1,-10,7,-10,2);L(blue,1,-6,7,-6,2);
          lettering(g,'13',12,-15,red,2,2,2);
          L(red,19,10,23,14,2);L(red,23,14,33,3,2);
          B(copper,-32,21,13,4);B(peach,-29,21,7);
        }
        if(id===4){
          B(ink,-40,-28,82,51);B(cool,-39,-27,80,48);B(ice,-39,-27,80,27);
          for(let i=0;i<10;i++)B('#e7d9be',r(-38,26),r(-27,-13),r(2,12),2);
          P(blue,-39,0,-19,-10,-8,-10,-5,-17,1,-9,18,-6,40,-9,40,16,-39,16);
          for(let j=0;j<5;j++){
            let x=-29+j*15,y=j%2?-3:-7;
            B(ink,x-6,y+9,13,12-y);B(j===2?wood:blue,x-5,y+10,10,10-y);B(ice,x-2,y+10,4,4);
            O(j===2?copper:ink,x,y+3,6,8);B(peach,x-4,y+2,8,7);B(plum,x-3,y+4,2,1);B(plum,x+2,y+4,2,1);
            B(j===2?gold:cool,x-6,y-2,12,3);B(ivory,x-4,y-1,5);
          }
          B(ink,-20,14,12,7);B(ink,-19,12,8,4);
          for(let j=0;j<5;j++)B(peach,-20+2*j,13-j%2,1,4);
          for(let j=0;j<8;j++)B(plum,6+4*j,27,2,1);
        }
        if(id===5){
          for(let j=0;j<9;j++){B('#cb9979',-33,j*5-18,66,1);B(plum,-31,j*5-20,r(8,25),1);}
          B(wood,-34,-27,34,3);
          for(let j=0;j<6;j++){O(red,15,2,13-2*j,18-2*j);O(peach,15,3,12-2*j,16-2*j);}
          P('#376455',-29,24,-24,9,-12,0,8,-2,2,6,5,7,-2,16,-11,19);
          P('#748c4f',-29,24,-24,9,-12,0,8,-2,-4,4);
          L('#c0c771',-34,28,2,2,2);
          for(let i=0;i<4;i++)L('#abb85b',-24+i*5,21-i*4,-22+i*6,14-i*4);
        }
      }
      g.restore();
    }
    B(plum,23,-34,10,9);B(gold,24,-34,8,8);B(wood,25,-32,6,5);B(ivory,23,-35,9,2);
    if(id===0){
      L(plum,-13,29,45,11,6);L(gold,-13,27,45,9,4);L(ivory,-10,26,42,10);
      rim(44,8,10,[plum,copper,gold,ivory,gold,copper,wood,plum]);
      L(gold,-9,27,-7,35,4);L(gold,-2,25,0,31,3);
    }
  }else if(id===1){
    O(plum,0,28,32,7);rim(0,-28,9,[ink,copper,gold,ivory,copper,plum,ink]);
    for(let s of [-1,1]){
      g.save();g.scale(s,1);
      P(wood,0,-25,13,-22,21,-10,25,10,32,18,32,23,0,25);
      P(s===1?copper:gold,0,-24,11,-22,19,-9,22,9,28,16,0,20);
      P(s===1?wood:copper,9,-20,16,-13,21,9,25,16,15,18);
      L(peach,0,-16,15,-16,2);L(plum,0,-12,18,-12,2);
      L(wood,0,9,23,8,2);L(ivory,0,11,24,10);
      B(gold,0,17,29,3);B(ivory,0,18,31);g.restore();
    }
    O(ink,0,24,29,4);rim(-2,27,6,[wood,copper,gold,peach]);
    B(ivory,-9,-7,3,14);B(ivory,-12,1,2,6);
    for(let j of [-1,1]){L(gold,j*32,-19,j*42,-26,2);L(peach,j*36,-10,j*48,-12,2);}
  }else if(id===2){
    L(wood,0,8,0,-30,4);L(gold,-1,15,-1,-30,2);
    L(gold,0,-30,5,-35,3);L(gold,5,-35,11,-35,3);L(gold,11,-35,14,-28,3);L(ivory,12,-35,14,-31);
    P(copper,-49,-2,50,-2,36,14,15,25,0,29,-19,24,-35,15);
    P(gold,-47,-2,29,-2,20,17,0,28,-31,13);
    P(peach,-23,0,-16,13,-2,25,3,25,14,11,18,-1);
    for(let n of [-45,-24,0,23,45])L(copper,n,1,0,28);
    O(wood,0,-2,49,9);O(cool,0,-2,46,7);O(ice,-3,-1,37,5);
    for(let i=0;i<18;i++)B(ivory,r(-36,28),r(-5,2),r(2,7),1);
    L(gold,0,-16,0,1,4);L(ivory,-1,-15,-1,-1);L(wood,0,28,0,34,3);
    for(let i=0;i<15;i++){let x=r(-47,47),y=r(-37,-11);if(abs(x)>15)L(ice,x,y,x-2,y+4);}
  }else if(id===3){
    rim(0,-35,8,[wood,gold,copper,plum]);B(gold,-6,-35,12,9);B(peach,-4,-34,3,7);
    rim(0,3,32,[plum,wood,gold,ivory,gold,copper,plum,cool,peach,ivory]);
    O(ivory,0,3,22);
    for(let j=0;j<60;j++){
      const a=j*tau/60,R=j%5?21:18;
      L(j%5?copper:plum,cos(a)*R,3+sin(a)*R,cos(a)*22,3+sin(a)*22,j%5?1:2);
    }
    for(let i=0;i<4;i++){
      let a=i*pi/3-pi/2;
      L(red,cos(a)*26,3+sin(a)*26,cos(a)*32,3+sin(a)*32,3);
    }
    L(blue,1,3,11,12,3);L(red,0,3,16,12,2);rim(0,3,4,[ink,copper,gold]);
  }else{
    for(let j=0;j<11;j++)B(blue,-53,29+j%4,r(17,108),2);
    P(blue,-33,-27,-21,-35,33,-35,33,24,22,32,-33,32);
    P(cool,-33,-29,-21,-36,33,-36,22,-29);
    B(ice,-34,-29,55,58);B(ivory,-33,-28,48,55);B(peach,-33,22,48,5);
    B(blue,-34,-8,55,3);B(copper,10,-14,8,3);B(copper,10,0,8,3);
    B(wood,-28,29,7,5);B(wood,11,29,7,5);B(gold,1,32,33,3);B(ivory,1,32,32,1);
    B(red,-28,-20,15,8);B(peach,-27,-18,8,2);B(cool,-23,-1,18,17);B(ice,-22,0,16,13);
    P(ivory,-22,11,-15,3,-8,13,-22,13);
    for(let i=0;i<8;i++){let x=37+i*2,v=round(2+abs(sin(i))*6);B(aqua,x,-v,1,2*v+1);}
  }
  return keepsakes[id]=outlined(g.canvas);
}
function evidenceFrame(g,id,t){
  const z=min(1,t*2.5);
  box(g,'#16132c',-160,-96,960,552);
  for(let j=-3;j<12;j++){
    const y=j*46;
    box(g,j%2?'#522d40':'#48293e',-160,y,960,44);
    for(let x=0;x<65;x++)box(g,x%2?'#643a47':'#39233a',(x*397+j*203+6400)%960-160,y+4+x*13%36,11+x*13%46);
  }
  box(g,grad(g,0,-42,0,300,'#100e2bf8','#17123699','#121238fb'),-160,-96,960,552);
  glow(g,'#f2954a',302,117,245,.56);
  g.save();g.translate(325,138);
  for(let j of [-1,1]){
    g.save();g.translate(j*223,30-j*22);g.rotate(.14*j);
    box(g,'#14142c',-68,-56,138,100);box(g,'#a07362',-72,-61,138,100);
    for(let n=0;n<13;n++)box(g,'#855252',-65,-54+6*n,87+n*71%39,2);
    box(g,'#ae5e4f',28,-55,27,23);box(g,'#b78866',32,-51,19,15);
    g.restore();
  }
  g.rotate((id%2?1:-1)*.07);g.scale(2.48+.14*z,2.48+.14*z);
  g.drawImage(keepsake(id),-61,-44);g.restore();
  for(let j=0;j<72;j++){
    const x=(j*79+t*6)%600+20,y=(j*41-t*6+2500)%290;
    box(g,'#ffe1a766',x,y,j%4?1:2,1);
  }
  twinkle(g,400,85,3+sin(t*4)*2);
}

function dispatchFrame(g,stamp,t){
  const [i,code]=({delivered:[0,'DELIVERED'],reverse:[0,'TRANSFER'],surrender:[1,'CLEARED'],silence:[1,'MISSING'],origin:[2,'RECEIVED']})[stamp];
  const fg=['#a13e37','#62355c','#255369'][i],seal=stamp==='silence'?'#583859':'#ba3a36';
  const k=1-min(1,t*2.7);
  weather(g,[0,5,6][i],t,false,t*1.5);
  box(g,'#0d0c2cbb',-160,-96,960,552);
  glow(g,'#ffa252',320,148,196,.39);
  g.save();g.translate(320,145+k*k*50);g.rotate(-.05+.02*i-.13*k);
  box(g,'#0e1227a8',-147,-71,304,164);
  box(g,'#dfa878',-152,-80,304,160);
  box(g,'#ffe4ab',-150,-79,300,156);
  for(let j of [-1,1])for(let x=-150;x<140;x+=16)poly(g,x%32===-6?fg:'#436379',x,j*78,x+9,j*78,x+15,j*71,x+6,j*71);
  box(g,fg,-133,-57,72,15);
  lettering(g,'AIR  MAIL',-124,-53,'#ffe6b9');
  lettering(g,'NO. 0'+(i===2?'00':i?'20':'10'),-49,-54,fg);
  for(let j=0;j<7;j++)box(g,'#c08761',-132,12*j-27,j===6?97:193,1);
  if(stamp==='reverse'){
    let y=0;
    for(let j=0;j<10;j++){
      let x=-120+j*20,v=round(sin(j*2.4)*19);
      if(j)line(g,fg,x-20,y,x,v,2);
      oval(g,fg,x,v,4);oval(g,'#ffee9a',x,v,2);y=v;
    }
    poly(g,seal,58,3,62,3,62,32,68,32,60,42,52,32,58,32);
  }else{
    for(let j=0;j<4;j++){
      let y=-18+j*12;
      for(let u=0;u<5-j%2;u++)box(g,fg,-130+u*34,y,20+u*2-j*3,3);
    }
    lettering(g,stamp==='silence'?'17:00':'16:20',-130,30,fg,2,2,2);
  }
  for(let j=0;j<24;j++)box(g,fg,-131+j*6,56,1+j%3,6);
  g.drawImage(keepsake([1,3,0][i]),68,-65,64,46);
  let b=min(1,max(0,(t-.24)*7));
  if(b){
    g.translate(86,24);g.rotate(-.22);g.scale(2-b,2-b);g.globalAlpha=b;
    for(let j=0;j<132;j++)if(j%13)box(g,seal,cos(j*tau/132)*34,sin(j*tau/132)*34,2,2);
    box(g,seal,-35,-9,71,18);lettering(g,code,-code.length*3,-3,'#ffe5ae');
    for(let j of [-1,1])for(let u=-1;u<2;u++)twinkle(g,u*12,j*18,2,seal);
  }
  g.restore();
}
