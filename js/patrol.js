'use strict';
// The white wave appears on the signed issue slip, the gunboat and Lark 03.
function waveCrest(g,x,y,k=1){
  g.save();g.translate(x,y);g.scale(k,k);
  poly(g,'#f4f6e9',-23,6,-14,2,-6,-9,3,-13,13,-12,19,-7,7,-8,4,-4,6,0,12,2,22,0,15,6,5,7,-3,2,-12,7);
  line(g,'#b2ddef',-16,10,14,10,2);g.restore();
}
function truceChart(g,t,u=null){
  const night='#11142c',left='#83efe3',right='#ff9075',gold='#ffd374',r=seed(2303);
  box(g,grad(g,0,0,0,340,'#121833','#213355','#162033'),-160,-96,960,552);
  const bank=(y,k)=>(k?509:110)+sin(.021*y+4*k)*44+sin(y*.05)*12+sin(y*.11)*6+sin(y*.34)*4;
  for(let j=0;j<2;j++){
    for(let y=-100;y<460;y+=2){
      const x=bank(y,j)+r(-4,5),d=j?-1:1;
      box(g,j?'#57364d':'#235565',j?x:-161,y,j?810-x:x+161,2);
      for(let i=1;i<=4;i++)box(g,j?'#ff9481'+'49':'#a4ebfc55',x+d*i*15,y,1,2);
      box(g,j?right:left,x,y,2,2);
      for(let i=0;i<7;i++)box(g,i%3?'#ffffff20':night+'4a',x-d*r(15,246),y,r(1,11),2);
    }
  }
  for(let n=0;n<68;n++){
    let x=r(142,483),y=r(-90,439);
    oval(g,'#465477',x,y,r(2,10),r(1,5));box(g,'#687d92',x-2,y-2,4,2);
  }
  for(let x=-160;x<800;x+=32)box(g,'#86b4c321',x,-96,1,560);
  for(let y=-96;y<465;y+=32)box(g,'#86b4c321',-160,y,960,1);
  const Y=141;
  for(let i=0;i<175;i++){
    const a=i*tau/175;
    for(const rad of [67,101])box(g,'#9ce8ec38',320+rad*cos(a),Y+rad*sin(a),1+i%2,1);
    if(i%2===0)box(g,'#ffe7ae80',317+sin(.07*i)*8,i*3-94,2,4);
  }
  for(let j=0;j<2;j++){
    const x=j?532:103,c=j?right:left;
    box(g,night,x-72,70,146,41);box(g,c,x-72,70,146,2);
    printInk(g,j?'镜庭统辖区':'沿海自治联盟',x-(j?50:60),98,20,c);
    printInk(g,j?'天镜管制区':'霞湾港',x-(j?35:20),179,14,'#faf5d6');
    for(let m=0;m<6;m++){
      const d=j?-1:1,X=x+d*(80+sin(m*2)*24+cos(t+m)*5),y=34+41*m;
      poly(g,c,X+5*d,y,X-7*d,y-5,X-5*d,y,X-7*d,y+5);
    }
    glow(g,c,x,Y,35,.5);oval(g,night,x,Y,8);twinkle(g,x,Y,6,c);
  }
  for(let j=0;j<2;j++)for(let i=0;i<55;i++){
    const x=108+i*8;box(g,'#fff6db94',x,Y+8*j-4,6,1);
  }
  box(g,night,287,76,66,23);printInk(g,'钟塔',304,93,16,gold);
  poly(g,night,313,145,316,111,320,105,325,111,329,145);box(g,gold,318,111,4,28);
  if(u!=null){
    for(let j=0;j<11;j++){
      const f=(u*2+j*.36)%1;
      const X=126+f*390,y=38+(j*41)%200;
      line(g,j%2?left:right,X,y,X+10,y+5);
      if(f>.53&&f<.73)glow(g,'#fb5431',X,y,33,.52);
    }
    for(const x of [247,308,365])mirrorWing(g,x,51+sin(x+t)*6,t,.32,.41);
  }else{
    const x=112+198*(t*.072%1);g.drawImage(smallCraft(-1),round(x)-20,Y-18,40,36);
    twinkle(g,x-5,Y-10,3);twinkle(g,x-5,Y+10,3);
    box(g,night,224,184,192,32);printInk(g,'白灯邮路  /  中立通行',237,205,15,'#ffe7ae');
  }
  for(let j=0;j<28;j++)box(g,'#060a241f',-160,(j*15+t*5)%405,960,1);
}
function issueDesk(g,t){
  deskLight(g,t);
  const ink='#342039',paper='#ffe0ac',gold='#ffc364',red='#ae453a';
  g.save();g.translate(323,141);g.rotate(-.035);
  box(g,'#2616369c',-170,-85,357,192);box(g,'#be8259',-176,-91,356,189);
  box(g,paper,-176,-93,353,186);box(g,'#293655',-168,-85,337,33);
  waveCrest(g,-142,-68,.83);printInk(g,'霞湾邮航局　/　武装邮航签领单',-113,-62,16,'#fff1cf');
  for(let i=0;i<5;i++)box(g,'#a9674e',-164,-22+25*i,328,1);
  for(let x of [-62,21])box(g,'#a9674e',x,-44,1,123);
  for(const [i,a,b,c] of [[0,'雨燕七号','壹 架','七中队  /  陆遥'],[1,'脉冲炮','壹 组','自卫许可'],[2,'扇形弹','壹 箱','破障许可'],[3,'双燕弹','贰 匣','引信已查'],[4,'白翼灯','贰 盏','点灯复核']]){
    const y=-28+i*25;
    printInk(g,a,-155,y,15,ink);printInk(g,b,-47,y,15,ink);printInk(g,c,34,y,15,ink);
  }
  g.translate(132,42);g.rotate(-.2);box(g,red,-32,-16,67,32);box(g,paper,-30,-14,63,28);
  printInk(g,'验  讫',-23,8,20,red);g.restore();
  g.save();g.translate(105,138);g.rotate(-.32);
  box(g,ink,-38,-68,76,132);box(g,'#183b56',-35,-65,70,125);
  box(g,'#47968c',-31,-60,62,115);box(g,'#263452',-28,-57,56,108);
  waveCrest(g,0,-32);lettering(g,'07',-16,-8,gold,2,3,3);
  for(let i=0;i<3;i++)box(g,'#ffbe67',-22,26+i*6,44,3);
  g.restore();
  g.save();g.translate(551,128);g.rotate(.36);
  for(let [a,b] of [[27,ink],[24,gold],[17,'#85503e'],[14,'#5e3442']])oval(g,b,0,-40,a);
  box(g,ink,-10,-17,22,79);box(g,gold,-7,-19,15,78);box(g,'#f6e8a2',-4,-22,5,78);
  for(let j=0;j<3;j++)box(g,gold,5,25+j*13,j===1?20:13,7);
  twinkle(g,-16,-54,3+sin(t*2));g.restore();
}
function whiteLight(g,t){
  deskLight(g,t);
  const n='#191d39',ivory='#ffffce';
  for(const [c,r] of [['#150f26a4',112],['#1d1731',105],['#897079',98],['#383146',94],['#765061',83],['#221d36',79],['#c6c1a3',70],['#757891',67]])oval(g,c,318,141,r);
  for(let i=0;i<12;i++){
    let a=tau*i/12,x=318+cos(a)*88,y=141+sin(a)*88;
    oval(g,n,x,y,5);line(g,'#d09b78',x-2,y,x+2,y-2,2);
  }
  const light=.83+.08*sin(t*3);
  oval(g,'#c9f1ec',318,141,61);oval(g,ivory,318,141,53);
  for(let y=-45;y<51;y+=8)box(g,'#ffba76',275,141+y,88,3);
  glow(g,'#fff5c6',318,141,158,light);glow(g,'#f4924e',318,141,260,.49);
  for(const [x,y,u,v] of [[270,110,302,134],[302,134,300,146],[300,146,324,178],[300,146,269,171],[324,178,331,204],[324,178,350,185]])line(g,'#765869',x,y,u,v);
  for(let j=0;j<3;j++){
    const c=['#c95245','#648fc6','#fdc277'][j];
    for(let i=0;i<75;i++)box(g,c,407+i*2,132+j*7+sin(i*.07+j)*18,4,4);
  }
  lettering(g,'07 / L',99,154,'#ffdf85',3,3,3);
  waveCrest(g,147,115,1.6);
}
function canopy(g,t,wing=false){
  weather(g,wing?2:0,t,true,t*11);
  const n='#15172d',gun='#333453',r=seed(22);
  if(!wing){
    box(g,grad(g,0,157,0,270,'#eb8670','#5d4a72','#1b2143'),-160,158,960,235);
    for(let i=0;i<180;i++)box(g,'#ffca807a',r(-80,748)+cos(t+i)*8,r(159,232),r(4,34),1);
    g.save();g.translate(364+round(sin(t*.4)*30),155+round(2*sin(t)));
    poly(g,n,-139,-22,146,-31,108,24,-105,24);
    poly(g,gun,-135,-18,138,-26,108,15,-104,15);
    poly(g,'#ac5365',-110,8,116,8,101,23,-100,23);
    for(let i=-3;i<4;i++)box(g,'#e59a75',-88+22*i,-27,17,2);
    box(g,n,-40,-56,109,32);box(g,gun,-24,-82,56,29);
    for(let i=0;i<5;i++)box(g,'#9cd0e0',-21+i*10,-76,8,7);
    box(g,n,6,-123,4,47);box(g,n,-10,-97,33,3);
    for(let x of [-96,83]){box(g,n,x,-38,32,16);line(g,n,x+4,-36,x-23,-56,5);}
    waveCrest(g,19,-9,.99);
    for(let i=0;i<28;i++)box(g,'#ffe0a0',-139+i*10,20+sin(2*t+i)*2+sin(i)*4,r(6,19),2);
    g.restore();
    for(let j=0;j<12;j++){
      const x=690-((t*287+j*203)%820),y=53+j%4*44;
      line(g,'#ffef9aae',x,y,x-30,y+9,2);
    }
  }else{
    const X=339+cos(t)*40,Y=126+sin(1.7*t)*16;
    g.save();g.translate(X,Y);g.scale(-1,1);g.drawImage(smallCraft(-1),-114,-106,228,212);g.restore();
    waveCrest(g,X+16,Y-7,.47);lettering(g,'03',X+48,Y+5,'#fbf7bf',2);
  }
  for(let i=0;i<2;i++){
    g.save();if(i){g.translate(640,0);g.scale(-1,1);}
    poly(g,n,-160,-96,62,-96,184,262,-160,387);
    poly(g,gun,29,-86,55,-86,150,203,126,187);
    for(let j=0;j<7;j++)oval(g,'#ae7f86',58+j*13,-18+j*39,4);
    poly(g,n,68,226,240,192,349,194,349,325,4,325);
    box(g,gun,173,211,107,47);
    box(g,'#091726',183,215,85,40);box(g,'#61f2d1',187,220,50+sin(t*3)*17,4);
    twinkle(g,264,208,7,'#fcffd6');g.restore();
  }
  if(!wing){
    for(let [x,y] of [[119,56],[178,82],[287,45],[151,182],[228,213],[275,171]]){
      line(g,'#e6f1ff98',199,119,x,y);line(g,'#e6f1ff7a',x,y,x+22,y-4);
    }
    twinkle(g,199,119,5,'#fdffea');
  }
  box(g,'#121728',274,186,92,51);box(g,'#326277',278,190,84,44);
  lettering(g,wing?'03':'07',307,201,'#a4ffe6',2,2,2);
  for(let x of [290,350]){oval(g,'#cdddee',x,209,7);twinkle(g,x,209,7);glow(g,'#e3f4fe',x,209,17,.62);}
}
