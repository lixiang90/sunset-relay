'use strict';
// The first watch is separate from café days. It costs no visit or favour.
const introductions=[null,{
  place:'观景甲板',title:'领航员的伞',task:'找到航向',icon:'pin',
  start:`*闻笙把海图晾在栏杆上，用鞋带系住四个角。她递给我一条干毛巾，自己还光着脚。
笙重新认识一下。我叫闻笙，停云人。给邮船领航，认星星，也认海上的风。
遥那我先跟我的领航员道个歉。答应你的后座沉了。
笙是我把追兵带来的。你把我捞起来之前，我还在想，该怎么跟陆晴交代。
遥我有一肚子问题。你肯定知道，我最想先问哪个。`,
  ask:[
    ['你最后一次见到我姐，是什么时候？',`笙七年前，海峡关闸那天。她把我塞上一辆运盐的货车，自己留在了站台上。
遥她说过要去哪里吗？
笙她说还有人没接到，让我先走。车门关上前，她突然凑过来，拜托我查一件事。
遥什么事？
笙她弟弟一个人在家，到底有没有好好吃饭。`],
    ['你怎么知道该来屋顶等我？',`笙你姐说，霞湾只有一架飞机会绕着邮局飞两遍。第一遍让楼下的人知道信来了。
遥第二遍，让腿脚慢一点的人有空上楼。
笙我在天台等了三天。今天第一次看见你画的第二个圈。
遥那你怎么没叫我？
笙我举着伞呢！你居然还冲我晃了晃翅膀。`]],
  end:`笙这张星图是陆晴交给我的。她要我找到你，陪你把最后一封信送到停云。
*她把图举到桅灯前。海峡上的航线，一直延伸到一座钟塔。
遥钟塔后面怎么是空的？
笙封航以后，往那边飞的船都得在钟塔交验邮袋。我们先到那里。剩下的路，我去问守塔的人。
遥你自己呢？这么想回家，有谁在等你？
笙我爸。写信的时候，总把地址写得像在刻墓碑。要是找到他的信，一眼就能认出来。
*我把鞋带解下来，换了一截捆信的棉线。她终于能穿上鞋了。`
},{
  place:'整备机库',title:'雨燕的名字',task:'修好战机',icon:'wrench',
  start:`*整备架上吊着半截机身。我在海上捞过许多打湿的信，头一回知道，自己的飞机也会被拧出水来。
棠请机主辨认。这两片都是你的翅膀，还是我顺便捞上来一扇冰柜门？
遥右边那扇就是冰柜门。我姐铆的。
棠笑我喜欢她。我是白帆号的整备师，船上能转的东西全归我管，包括船长的转椅。
遥你一个人，能把它修好吗？`,
  ask:[
    ['我也来帮忙。先拆哪里？',`棠把写着名字的那块铁皮卸下来。机身都要换，就它得留下。
遥别的都能换，偏偏留着这块补丁？
棠海上打捞的规矩。要是没了名牌，这就只能算废铁。名字还在，我就能把它当一架飞机来修。
*我拿着螺丝刀，一手按住那两个被海水泡白的字。雨燕。`],
    ['得花多少钱？我目前只剩两张邮票。',`棠两张啊……一张当订金，另一张替我寄到白礁航校。帮我问问，还收不收个子不够高的学员。
遥你也想飞？
棠我妈带我去看过一次。她在地上装的零件，眨眼就能飞到云上去。我得亲自上去看看，它们究竟高不高兴。
*她收走了一张邮票，另一张，贴在我临时登舰证的背面。`]],
  end:`棠发动机还在，明早能飞。你那门试验炮没救了，只抢回来两张图纸。
遥得回去拿炮吗？那东西还守在海上。
棠你看水里那圈齿轮。它和钟塔共用一套动力，打掉一块，塔里就会补一块。往后听见警报，先躲。
棠我给你装脉冲炮和扇形弹。离得远用第一门，贴近了换第二门。想换更好的，来机库旁边的研发室。
遥你怎么知道我还要飞？
棠你醒来第一件事，就摸了摸放信的口袋。跟我妈一个样，手没了都得先去摸扳手。
*我从口袋里拿出方格纸。幸好，姐姐的字一个也没洇。`
},{
  place:'舰桥',title:'白帆号的末班',task:'商量出航',icon:'ship',
  start:`*舰桥里没有人掌舵。一个头发花白的男人蹲在地上，拿勺子从罗盘底下掏一枚硬币。
砚别走。帮忙把船头往左压一压。好，出来了。
遥您就是白帆号的船长？
砚沈砚。以前在港务局守闸，现在开这条邮船。刚才倒船偏了半尺，害你多灌了两口海水，对不住。
遥原来是您把船倒回来的。
砚你们在钟锤底下亮了翼灯。看见邮差打求救信号，再远也得回去。你师父没教过？
遥教过。师父就是我姐姐。`,
  ask:[
    ['您见过陆晴吗？',`砚这把勺子就是她的。七年前，她在我这儿借了两个鸡蛋，说回来请我吃顿晚饭。
遥她也跟我说，给她留个煎蛋。
*船长擦了擦那把勺子，搁在桌子的另一头。那儿已经摆好一副筷子。
砚原来有两个人等她吃饭。`],
    ['您知道为什么要封海峡吗？',`砚港务局的说法，天镜坏了，海上没了光，怕船撞上礁石。
遥您信吗？
砚我守闸的时候，见过一个姑娘，蒙着眼都能把飞机停进仓库。她是最后一个飞过去的人。
遥她叫陆晴。
砚对。所以这七年，我也一直想去对岸问问。`]],
  end:`遥闻笙能带路，阿棠能修好雨燕。我想请白帆号载我们到钟塔，替我姐送完这封信。
砚白帆号今天退役。按章程，最后一趟只准带回未投递的邮件。
遥那请您把我们也退回去。寄件人陆晴，地址停云市。邮费到付。
砚笑好。给你们俩各贴张邮票。还有个麻烦，海关扣着一整袋退信，空着手去，钟塔不会放行。
遥明天我去拿。雨燕开路，你们跟在后头。
砚我管船，你管飞机。小陆，今后有人说起沈砚，你先听着，别急着替我说好话。
*他把一串钥匙和一只搪瓷碗交给我。碗底还有半份没吃完的煎蛋。
砚霞湾到钟塔，中途九站。敲响塔里的钟，签收单一到手，咱们就能回家。`
}];
let tour=false;
// Close-up for the last page of the rescue scene.
function boardingPass(g,t){
  const ink='#282249',wine='#973244',paper='#ffefbd',r=seed(198),gold='#ffce72';
  // Lamplight over the purser's desk. The photograph is clipped to the pass.
  box(g,grad(g,0,-72,0,351,'#241832','#874353','#361e3c','#14122d'),-160,-96,960,552);
  for(let j=-3;j<7;j++){
    const y=j*77;
    for(let k=0;k<90;k++)box(g,k%2?'#090b2d28':'#ffc27718',r(-177,790),y+r(74),r(133),k%3?1:2);
    box(g,'#1e1730',-160,y,960,3);box(g,'#ffbe763b',-160,y+3,960,1);
  }
  glow(g,'#ff9761',268,74,312,.62);
  for(const [x,y,a,k] of [[119,90,-.24,0],[531,203,.21,1]]){
    g.save();g.translate(x,y);g.rotate(a);
    box(g,'#251736a8',-103,-64,225,150);box(g,k?'#ab7366':'#d29263',-110,-70,225,145);
    box(g,k?'#d99c76':'#efb881',-105,-65,215,134);
    for(let i=0;i<9;i++)box(g,'#96475d7f',-82,-42+i*12,160,1);
    box(g,wine,-81,-54,46,8);
    for(let j=1;j<8;j++)for(let i=0;i<3;i++)box(g,'#64314c99',-80+46*i,j*12-48,r(4,43),3);
    g.restore();
  }
  g.save();g.translate(542,84);g.rotate(.44);
  box(g,'#271632a3',-4,-70,18,168);box(g,'#191432',-8,-73,16,154);
  box(g,'#484269',-6,-71,11,148);box(g,'#827390',-5,-69,2,143);
  for(let y of [-60,-57,0,67])box(g,gold,-8,y,16,3);
  poly(g,'#d8774c',-7,79,0,104,7,79);poly(g,gold,-6,79,0,103,2,79);
  g.restore();
  g.save();g.translate(320,143+round(57*(1-easeIn(t*3.5))));
  box(g,'#1b1237a8',-154,-80,325,184);
  box(g,'#985158',-161,-88,322,180);box(g,'#ffca84',-161,-88,322,177);
  box(g,paper,-159,-86,318,173);box(g,ink,-155,-82,310,25);
  for(let j=0;j<8;j++)poly(g,j%2?'#e96855':'#6bcabf',98+j*7,-82,104+j*7,-82,96+j*7,-57,90+j*7,-57);
  const label=(s,x,y,size,c=ink)=>{g.fillStyle=c;g.font=size+'px FP, sans-serif';g.fillText(s,x,y);};
  label('白帆号  /  临时登舰证',-145,-64,14,paper);
  lettering(g,'BAI FAN',30,-73,gold,2);
  box(g,ink,-145,-47,110,122);box(g,'#ffcf80',-144,-46,108,120);
  box(g,grad(g,0,-43,0,74,'#555488','#77acbd','#edd286'),-142,-44,104,116);
  g.drawImage(portrait(0,'笑',false),24,9,129,144,-142,-44,104,116);
  box(g,'#514356',-136,-62,10,36);box(g,'#eaba77',-136,-63,9,35);box(g,'#92604e',-134,-61,5,30);
  box(g,'#fff7bf',-136,-63,2,33);
  label('陆遥',-20,-20,24);
  lettering(g,'LU YAO',38,-30,'#7d4750',2);
  lettering(g,'07',115,-43,wine,2,2,3,1);
  for(let j=0;j<4;j++)box(g,'#cf9479',-20,j*24-13,164,1);
  for(const [j,a,b] of [[0,'年龄','二十一岁'],[1,'职业','飞行邮差'],[2,'座机','雨燕七号']]){
    label(a,-19,5+j*24,14,wine);label(b,27,5+j*24,14);
  }
  for(let j=0;j<37;j++)box(g,ink,-19+j*3,66,1+(r()>.56),9);
  if(t>.22){
    g.translate(121,53);g.rotate(-.15);
    const k=1+.6*(1-easeIn((t-.22)*7));g.scale(k,k);
    for(let d of [29,28,25])for(let n=0;n<234;n++)if(r()>.15)box(g,'#c8403ce0',sin(n*tau/234)*d,cos(n*tau/234)*d,2,2);
    label('找人',-18,6,18,'#bd333c');
    for(let y of [-12,11])box(g,'#bd333c',-19,y,38,2);
  }
  g.restore();
  for(let j=0;j<45;j++)box(g,'#ffe5a583',r(-67,670)+sin(t+j)*12,(j*57+t*7)%263,1+j%2,1);
}
function meetingRows(d){
  const z=introductions[d.who],out=verse(z.start);
  out.push({id:0,text:['','我从袖子里掏出了那封信。','她递给我一把螺丝刀。','我把姐姐的信摊在海图上。'][d.who],
    options:z.ask.map(([q])=>[q,'',d.who,null,false])});
  if(d.answer!=null)out.push(lineOf(0,z.ask[d.answer][0]),...verse(z.ask[d.answer][1]));
  out.push(...verse(z.end));return out;
}
function board(replay=false){
  tour=replay;record=null;sim=false;
  if(!replay){s.dlg={kind:'board',i:INTRO,page:0};persist();}
  const done=id=>replay||s.night[id]!=null;
  const left=[1,2,3].filter(id=>!done(id)),first=left[0];
  const cards=[2,3,1].map(id=>{
    const z=introductions[id],c=crew[id],locked=id===3&&(!done(1)||!done(2));
    const label=locked?'先去甲板和机库':done(id)?'回看谈话':z.task;
    return `<div class="portcall port${id}" style="--tone:${c.tone}">${btn('meet:'+id,
      `<span class="portface"><canvas id="photo${id}" width="72" height="78"></canvas></span><span><small>${z.place}　/　${id===3?'船长':c.role}</small><b>${c.name}</b><em>${icon(locked?'lock':done(id)?'book':'play')}${label}</em></span>`,'','visitPort',locked)}<i></i></div>`;
  }).join('');
  const detail=first===3?'航向和飞机都定下来了。去舰桥见船长，借一条能载我们出港的船。':first?
   '向闻笙问清航向，找阿棠看看雨燕的伤势。两处都去过，再上舰桥。':
   '闻笙领航，阿棠修飞机，沈砚掌舵。明早，我要先从海关拿回那袋退信。';
  const exit=replay?'archive':'boardEnd';
  toScene('board',`${strip('白帆号　/　登舰之夜','ship',replay?'archive':'title',`<span class="accent">${replay?'登舰回忆':'临时登舰证　 /　 07'}</span>${btn('rescueLog','海上救援','book','btn')}`)}
    ${cards}<div class="night-panel panel"><div><h2>陆遥 <small>霞湾港飞行邮差　·　雨燕七号</small></h2><p>${detail}</p></div>
    ${btn(exit,replay?'返回档案':first?'跳过登舰':'启程',first?'skip':'ship','btn '+(first?'':'gold'))}</div>`);
  for(let id=1;id<=3;id++){
    const h=$('#photo'+id).getContext('2d');h.imageSmoothingEnabled=false;
    h.drawImage(portrait(id,'',false),27,14,119,129,0,0,72,78);
  }
  mark($('[data-cmd="'+(first?'meet:'+first:exit)+'"]'));
}
function meet(id){
  if(!tour&&id===3&&(s.night[1]==null||s.night[2]==null))return;
  begin({kind:'meet',i:INTRO,who:id,page:0,tour},tour||s.night[id]!=null);
}
function leaveBoard(){
  s.dlg=null;s.intro=false;persist();hub(0);toast('登舰成功　·　选择霞湾港，取回退信');
}
function paintBoard(g,t){
  weather(g,5,t,false,t*1.8);
  box(g,'#12112d65',-160,-96,960,552);
  const n='#10112a',m='#403861',hi='#f4d6b4',h='#bf8580',mid='#805774',blue='#514b89',a='#fec471';
  const b=(...v)=>box(g,...v),p=(...v)=>poly(g,...v),l=(...v)=>line(g,...v);
  b(grad(g,0,226,0,315,'#473d76','#1a274f','#101135'),-160,226,960,235);
  for(let j=0;j<331;j++){
    let x=j*131%985-181+sin(j+t)*5;
    b(j%5?'#7365a799':'#f89f7166',x,226+j*47%100,j%37+2,1);
  }
  for(let x of [101,168,301,383,501]){
    glow(g,'#f67c47',x,249,37,.34);
    for(let j=0;j<16;j++)b('#ffaa6099',x-13+sin(t*3+j*4)*13,242+j*2,19,1);
  }
  g.save();g.translate(0,round(sin(t*1.5)*2));
  // Hull, hangar cutout, forward light deck and the stepped wheelhouse.
  p(n,34,175,159,170,221,182,472,180,611,167,578,216,525,245,107,245,49,223);
  p(m,38,179,589,181,561,216,495,239,120,239,61,220);
  p(hi,211,178,471,180,608,170,590,190,363,207,265,200);
  p(h,248,199,389,202,590,189,576,204,349,219);
  p('#be4753',75,223,529,223,498,239,112,239);
  p('#fb7a52',68,218,520,218,574,205,552,220,496,226,94,226);
  p(n,240,182,267,220,54,220,42,185);
  b(blue,59,175,191,4);b(h,65,179,171,3);b('#462c48',70,183,163,30);
  for(let j=0;j<7;j++){b(m,70+j*26,182,4,34);b(a,74+j*26,184,14,2);}
  b(mid,61,214,181,4);b(hi,60,213,184);
  g.drawImage(smallCraft(-1),129,175,54,48);glow(g,'#ff8734',156,200,38,.37);
  for(let j=0;j<4;j++){b(n,91+j*39,150,9,23);b(m,91+j*39,150,9,4);b(a,98+j*39,154,2,7);}
  for(let x=268;x<513;x+=14){b(n,x,210-(x-268)*.048,10,5);b(a,x+1,211-(x-268)*.048,7,2);}
  for(let j=0;j<3;j++){
    let x=241+j*17,y=167-j*16,w=158-j*31;
    p(n,x-6,y-3,x+w,y-3,x+w-9,y+18,x+6,y+18);
    b(h,x,y,w-7,14);b(hi,x-2,y,w,4);
    for(let i=6;i<w-18;i+=13){b(n,x+i,y+4,11,8);b(j===2?'#80e6dc':a,x+i,y+5,9,4);}
  }
  for(let x of [239,401]){
    const y=x===239?76:109;
    l(n,x,y,x,179,4);l(hi,x+1,y,x+1,174);l(n,x,y+6,321,137,2);l(n,x,y+8,x>270?524:82,173);
    b(n,x-17,y+13,35,3);b(hi,x-13,y+13,25);
    twinkle(g,x,y,3+sin(t*3),'#ff9f60');
    for(let j=0;j<29;j++)b(j%3?'#da4656':'#ffc887',x-j,y+2+sin(t*6-j*.32)*2,1,10-j*.25);
  }
  b(n,398,162,71,17);b(h,402,164,63,9);b(hi,403,164,62,3);
  for(let j=0;j<5;j++)b(n,408+j*11,169,6,6);
  for(let j=0;j<18;j++)b(n,477+j*7,166-j*.38,2,11);
  l(hi,475,166,597,159);l(n,475,168,597,161);
  b(n,560,147,4,26);twinkle(g,562,146,3+sin(t*3));
  lettering(g,'BAI FAN',354,188,m,2,1,1);
  for(let x of [46,103,255,328,451,571]){glow(g,'#ff7736',x,178,19,.6);b(hi,x,177,5,2);}
  for(let j=0;j<122;j++)b(j%3?'#c6c0eb9c':hi,(j*47-t*21)%596+21,241+sin(j*2+t)*2,6+j%13,1);
  g.restore();
}

