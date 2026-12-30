'use strict';
// Dawn and the last watch share the same pier and the same four cups.
function fullTableau(key){
  return ['breakfast','phone','quay','flight','letters','grid','umbrella','watch','water','haul','ledger','signed','cups','depart','issue','chart','sight','wings','lark'].includes(key);
}
function firstDayArt(g,row,t,age){
  switch(row.scene){
    case 'issue':return issueDesk(g,t);
    case 'chart':return truceChart(g,t);
    case 'wings':return whiteLight(g,t);
    case 'sight':case 'lark':return canopy(g,t,row.scene==='lark');
    case 'breakfast':return kitchen(g,t,0,true);
    case 'phone':return radioDesk(g,t,.5);
    case 'quay':return mooring(g,t);
    case 'depart':return mooring(g,t,true);
    case 'flight':
      weather(g,0,t,true,t*18);flypast(g,t,round(sin(t*.5)*63)-49,-4+round(15*sin(t)),.75);return;
    case 'letters':return morningPost(g,t,1);
    case 'post':
      drawRoom(g,t,0);
      box(g,'#22152d',337,79,205,134);box(g,'#864553',341,83,197,127);
      for(let y=0;y<5;y++)for(let x=0;x<5;x++){
        const X=346+x*38,Y=89+y*24;
        box(g,'#38203c',X,Y,35,20);
        for(let j=0;j<(x*7+y*3)%5;j++)box(g,j%2?'#e6ac78':'#f0d39b',X+2+(j%2)*3,Y+16-j*3,28,2);
        box(g,'#ffce7e',X+12,Y+20,11,2);
      }
      box(g,'#302038',399,54,84,34);box(g,'#ffcf88',401,56,80,30);
      lettering(g,'16:20',410,64,'#602d43',3,2,2);
      box(g,'#4a2541',285,204,349,64);box(g,'#e48b66',285,204,349,4);
      for(let x of [355,483]){
        oval(g,'#271d36',x,209,19,3);box(g,'#d69572',x-11,189,23,20);box(g,'#ffe4b8',x-10,188,17,19);
        for(let j=0;j<10;j++)box(g,'#ffe29b85',x+4*sin(t*2+j),185-j*2,2,1);
      }
      return;
    case 'grid':return evidenceFrame(g,0,age);
    case 'umbrella':return roof(g,t,false);
    case 'roof':weather(g,0,t,true);rainVeil(g,t);return;
    case 'watch':return lookout(g,t);
    case 'water':return roof(g,t,true);
    case 'ward':return infirmary(g,t);
    case 'hangar':return meetingArt(g,2,t,true);
    case 'bridge':return meetingArt(g,3,t,true);
    case 'deck':case 'ticket':return meetingArt(g,1,t,true);
    case 'haul':return haulMail(g,t);
    case 'table':return drawRoom(g,t,0,true);
    case 'ledger':return shipLog(g,t);
    case 'signed':return shipLog(g,t,age);
    case 'cups':return messTable(g,t,row.seats||4);
    default:return drawRoom(g,t,5);
  }
}
function mooring(g,t,out=false){
  // Crop the hull and the sun into the space above the text panel.
  g.save();g.translate(0,-25);paintBoard(g,t,true);g.restore();
  box(g,'#222041',-160,410,960,46);
  const ink='#191630',wine='#4e2944',hi='#ffb16b';
  if(out){
    for(let j=0;j<40;j++){
      const x=65-(j*33+t*78)%215,y=202+sin(t+j)*3+j%18;
      box(g,j%3?'#ffe1ac':'#ff985e',x,y,9+j%28,2);
    }
    g.drawImage(smallCraft(-1),125,147,60,53);
    glow(g,'#fff4bd',584,143,36,.86);
  }else{
    for(const [base,dir] of [[-14,1],[657,-1]]){
      g.save();g.translate(base,0);g.scale(dir,1);
      for(let j=0;j<4;j++){
        line(g,wine,38,49,206,82+j*2,2);
        line(g,wine,38,49,-70,100+j*4,2);
      }
      line(g,ink,38,45,38,220,12);line(g,hi,50,61,50,207,2);
      for(let j=0;j<9;j++){
        const x1=20+j*21,y1=99-j*2;
        line(g,ink,x1,y1,x1+21,y1-2,4);line(g,ink,x1,y1+12,x1+21,y1+9,4);
        line(g,ink,x1,y1+2,x1+17,y1+10,2);
      }
      box(g,ink,17,94,55,40);box(g,'#c36a4b',17,97,51,28);
      for(let j=0;j<3;j++)box(g,wine,20+j*16,100,13,14);
      box(g,ink,202,84,2,48);box(g,ink,194,126,17,8);box(g,hi,196,127,13,3);
      const x=202+sin(t)*2;line(g,ink,202,134,x-21,154,2);line(g,ink,202,134,x+21,154,2);
      box(g,ink,x-23,154,47,12);box(g,'#bb6a53',x-21,156,43,6);
      for(let j=0;j<5;j++)box(g,ink,x-15+8*j,154,2,11);
      g.restore();
    }
    for(let j=-2;j<7;j++){
      const x=j*121;
      for(let u=0;u<121;u+=2)box(g,ink,x+u,202+14*sin(pi*u/121),3,3);
      box(g,ink,x,196,8,49);box(g,hi,x,196,7,2);
    }
    box(g,ink,-160,235,960,16);box(g,'#ce8057',-160,235,960,3);
  }
  for(let i=0;i<8;i++){
    const x=(t*18+i*159)%926-143,y=43+i*11+sin(i+t*.68)*6;
    for(let d of [-1,1]){line(g,ink,x,y,x+d*6,y-2+sin(i+t*4)*2,2);line(g,'#fff1d4',x,y-1,x+d*6,y-3+sin(i+t*4)*2);}
  }
}
function lookout(g,t){
  paintBoard(g,t,false,false);
  box(g,'#080821ba',-160,-96,960,552);
  const n='#0a1024',light='#95ffdb',x=327,y=137;
  g.save();g.translate(x,y);
  for(const [radius,color] of [[111,n],[108,'#a25d52'],[103,'#40304a'],[99,'#182235'],[96,'#48bdb6'],[95,'#183954']])oval(g,color,0,0,radius);
  g.save();g.beginPath();g.arc(0,0,94,0,tau);g.clip();
  box(g,grad(g,0,-96,0,93,'#28284c','#c56a63','#fbab7e','#55829c','#152e53'),-96,-96,192,192);
  for(let i=0;i<135;i++)box(g,i%2?'#ffe0ba73':'#705b89',i*67%205-103+4*cos(t+i),8+i*51%89,2+i%13,1);
  for(let i=0;i<6;i++){
    const X=(i*37+t*32)%208-104;
    for(let j=0;j<5;j++)box(g,'#ffda90',X+j*5,-17+i*4+sin(t*4+i)*8,3,1);
  }
  for(let i=0;i<3;i++){
    const X=-32+35*i,Y=38+i%2*21+sin(t*4-i)*2;
    oval(g,n,X,Y,8,9);oval(g,'#f9e3cb',X,Y,6,8);
    box(g,'#585899',X-5,Y-4,9,5);box(g,'#f83a37',X-6,Y+2,12,3);
    twinkle(g,X,Y-10,1+cos(t*5+i),'#ff654a');
  }
  const X=sin(t*1.25)*31,Y=-26+sin(t*3)*9;
  line(g,n,X,Y,-31,27);g.drawImage(smallCraft(-1),round(X)-29,round(Y)-26,59,55);
  const blink=t%2.6;
  if(blink<.19||blink>.38&&blink<.57||blink>.8&&blink<1.59)twinkle(g,X-15,Y-4,5);
  for(let i=0;i<56;i++)line(g,'#fff7d63a',(i*41-t*20)%213-94,(i*73+t*130)%206-106,(i*41-t*20)%213-95,(i*73+t*130)%206-102);
  g.restore();
  for(let j=0;j<4;j++){
    g.rotate(pi/2);box(g,light,0,61,1,34);
    for(let i=0;i<10;i++)box(g,light,i*8-36,72,i%3?1:2,i%3?4:8);
  }
  for(let j=0;j<44;j++)box(g,light,cos(tau*j/44)*41,sin(tau*j/44)*41);
  lettering(g,'07',-6,-59,light);g.restore();
  for(let side of [-1,1]){
    const k=side<0?105:555;
    for(let j=0;j<14;j++)box(g,'#557296',k-45,120+j*6,90,1);
    for(let j=0;j<90;j++)box(g,light,k-45+j,154+sin(j*.3+t*4)*14*sin(t+j*.1),2,2);
    lettering(g,side<0?'SOS / 07':'CH / 16',k-26,99,light,3);
  }
}
function infirmary(g,t){
  drawRoom(g,t,5);
  const ink='#0c1130',blue='#375274',hi='#7acdcc';
  box(g,'#0e235270',-160,-96,960,552);
  for(let x of [61,445]){
    box(g,ink,x,40,116,145);box(g,blue,x+3,43,110,138);
    for(let j=0;j<6;j++)box(g,ink,x+5,100+j*13,106,10);
    for(let j=0;j<2;j++){
      box(g,'#517a8e',x+5+j*54,47,51,47);box(g,hi,x+6+j*54,47,50,2);
      box(g,ink,x+24+j*54,116,4,45);
    }
    box(g,'#fff0bc',x+50,56,13,29);box(g,'#fff0bc',x+42,64,29,13);
  }
  const x=321+sin(t)*4;
  line(g,ink,188,49,435,67,2);
  poly(g,ink,x-61,52,x-35,65,x-18,57,x+9,85,x-15,108,x-25,98,x-33,154,x-92,146,x-82,90,x-103,98,x-113,73);
  poly(g,blue,x-60,55,x-35,70,x-18,61,x+4,85,x-14,103,x-26,92,x-34,150,x-88,143,x-79,85,x-103,94,x-108,74);
  line(g,hi,x-52,71,x-65,142,2);box(g,'#eb8863',x-47,87,13,6);
  for(let j=0;j<2;j++){
    const a=x+32+j*28;box(g,'#dbd2b4',a,60,14,32);box(g,'#dbd2b4',a-10,87,24,10);
    box(g,'#bd794c',a,64,14,5);box(g,'#ffcb7a',a+3,57,4,9);
  }
  box(g,ink,35,205,570,48);box(g,'#476690',40,186,559,56);
  box(g,hi,40,186,559,5);oval(g,'#e4d5b1',115,184,68,16);
  box(g,ink,271,119,113,65);box(g,'#223963',274,122,107,59);box(g,'#0f1c34',278,126,79,50);
  for(let i=0;i<73;i++){
    const w=(i+t*38)%70;
    const a=w<27||w>40?0:w<33?-18:9;
    box(g,'#6bf7ac',280+i,151+a+sin(w*.4),1,2);
  }
  for(let j=0;j<4;j++)box(g,j===1?'#ff924f':hi,362,128+j*12,13,5);
  glow(g,'#47ffe1',322,148,70,.26);
  oval(g,'#182341',311,212,71,13);oval(g,'#8f99aa',311,209,71,12);
  for(let j=0;j<7;j++){
    const X=264+15*j,Y=208+(j%2)*4;
    oval(g,ink,X,Y,6,5);oval(g,j<4?'#dae1d7':'#edb655',X,Y-1,5,4);
    if(j<4)oval(g,ink,X,Y-1,2);
  }
}
function haulMail(g,t){
  weather(g,0,t,true,t*4);
  box(g,'#3017434d',-160,-96,960,552);
  const n='#12132b';
  box(g,n,-160,208,960,248);
  box(g,'#bc6651',-160,211,960,4);
  for(let j=-7;j<9;j++)line(g,'#8d796b',310+j*51,210,310+j*235,392,2);
  for(let side of [-1,1]){
    g.save();g.translate(320,212);g.scale(side,1);
    for(let j=0;j<5;j++){
      const x=39+j*55;
      box(g,'#f39f52',x,2,11,6);
      box(g,'#f38538',x+1,2,10,2);
      glow(g,'#ff7a32',x,0,14,.7);
      box(g,'#734445',x,12,24,2);
    }
    g.restore();
  }
  g.drawImage(smallCraft(-1),66,95,156,144);
  g.save();g.translate(round(352+sin(t*1.8)*6),round(149+cos(t*1.27)*7));g.rotate(.06*sin(t*2));
  for(let s of [-1,1]){
    line(g,n,0,-118,s*84,-30,3);
    line(g,'#ffae73',s*2,-118,s*86,-30,1);
    box(g,n,s*80-7,-38,19,61);
    box(g,'#996159',s*80-6,-36,17,55);
  }
  box(g,n,-77,-39,155,85);box(g,'#245958',-74,-36,149,79);
  box(g,'#398071',-74,-32,149,57);box(g,'#66cfac',-74,-31,149,5);
  for(let i of [-1,1]){
    box(g,n,58*i-4,-39,13,85);box(g,'#f8bf6b',58*i-2,-36,7,78);
  }
  box(g,'#19192c',-26,-19,53,34);box(g,'#fce7ab',-23,-16,47,28);
  line(g,'#b35639',-23,-15,1,2,2);line(g,'#b35639',22,-15,1,2,2);
  lettering(g,'BAI FAN',-23,26,'#a4e7bb',2);
  for(let i=-4;i<=4;i++)for(let j=0;j<2;j++)line(g,'#17183a87',18*i,-38,18*i+(j?20:-20),43);
  g.restore();
}
function deskLight(g,t){
  const r=seed(9352);
  box(g,grad(g,-62,-20,583,101,'#271e3a','#a24f46','#753b41','#2f1d35'),-160,-96,960,552);
  for(let j=-2;j<8;j++){
    for(let i=0;i<50;i++)box(g,i%2?'#4b214543':'#ffc57433',r(-179,749),j*64+r(3,60),r(24,104),1);
    box(g,'#241533',-160,j*64,960,3);box(g,'#ec985d56',-160,j*64+3,960,2);
  }
  glow(g,'#fe9743',172,122,216,.61);
  poly(g,'#ffc56026',206,-96,349,-96,631,320,448,320);
  for(let i=0;i<76;i++)box(g,'#ffffbc69',r(85,602)+sin(t+i)*9,(i*37+4*t)%340,2,1);
}
function printInk(g,t,x,y,size,color='#2c2140'){
  g.fillStyle=color;g.font=size+'px FP, sans-serif';g.fillText(t,x,y);
}
function shipLog(g,t,signedAt=null){
  deskLight(g,t);
  const n='#241838',red='#a73f34',gold='#ffcb70';
  for(const [x,y,r,c] of [[67,174,46,n],[64,169,43,'#a24f40'],[64,169,40,gold],[64,169,38,'#634048'],[64,169,36,'#2c2642']])oval(g,c,x,y,r);
  for(let j=0;j<24;j++)box(g,'#ffcf86',64+cos(j*tau/24)*31,169+sin(j*tau/24)*31,2,2);
  const a=sin(t)*.05-.28;
  for(let j of [1,-1])poly(g,j>0?'#ef5341':'#d6e7de',56,167,64+29*j*sin(a),169-29*j*cos(a),72,171,64,170);
  oval(g,gold,64,169,4);
  box(g,'#170f28b3',132,60,392,191);box(g,'#551e2d',125,47,392,193);
  box(g,red,127,49,388,189);box(g,'#965b50',131,55,381,181);
  for(let side of [-1,1]){
    g.save();g.translate(320,0);g.scale(side,1);
    for(let j=0;j<4;j++)box(g,j%2?'#c5895b':'#ffd791',2,55-j*2,187-j,178);
    box(g,grad(g,0,0,183,0,'#ab7654','#ffd799','#ffebbc','#ffeeb8'),2,50,183,175);
    for(let j=0;j<6;j++)box(g,'#bf8361',15,93+j*22,158,1);
    box(g,red,15,91,157,2);
    for(let j=0;j<13;j++)box(g,'#9b6247aa',6+j*13,57,4,2);
    g.restore();
  }
  for(let i=0;i<7;i++){
    for(let s of [-1,1])oval(g,n,320+8*s,75+i*21,4);
    box(g,'#9b6742',311,73+i*21,18,4);box(g,'#fff191',311,73+i*21,18,2);
  }
  printInk(g,'白帆号',145,83,17,red);lettering(g,'CREW',249,73,red,4);
  printInk(g,'本航次船员名册',346,83,16);
  const rows=[['船长','沈砚'],['整备','唐棠'],['领航','闻笙'],['邮航','']];
  for(let i=0;i<rows.length;i++){
    const y=110+i*22;
    printInk(g,rows[i][0],151,y,14);printInk(g,rows[i][1],353,y,14);
    if(i<3){
      const x=426+i*4;
      for(let j=0;j<28;j++)line(g,'#52335c',x+j,y-5+5*sin(j*(i+.3)),x+j+1,y-5+5*sin((j+1)*(i+.3)));
      line(g,'#52335c',x-2,y-2,x+38,y-6);
    }else{
      box(g,red,351,y,95,1);
      if(signedAt===null){
        box(g,n,351,y-12,1,12);twinkle(g,351,y+1,3+sin(t*4));
      }else{
        g.save();g.beginPath();g.rect(350,y-20,94*easeIn(signedAt/.93),25);g.clip();
        printInk(g,'陆遥',353,y-2,15,'#263967');line(g,'#263967',379,y-4,441,y-2,2);
        g.restore();
      }
    }
    lettering(g,'0'+(i+1),256,y-9,'#975b45',2);
  }
  for(let i=0;i<2;i++)box(g,'#bc8569',209+i*12,95,1,97);
  g.save();g.translate(535,159);g.rotate(.65);
  box(g,'#190f29a1',-3,-95,15,178);
  box(g,n,-7,-97,14,161);box(g,'#526080',-5,-95,4,154);
  for(let y of [-88,-42,49,56])box(g,gold,-7,y,14,4);
  poly(g,'#c5794c',-6,64,0,88,6,64);poly(g,'#ffde91',-6,64,0,88,1,64);
  g.restore();
}
function littleGull(g,x,y,c,k){
  for(let d of [-1,1]){
    line(g,c,x,y,x+d*8,y-6,k);line(g,c,x+d*8,y-6,x+d*14,y-4,k);
  }
  box(g,c,x-4,y,8,3);
}
function messTable(g,t,count=4){
  homeWindow(g,t,false);
  const ink='#231631',pale='#fff1c7';
  for(let x of [165,356,544]){
    box(g,ink,x,72,10,130);box(g,ink,x+79,72,10,130);
    box(g,ink,x-4,68,97,24);box(g,'#9b4c42',x-2,73,93,12);
    for(let k=1;k<4;k++)box(g,'#633049',x+18*k,91,7,107);
  }
  box(g,grad(g,0,146,0,318,'#de8560','#8c4649','#3c2542'),-160,148,960,322);
  for(let j=0;j<11;j++)line(g,'#572743',320+(j-5)*54,149,320+(j-5)*124,309,2);
  box(g,pale,-160,148,960,2);
  poly(g,'#ffcc6659',152,150,212,150,468,308,293,308);
  const colors=['#de614a','#da8c39','#4f8c9f','#7b5a83','#c44777','#4aab89','#e59483','#c5bd93'];
  for(let j=0;j<count;j++){
    const x=count===4?[125,240,352,484][j]:320+(j-(count-1)/2)*72,y=count===4?[187,173,193,216][j]:180+24*(j%2);
    g.save();g.translate(x,y);
    const z=count===4?[1,.82,1.04,1.39][j]:.88;
    g.scale(z,z);
    oval(g,'#44203cbb',-10,4,50,9);oval(g,pale,0,0,38,7);oval(g,'#a6655e',0,-1,31,6);
    oval(g,ink,28,-23,13,16);oval(g,'#edac76',28,-23,11,14);oval(g,'#843d51',29,-23,6,10);
    for(let k=0;k<3;k++){
      const c=[ink,colors[j],pale][k],r=30-k*2;
      box(g,c,-r,-50+k*2,r*2,44-k*3);oval(g,c,0,-7-k,r,6);
    }
    box(g,'#b17160',-25,-45,4,32);box(g,'#ffdb8a',-21,-45,6,32);
    box(g,colors[j],-28,-15,56,4);
    oval(g,ink,0,-50,31,7);oval(g,colors[j],0,-50,29,5);
    oval(g,'#602d40',0,-49,26,4);oval(g,'#cc7547',0,-49,21,2);
    if(j===3)littleGull(g,-2,-24,'#463962',2);
    else if(j===7){
      lettering(g,'00',-9,-33,colors[j],2);
      for(let i=0;i<41;i++)box(g,ink,-1+i,-1+sin(i*.21)*6,3,3);
    }else lettering(g,['SHEN','TANG','WEN','','QIAO','CEN','LU'][j],-13,-33,colors[j],2);
    if(j===7){g.restore();continue;}
    for(let q=0;q<28;q++){
      const h=(q*9+t*12)%41;
      box(g,'#fff3d574',sin(h*.19+t+j)*4+q%18-10,-55-h,2,3);
    }
    g.restore();
  }
  glow(g,'#ff9849',293,135,138,.48);
}
