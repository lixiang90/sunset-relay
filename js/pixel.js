'use strict';
// The world is painted on a 640 × 360 grid. The outer sky continues into wide viewports.
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
const pi = Math.PI, tau = 2*pi, {sin,cos,round,floor,abs,min,max,sqrt,pow,atan2,hypot} = Math;
const clamp=(x,a,b)=>max(a,min(b,x)), mix=(a,b,t)=>a+(b-a)*t;
const pad=(n,l=2)=>String(n).padStart(l,'0');
function seed(n=1) {
  return (a=1,b)=>{n=(Math.imul(1664525,n)+1013904223)>>>0;let t=n/4294967296;return b==null?a*t:mix(a,b,t)};
}
function tint(a,b,t) {
  const n=parseInt(a.slice(1),16),m=parseInt(b.slice(1),16);
  return '#'+[16,8,0].map(s=>round(mix(n>>s&255,m>>s&255,clamp(t,0,1))).toString(16).padStart(2,'0')).join('');
}
function surface(w,h) {
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  const g=c.getContext('2d'); g.imageSmoothingEnabled=false;return g;
}
function box(g,c,x,y,w=1,h=1){
  g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h));
}
function line(g,c,x,y,u,v,n=1){
  let len=Math.ceil(max(abs(u-x),abs(v-y)))||1;
  g.fillStyle=c;
  for(let i=0;i<=len;i++)g.fillRect(round(mix(x,u,i/len)),round(mix(y,v,i/len)),n,n);
}
function oval(g,c,x,y,w,h=w){
  g.fillStyle=c;
  for(let i=-floor(h);i<=h;i++){
    let a=round(w*sqrt(max(0,1-i*i/(h*h+.01))));
    g.fillRect(round(x)-a,round(y)+i,2*a+1,1);
  }
}
// Scan conversion keeps all the hand drawn plates, fabric and hair on the same pixel grid.
function poly(g,c,...v){
  let lo=1e5,hi=-1e5;
  for(let i=1;i<v.length;i+=2){lo=min(lo,v[i]);hi=max(hi,v[i]);}
  g.fillStyle=c;
  for(let y=floor(lo)+.5;y<=hi;y++){
    const a=[];
    for(let i=0,j=v.length-2;i<v.length;j=i,i+=2){
      const y0=v[i+1],y1=v[j+1];
      if((y0<=y)!=(y1<=y))a.push(round(mix(v[i],v[j],(y-y0)/(y1-y0))));
    }
    a.sort((a,b)=>a-b);
    for(let i=1;i<a.length;i+=2)g.fillRect(a[i-1],floor(y),a[i]-a[i-1],1);
  }
}
function glow(g,c,x,y,r,k=1){
  const f=g.createRadialGradient(x,y,0,x,y,r);
  f.addColorStop(0,c);f.addColorStop(.24,c+'90');f.addColorStop(1,c+'00');
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=k;box(g,f,x-r,y-r,r*2,r*2);g.restore();
}
function grad(g,x,y,u,v,...colors){
  const f=g.createLinearGradient(x,y,u,v);
  colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f;
}
function twinkle(g,x,y,s,c='#fffce3'){
  box(g,c,x-s,y,2*s+1,1);box(g,c,x,y-s-1,1,s*2+3);
  if(s>=3){box(g,c,x-1,y-1,3,3);glow(g,'#ff8844',x,y,s*3,.35);}
}
const glyphs={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101f101010',G:'0f10101711110f',H:'1111111f111111',I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
 0:'0e11131519110e',1:'040c040404040e',2:'1e01010e10101f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0f10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01011e',
 '+':'0004041f040400','-':'0000001f000000','/':'01010204081010','.':'00000000000606','!':'04040404040004',':':'00040000000400','%':'19190204081313'
};
function lettering(g,str,x,y,c,space=1,w=1,h=1,bold=0) {
  for(const ch of str){
    const glyph=glyphs[ch];
    if(glyph) for(let r=0;r<7;r++){
      const mask=parseInt(glyph.slice(r*2,r*2+2),16);
      for(let j=0;j<5;j++)if(mask&(16>>j))box(g,c,x+j*w,y+r*h,w+bold,h);
    }
    x+=(5*w+space);
  }
}
const sky=$('#sky'), ctx=sky.getContext('2d',{alpha:false}), game=$('#game'),frame=$('#frame');
let borderX=0,borderY=0,scale=1,vertical=false;
function fit(){
  vertical=innerHeight>innerWidth;
  const w=vertical?innerHeight:innerWidth,h=vertical?innerWidth:innerHeight;
  scale=min(w/640,h/360);
  borderX=clamp(round((w/scale-640)/2),0,156);
  borderY=clamp(round((h/scale-360)/2),0,96);
  sky.width=640+borderX*2;sky.height=360+borderY*2;
  sky.style.cssText='width:'+sky.width*scale+'px;height:'+sky.height*scale+'px;left:50%;top:50%;transform:translate(-50%,-50%)';
  ctx.translate(borderX,borderY);ctx.imageSmoothingEnabled=false;
  game.style.cssText='width:'+w+'px;height:'+h+'px;transform:translate(-50%,-50%) rotate('+(vertical?90:0)+'deg)';
  frame.style.transform='translate(-50%,-50%) scale('+scale/2+')';
}
function pointerPos(e){
  let x=vertical?e.clientY:e.clientX,y=vertical?innerWidth-e.clientX:e.clientY;
  return [(x-game.clientWidth/2)/scale+320,(y-game.clientHeight/2)/scale+180];
}
fit();addEventListener('resize',fit);