function meetingArt(g,id,t){
  if(id===1){
    weather(g,5,t,true,t*2);
    for(let x=-160;x<808;x+=38){box(g,'#211839',x,171,4,96);box(g,'#9f747c',x,171,1,88);}
    for(let y of [170,194,240]){box(g,'#171637',-160,y,960,6);box(g,'#997c91',-160,y,960,1);}
    for(let x of [39,335,588]){
      box(g,'#100d2c',x,80,5,193);box(g,'#54294b',x-7,81,19,23);box(g,'#ffda8d',x-5,85,15,15);
      glow(g,'#ff7740',x,91,39,.69);
    }
  }else{
    drawRoom(g,t,id===2?2:5);
    if(id===2){
      for(let x of [222,401])for(let j=0;j<17;j++){box(g,'#271938',x,20+j*13,8,13);box(g,j%2?'#ffb750':'#6a412d',x+2,23+j*13,4,10);}
      g.drawImage(swift,211,88,215,153);
      for(let j=0;j<12;j++){let f=(t*1.23+j*.18)%1;box(g,'#ffcb77',303+sin(j*16)*f*32,169+f*f*95,1,4);}
    }else{
      const x=320,y=149;
      for(let r of [39,33,13])for(let j=0;j<85;j++)box(g,'#8deaf37f',x+r*cos(j*tau/85),y+r*sin(j*tau/85),1,1);
      line(g,'#81fbde',x,y,x+42*cos(t*1.4),y+42*sin(t*1.4));
      glow(g,'#61dacf',x,y,49,.24);
    }
  }
}
