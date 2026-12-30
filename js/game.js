'use strict';
const SAVE='sunset-relay.flight.2',PREF='sunset-relay.settings',BOOK='sunset-relay.collection.2';
const screenEl=$('#screen'),layer=$('#layer');
let storageOK=true;
function read(k,d){try{return JSON.parse(localStorage.getItem(k))??d;}catch{storageOK=false;return d;}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch{if(storageOK)toast('浏览器未允许存档，进度仅在本次运行保留');storageOK=false;}}
function fresh(){
  return {edition:5,mounts:[1,0,0,0],airman:null,promise:null,mailTrial:null,night:[null,null,null,null],echoes:{},arc:Array.from({length:8},()=>({step:0,picks:[null,null],last:-1,win:false,bonus:false})),swap:-1,cover:0,device:0,
    clues:Array(7).fill(false),stats:{chain:0,beacons:0,escorts:0,graze:0},passed:0,intro:true,ready:false,lvl:1,xp:0,pt:2,money:320,parts:[0,0,0,0],skills:[0,0,0,0],guns:[1,1,0,0,0,0,0,0],
    equipped:0,aux:0,bond:Array(8).fill(0),route:[],stamps:Array(STAGES).fill(false),rescues:Array(STAGES+1).fill(0),talks:Array(8).fill(0),stars:[],losses:0,dlg:null,last:null,ending:null};
}
function upgradeSave(data){
  if(!data)return data;
  data.aux??=0;
  if(!data.night){
    data.night=[null,null,null,null];
    // Keep old saves on the equivalent line after expanding the prologue.
    if(data.dlg?.kind==='opening')data.dlg.page=[0,1,2,3,4,5,10,11,15,17,18,19,20,21,22,23,24,25,26,27,28][data.dlg.page]??0;
    if(data.dlg?.kind==='wreck')data.dlg.page=min(data.dlg.page,9);
  }
  if((data.edition||0)<4){
    data.promise??=null;data.mailTrial??=null;
    migrateFirstDay(data);
  }
  if(data.edition===4)rejoinArmistice(data);
  if(!data.mounts)data.mounts=auxTypes.map(z=>Number(data.edition===4&&data.passed>=z.at||!z.at));
  data.edition=5;data.mounts=mountLevels(data);
  if(!data.mounts[data.aux])data.aux=0;
  data.airman??=null;
  if(data.arc)return data;
  const state={...fresh(),...data};
  if(state.dlg?.kind==='post')state.dlg.plain=true;
  if(state.passed===STAGES)state.inherited=oldEndAccess(state);
  // A previous escort victory already proves a successful delivery.
  state.stats.escorts=state.stars.filter((rank,i)=>rank&&orderAt(i)==='escort').length;
  return state;
}
const legacy=read('sunset-relay.flight.1',null);
let endPicture=0,gunPage=0,crewPage=0,finalPage=0,logPage=0,roster=[],hiddenUI=false,practiceGun=0;
let savegame=upgradeSave(read(SAVE,null)),s=savegame||fresh();
const prefs={music:6,fx:6,mute:false,auto:true,difficulty:1,core:true,shake:true,text:1,...read(PREF,{})};
const book={ends:[],pages:{},tails:{},high:0,...read(BOOK,{})};
const slots=read(SAVE+'.manual',[null,null,null]);
function persist(){savegame=s;write(SAVE,s);write(BOOK,book);}
function needXP(l){return 110+l*40;}
let scene='',modal='',time=0,selected=0,toastTimer,endingReplay=false,chapter=0,record=null,transcript=[],currentLine=null,autoRead=false,sortie=null,sim=false;
const paths={
  play:'M4 1H7V3H10V5H13V7H15V9H13V11H10V13H7V15H4Z',
  ship:'M1 7H4V6H2V2H5V4H8V6H12V7H15V9H12V10H8V12H5V14H2V10H4V9H1Z',
  book:'M1 2H7V3H9V2H15V13H10V14H6V13H1ZM3 4V11H7V4ZM9 4V11H13V4Z',
  gear:'M6 0H10V2H12V1H14V3H15V5H13V6H16V10H13V11H15V13H14V15H12V14H10V16H6V14H4V15H2V13H1V11H3V10H0V6H3V5H1V3H2V1H4V2H6ZM6 5V6H5V10H6V11H10V10H11V6H10V5Z',
  sound:'M1 5H4V4H5V3H6V2H8V14H6V13H5V12H4V11H1ZM10 5H11V6H12V10H11V11H10ZM12 2H14V4H15V6H16V10H15V12H14V14H12V12H13V10H14V6H13V4H12Z',
  mute:'M0 5H3V4H4V3H5V2H7V14H5V13H4V12H3V11H0ZM9 5H11V7H13V5H15V7H13V9H15V11H13V9H11V11H9V9H11V7H9Z',
  full:'M1 1H7V3H3V7H1ZM9 1H15V7H13V3H9ZM1 9H3V13H7V15H1ZM13 9H15V15H9V13H13Z',
  back:'M1 7H3V5H5V3H7V6H14V10H7V13H5V11H3V9H1Z',
  menu:'M1 2H15V4H1ZM1 7H15V9H1ZM1 12H15V14H1Z',
  pause:'M3 2H7V14H3ZM9 2H13V14H9Z',
  plus:'M6 2H10V6H14V10H10V14H6V10H2V6H6Z',
  minus:'M2 6H14V10H2Z',
  mail:'M0 2H16V14H0ZM1 4V5H3V7H5V9H7V10H9V9H11V7H13V5H15V4H12V6H10V7H6V6H4V4Z',
  coin:'M4 1H12V3H14V5H15V11H14V13H12V15H4V13H2V11H1V5H2V3H4ZM6 4V12H10V4Z',
  person:'M5 1H11V7H5ZM3 10H5V9H11V10H13V11H15V15H1V11H3Z',
  wrench:'M10 0H13V2H11V4H10V6H13V4H16V7H14V9H10V10H8V12H6V14H4V16H0V12H2V10H4V8H6V6H7V2H10Z',
  gun:'M0 8H4V5H9V3H16V5H12V7H15V9H9V11H6V13H4V15H0V12H2V10H0Z',
  cup:'M1 4H15V10H12V12H10V13H4V12H2V10H1ZM12 6V8H14V6ZM1 14H13V16H1ZM4 0H6V3H4ZM8 0H10V3H8Z',
  star:'M7 0H9V3H10V5H12V6H16V9H12V10H10V12H9V16H7V12H6V10H4V9H0V6H4V5H6V3H7Z',
  skip:'M1 2L8 8V2L15 8L8 14V8L1 14Z',
  save:'M1 1H13V3H15V15H1ZM4 2V7H11V2ZM4 10V14H12V10Z',
  lock:'M1 7H3V3H5V1H11V3H13V7H15V15H1ZM5 7H11V3H5ZM7 9V12H9V9Z',
  pin:'M4 2H6V0H10V2H12V4H14V10H12V12H10V14H9V16H7V14H6V12H4V10H2V4H4ZM6 5V9H10V5Z',
  heart:'M1 3H3V1H6V3H7V4H9V3H10V1H13V3H15V9H13V11H11V13H9V15H7V13H5V11H3V9H1Z',
  cross:'M1 3L3 1L8 6L13 1L15 3L10 8L15 13L13 15L8 10L3 15L1 13L6 8Z'
};
function icon(id,cl=''){return `<svg aria-hidden="true" class="${cl}" viewBox="0 0 16 16"><path fill-rule="evenodd" d="${paths[id]}"/></svg>`;}
const btn=(cmd,txt,glyph='',cl='btn',disabled=false,title='')=>`<button type="button" class="${cl}" data-cmd="${cmd}" ${disabled?'disabled':''} ${title?`aria-label="${title}" title="${title}"`:''}>${glyph?icon(glyph):''}${txt}</button>`;
const square=(cmd,glyph,title)=>btn(cmd,'',glyph,'square minor',false,title);
const toolset=()=>`<div class="toolbar">${square('sound',prefs.mute?'mute':'sound',prefs.mute?'打开声音':'静音')}${square('full','full','全屏')}</div>`;
function toast(msg){
  const node=$('#toast');node.textContent=msg;node.classList.add('on');clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>node.classList.remove('on'),2200);
}
function fade(){
  let node=$('#curtain');node.style.animation='none';node.offsetWidth;
  node.style.animation='uncover .33s steps(11) forwards';
}
function navList(){
  const root=modal?layer:screenEl;
  return Array.from(root.querySelectorAll('button:not(:disabled):not(.minor)'));
}
let navButton=null;
function mark(el,fx=false){
  if(!el||el.disabled)return;
  if(fx&&navButton!==el)sfx('move');
  if(navButton)navButton.classList.remove('hot');
  navButton=el;el.classList.add('hot');
  let arrow=$('.mainmenu .cursor');
  if(arrow&&el.closest('.mainmenu'))arrow.style.top=(el.offsetTop+(el.offsetHeight-32)*.5)+'px';
}
function initFocus(index=0){
  const ns=navList();mark(ns[clamp(index,0,ns.length-1)]);
}
function toScene(name,html,cursor=0,effect=true){
  let changed=scene!==name;
  scene=name;modal='';layer.innerHTML='';screenEl.innerHTML=html;
  if(changed&&effect)fade();
  if(scene!=='fight')sortie=null;
  hiddenUI=false;screenEl.classList.remove('invisible');
  const quiet=scene==='film'||scene==='title'||scene==='archive'||scene==='ending'||scene==='story'&&(record.kind==='opening'||record.kind==='wreck'||chapter===FINAL);
  audioBus.track(quiet?'knock':scene==='fight'?(actOf(chapter)===0?'flight':'night'):'cafe');
  initFocus(cursor);
}
function overlay(name,html,narrow=false,cursor=0){
  modal=name;
  layer.innerHTML=`<div class="shade"><section class="window ${narrow?'narrow':''}">${html}</section></div>`;initFocus(cursor);
}
function closeOverlay(){
  if(scene==='brief'&&modal==='settings')return brief(chapter,sim);
  modal='';layer.innerHTML='';if(sortie)sortie.paused=false;
  if(scene==='brief')return focusLaunch();
  const hot=screenEl.querySelector('button.hot');if(hot)mark(hot);else initFocus();
}
function title(){
  practiceDevice=s.device;practiceGun=s.equipped;practiceAux=s.aux;sim=false;record=null;autoRead=false;if(s.passed<STAGES)shelf=-1;
  const list=savegame?[
    ['continue','继续航行','play'],['new','新的旅程','star']
  ]:[['new','开始游戏','play']];
  list.push(['training','模拟战斗','ship'],['archive','航行档案','book'],['settings','系统设置','gear']);
  toScene('title',`
    ${toolset()}
    <nav aria-label="主菜单" class="mainmenu ${savegame?'compact':''}">
      ${list.map(row=>btn(...row,'')).join('')}${icon('play','cursor')}
    </nav>
    <div class="keyhint"><kbd>↑</kbd><kbd>↓</kbd> 选择 <kbd>ENTER</kbd> 确认</div>
    <div class="ver">SUNSET RELAY &nbsp; / &nbsp; 第零封信 &nbsp; V5.1</div>`);
}
function settings(){
  const entry=(key,txt,body)=>`<div class="option"><span>${txt}</span>${btn('opt:'+key,body,'','opt')}</div>`;
  const volume=(key,txt)=>`<div class="option"><span>${txt}</span><div class="volume">
    ${btn('vol:'+key+':-1','','minus','small',false,'调低'+txt)}
    <div class="meter">${Array.from({length:10},(_,i)=>`<i class="${prefs[key]>i?'filled':''}"></i>`).join('')}</div>
    ${btn('vol:'+key+':1','','plus','small',false,'调高'+txt)}</div></div>`;
  const on=k=>prefs[k]?'开启':'关闭';
  overlay('settings',`<h2>${icon('gear')} 系统设置 ${square('return','cross','关闭')}</h2>
    <div class="options">
    ${volume('music','音乐音量')}${volume('fx','音效音量')}
    ${entry('difficulty','战斗难度',difficulties[prefs.difficulty])}
    ${entry('text','文字速度',['慢速','标准','快速','即时'][prefs.text])}
    ${entry('auto','自动射击',on('auto'))}${entry('core','显示判定点',on('core'))}
    ${entry('shake','震动与闪光',on('shake'))}
    </div><p class="sub">难度于下次出击生效　·　关闭自动射击后按住 J 开火</p>
    <div class="flex">${btn('help','操作说明','book')}${btn('return','完成','save','btn gold')}</div>`);
}
function help(){
  overlay('help',`<h2>${icon('book')} 飞行手册 ${square('settings','cross','关闭')}</h2>
  <div class="manual">
  ${[['W A S D / 方向键','移动，按住 Shift 精细移动'],['鼠标 / 触屏','按住拖动战机，点击底栏使用技能'],['1 ~ 8 / Q','选择或轮换主武器'],['Z X C V','切换副武器，随主炮自动发射'],['空格 / 右键','朝移动方向冲刺，短暂无敌'],['F','满能量过载，清弹并强化火力'],['J','手动射击（默认自动射击）'],['Esc / P','暂停或继续战斗'],['Enter / 空格','确认选择、推进对话']].map(([k,d])=>`<div><b>${k}</b>${d}</div>`).join('')}
  </div><p class="sub">擦过敌弹可充能，拾取信封收集邮戳，绿色十字可维修。护航时靠近运输艇能修复它。对话中按 V 隐藏界面，H 回顾，S 跳至下个选择。</p>
  <div class="flex">${btn('settings','返回设置','back','btn gold')}</div>`);
}
function ask(text,action,caption='确定'){
  overlay('ask',`<h2>飞行确认</h2><p>${text}</p><div class="flex">${btn('cancel','取消','back')}${btn(action,caption,'play','btn gold')}</div>`,true);
}
function newGame(inherit=false){
  sim=false;shelf=-1;notepage=gunPage=crewPage=logPage=0;
  s=fresh();
  if(inherit&&legacy){
    for(let key of ['money','pt','lvl','xp','equipped','parts','skills'])s[key]=structuredClone(legacy[key]);
    s.guns.splice(0,4,...legacy.guns.slice(0,4));
  }
  film();
}
function resume(){
  sim=false;
  if(s.dlg?.kind==='film')return film(s.dlg.page*barSeconds);
  if(s.dlg?.kind==='board')return board();
  if(s.dlg)begin(s.dlg);
  else if(s.intro)brief(INTRO);
  else if(s.last)result(s.last);
  else if(s.ending!=null)ending(s.ending);
  else hub();
}
function showSlots(){
  const allowSave=!!savegame&&!(scene==='board'&&tour)&&!sim&&!record?.replay&&scene!=='archive';
  overlay('slots',`<h2>${icon('save')} 手动存档 ${square('close','cross','关闭')}</h2>
   <p class="sub">手动存档独立于自动进度，开始新旅程时也会保留。</p>
   ${slots.map((data,i)=>{
     const state=data?.state;
     const info=data?`<div>${state.intro?'序章':'第 '+pad(min(discovered(state)*PAGE,state.passed+1))+' 章'}　${charts[state.intro?INTRO:min(discovered(state)*PAGE-1,state.passed)][0]}　LV.${state.lvl}</div><div class="sub">${data.date}</div>`:'空存档';
     return `<div class="save-slot"><b>${pad(i+1)}</b><div>${info}</div>
       ${allowSave?btn('backup:'+i,'保存','','btn'):''}${btn('restore:'+i,'读取','','btn',!data)}</div>`;
   }).join('')}
   <p class="sub">${storageOK?'同一浏览器、本机保存。读取后会更新自动进度。':'存储受限，关闭页面后将丢失。'}</p>
   <div class="flex">${btn('close','返回','back','btn gold')}</div>`);
}
function storeSlot(i){
  const now=new Date();
  slots[i]={state:JSON.parse(JSON.stringify(s)),date:now.toLocaleString('zh-CN',{hour12:false})};
  write(SAVE+'.manual',slots);showSlots();toast('已保存到位置 '+pad(i+1));
}
function toggleSound(){
  prefs.mute=!prefs.mute;write(PREF,prefs);
  if(reel&&!prefs.mute)audioBus.position('knock',reel.at);
  audioBus.sync();
  $$('[data-cmd="sound"]').forEach(el=>{
    el.innerHTML=icon(prefs.mute?'mute':'sound');el.title=prefs.mute?'打开声音':'静音';el.setAttribute('aria-label',el.title);
  });
  toast(prefs.mute?'已静音':'声音已开启');
}
function fullscreen(){
  try{
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    else document.documentElement.requestFullscreen().catch(()=>toast('当前浏览器不支持全屏'));
  }catch{toast('当前浏览器不支持全屏');}
}


// Visual novel. A saved page is addressed by scene, chapter and line, independent of animation state.
let lineTime=0,lineFull=false,visibleCount=-1,partner=1,leftFace='',rightFace='',readyAt=0;
function buildScript(d){
  const raw=chapterRows(d,s);
  const out=[];
  for(const row of raw){
    out.push(row);
    if(row.options&&d.kind==='pre'&&s.route[d.i]!=null){
      const chosen=row.options[s.route[d.i]];
      out.push(chosen[3]);
    }
  }
  return out;
}
function begin(d,replay=false){
  finalPage=0;record=replay?{...d,replay:true}:d;transcript=buildScript(record);autoRead=false;
  if(!replay){s.dlg=record;persist();}
  chapter=d.i;showLine();
}
function speaker(row){
  if(row.source)return row.source;
  return row.id===-3?'回声':row.id===-1?'航行日志':row.id===-2?'未知频道':crew[row.id].name;
}
function showLine(){
  const d=record;
  currentLine=transcript[d.page];
  if(!currentLine){finishScene();return;}
  if(!d.replay){s.dlg=d;persist();}
  lineTime=time;visibleCount=-1;lineFull=false;readyAt=0;
  const row=currentLine,who=row.id,guest=crew[who],personal=d.kind==='thread',isSide=d.kind==='talk'||personal;
  const duty=who===5&&(d.kind==='pre'||d.kind==='post')&&d.i<10?'联盟海防第六队队长':guest?.role;
  const prev=transcript.slice(0,d.page+1).reverse();
  partner=who>0?who:row.cast??(prev.find(r=>r.id>0)?.id||transcript.find(r=>r.id>0)?.id||1);
  leftFace=prev.find(r=>r.id===0)?.face||'';
  rightFace=prev.find(r=>r.id===partner)?.face||'';
  if(row.text==='咚。'||row.stamp||row.pass)sfx('knock');
  if(d.kind==='opening'&&d.page===0||d.i===FINAL&&row.text.startsWith('四十秒的底噪'))sfx('pair');
  const meetHere=d.kind==='meet',canChoose=!d.replay||meetHere;
  const chapterName=row.heading||(meetHere?introductions[d.who].title:d.kind==='reply'?endNames[d.end]:personal?strands[d.who].titles[d.i]:isSide?tableTalk[d.who][d.i][0]:charts[d.i][1]);
  const tag=row.place||(meetHere?introductions[d.who].place:d.kind==='reply'?'投递完成':personal?strands[d.who].room:isSide?'白帆号 · 舰内餐厅':places[d.i]);
  let options='';
  if(row.options&&canChoose){
    const start=row.final?finalPage*4:0;
    const page=row.final?'<div class="choice-pages">'+[0,1,2,3].map(n=>btn('endPage:'+n,'第 '+(n+1)+' 组','','btn '+(n===finalPage?'on':''))).join('')+'</div>':'';
    options='<div class="answers '+(row.final?'four':'')+'">'+row.options.slice(start,start+4).map(([text,desc,id,a,lock],i)=>btn('choice:'+(i+start),
    '<span>'+text+'</span><em>'+desc+'</em>',lock?'lock':'play','answer',lock)).join('')+page+'</div>';
  }
  toScene('story',`
    <div class="storyTop"><span class="kicker">${meetHere?'登舰之夜':d.kind==='reply'?'尾声':personal?'同伴手记':isSide?'餐后时光':(d.replay?'回放  ':'')+ (d.i===INTRO?'序章':'第 '+numberOf(d.i)+' 章')}　</span>${chapterName}<small>${icon('pin')}${tag}</small></div>
    <div class="storytools">${d.replay&&row.heading?btn('sections','分段','pin','minor'):''}${btn('hide','隐藏','','minor',false,'V 隐藏界面，点击或按键恢复')}${btn('history','回顾','book','minor')}${btn('autoRead',autoRead?'自动中':'自动','play','minor '+(autoRead?'accent':''))}
      ${btn('skip',d.replay?'结束':'跳过','skip','minor')}${square('menu','menu','菜单')}</div>
    ${options}
    <div class="speech panel" data-next="1" style="--tone:${guest?.tone||'#ffcf78'}">
      <div class="nameplate">${speaker(row)}<small>${row.role||duty||(who===-2?'SIGNAL':'白帆号')}</small></div>
      <p id="words" aria-live="polite"></p>
      <span class="speech-count">${d.kind==='post'&&isBreak(d.i)?'归航记录　'+pad(d.page+1):meetHere&&d.answer==null?'初次见面　'+pad(d.page+1):pad(d.page+1)+' / '+pad(transcript.length+Number(d.kind==='pre'&&forks[d.i]!=null&&s.route[d.i]==null||personal&&d.i%2===0&&s.arc[d.who].picks[d.i/2]==null))}</span>
      ${options?'<span class="nextline">请选择回应</span>':btn('next',row.button||'继续','play','nextline minor')}
    </div>`);
  if(options)lineFull=true;
  updateLine();
}
function toggleUI(){
  hiddenUI=!hiddenUI;screenEl.classList.toggle('invisible',hiddenUI);
  autoRead=false;readyAt=0;
  if(!hiddenUI){lineFull=true;updateLine();const key=$('[data-cmd="autoRead"]');if(key)key.outerHTML=btn('autoRead','自动','play','minor');}
}
function updateLine(){
  if(modal||hiddenUI)return;
  const str=currentLine.text,n=lineFull||prefs.text===3?str.length:min(str.length,1+floor((time-lineTime)*[14,28,53][prefs.text]));
  if(n!==visibleCount){
    visibleCount=n;$('#words').textContent=str.substring(0,n);
    if(n%3===0&&!lineFull&&currentLine.id>=0)sfx('type');
  }
  if(n===str.length){
    lineFull=true;
    if(!readyAt)readyAt=time+1.5+str.length*.043;
    if(autoRead&&!currentLine.sign&&time>readyAt&&(!currentLine.options||record.replay&&record.kind!=='meet'))nextLine();
  }
}
function nextLine(){
  if(!lineFull){lineFull=true;return;}
  if(currentLine.options&&(!record.replay||record.kind==='meet'))return;
  record.page++;showLine();
}
function choose(i){
  const d=record,choice=currentLine.options[i];if(!choice||choice[4])return;
  if(d.kind==='post'){
    book.pages[i]=epilogue(i,s);book.tails[i]=postscript(i,s);
    if(!book.ends.includes(i))book.ends.push(i);
    begin({kind:'reply',i:FINAL,page:0,end:i,lead:book.tails[i]});return;
  }
  if(d.kind==='meet'){
    if(currentLine.promise)d.promise=i;
    else d.answer=i;
  }else if(d.kind==='thread'){
    const a=s.arc[d.who],k=d.i/2;
    if(a.picks[k]==null){
      a.picks[k]=i;s.bond[d.who]+=1+Number(k===0&&i===wishes[d.who]);toast(choice[1]);sfx('cash');
    }
  }else if(s.route[d.i]==null){
    s.route[d.i]=i;s.bond[choice[2]]++;
    if(i===1)s.money+=decisionMoney[d.i]||0;
    toast(choice[1]);sfx('cash');
  }
  transcript=buildScript(d);record.page++;showLine();
}
function skip(){
  if(record.replay){finishScene();return;}
  const next=transcript.findIndex((row,n)=>n>=record.page&&row.options);
  if(next>=0){record.page=next;showLine();}else finishScene();
}
function finishScene(){
  const d=record;autoRead=false;
  if(d.kind==='meet'){
    if(!d.replay){
      if(d.who===1&&d.promise!=null&&s.promise==null){
        s.promise=d.promise;s.bond[1]++;toast('闻笙记住了你的回答　·　信赖 +1');
      }
      s.night[d.who]=d.answer;
    }
    return board(d.tour);
  }
  if(d.kind==='wreck'){
    if(d.replay&&!d.toBoard){record=null;return archive();}
    return board(!!d.tour);
  }
  if(d.kind==='reply'){
    if(!d.replay){s.dlg=null;s.ending=d.end;persist();}
    ending(d.end,!!d.replay);return;
  }
  if(d.replay){record=null;if(d.kind==='thread')caseView(d.who);else if(d.kind==='talk')cafe();else archive(logPage);return;}
  s.dlg=null;
  if(d.kind==='opening'){persist();brief(INTRO);return;}
  if(d.kind==='pre'){
    s.ready=true;persist();brief(d.i);return;
  }
  if(d.kind==='thread'){
    const id=d.who,a=s.arc[id];
    if(a.step===d.i){
      a.step++;a.last=s.passed;
      if(d.i%2)s.bond[id]++;
      if(a.step===3)toast('随行委托开放　·　'+charts[INTRO+id][0]);
      else if(d.i%2)toast(crew[id].name+'信赖 +1');
    }
    persist();return caseView(id);
  }
  if(d.kind==='talk'){
    const id=d.who;
    if(s.talks[id]===d.i){
      s.talks[id]++;s.bond[id]++;
      toast(crew[id].name+'信赖 +1'+(s.bond[id]===3?'　协力效果已生效':''));
    }
    persist();if(d.fromCase)caseView(id);else cafe();return;
  }
  persist();hub();
  const changed=[1,2,3,4,5,6,7].filter(id=>aboard(id,s.passed)!==aboard(id,s.passed-1));
  if(changed.length)toast(changed.map(id=>crew[id].name+(aboard(id,s.passed)?' 登舰':' 离舰')).join('　·　'));
}
function historyView(){
  const lines=transcript.slice(0,record.page+1);
  overlay('history',`<h2>对话回顾 ${square('close','cross','返回')}</h2>
    <div class="loglist">${lines.map(v=>`<div><b style="color:${crew[v.id]?.tone||'#c2b8de'}">${speaker(v)}</b><p>${v.text}</p></div>`).join('')}</div>
    <div class="flex">${btn('close','返回对话','back','btn gold')}</div>`);
  const el=$('.loglist');el.scrollTop=el.scrollHeight;
}
function viewSections(){
  if(!record?.replay||!currentLine.heading)return;
  const stops=[];
  for(const [pos,r] of transcript.entries()){
    if(r.heading&&r.heading!==stops.at(-1)?.heading)stops.push({heading:r.heading,pos});
  }
  const active=stops.findLastIndex(v=>v.pos<=record.page);
  overlay('sections',`<h2>分段回看 ${square('close','cross','返回')}</h2>
    <div class="pausebuttons">${stops.map((v,j)=>btn('jumpRead:'+v.pos,pad(j+1)+'　'+v.heading,'play','btn '+(j===active?'on':''))).join('')}</div>
    <p class="sub">只在回忆中翻页，不改变航行进度。</p>`,true,active);
}
function drawRoom(g,t,id,warm=false){
  weather(g,id,t,false,t*1.3);
  const n='#0c1027',a='#202046',b='#423559',l=warm?'#f68f53':'#7ae5fc';
  box(g,'#11133138',-160,-96,960,552);
  for(let x=-106;x<780;x+=213){
    poly(g,n,x,-96,x+28,-96,x-37,237,x-56,237);
    line(g,b,x+8,0,x-39,230,4);line(g,a,x+12,0,x-36,231,7);
    line(g,l,x+18,0,x-6,110);
  }
  for(let i=0;i<3;i++){
    box(g,[n,a,b][i],-160,-96,960,141-i*4);
    box(g,[n,a,b][i],-160,212+i*4,960,12);
  }
  box(g,n,-160,231,960,226);
  for(let x=-129;x<795;x+=58){
    box(g,b,x,31,53,2);box(g,l,x,38,32);
    box(g,a,x,233,48,13);box(g,b,x+2,236,44,7);
    box(g,l,x+4,238,5,3);box(g,l,x+11,238,3,3);
  }
  if(warm){
    for(let x of [95,310,541]){
      box(g,n,x,25,2,44);
      poly(g,b,x-18,80,x-5,59,x+5,59,x+18,80);
      box(g,'#ffc56b',x-17,79,34,3);glow(g,'#ff8b3e',x,82,44,.56);
    }
    box(g,'#412542',-160,221,960,106);
    box(g,'#9b574e',-160,219,960,3);
    for(let x of [49,251,461,562]){
      box(g,'#592d3b',x+11,205,8,9);box(g,'#fdc48e',x,201,15,16);
      box(g,'#fff0c2',x,201,15,3);box(g,'#ae6556',x,215,16,4);
      for(let i=0;i<11;i++)box(g,'#fff5bf77',x+8+sin(t*2+i*.4),197-i,2);
    }
  }else{
    for(let x of [41,294,490]){
      poly(g,n,x-12,224,x-5,187,x+54,187,x+62,224);
      box(g,a,x,191,50,26);
      for(let j=0;j<18;j++)box(g,l,x+j*2+6,204,1,round(sin(t*3+j*.34)*5-6));
      box(g,l,x+6,210,21);box(g,b,x+8,214,35);
    }
  }
}
function storyArt(g,t){
  const d=record,side=d.kind==='talk'||d.kind==='thread',i=side?min(FINAL,max(0,s.passed-1)):d.i;
  const id=currentLine.id;
  if(currentLine.stamp)return dispatchFrame(g,currentLine.stamp,t-lineTime);
  if(currentLine.relic!=null)return evidenceFrame(g,currentLine.relic,t-lineTime);
  if(storyFrame(g,d,currentLine,t-lineTime))return;
  if(id===-3){
    box(g,'#09091b',-160,-96,960,552);
    const a=(t-lineTime);glow(g,'#845579',320,139,123,.16);
    for(let j=0;j<67;j++)box(g,j%3?'#764864':'#cd9476',(j*157)%934-142,(j*67+t*2)%500-64);
    for(let j=0;j<2;j++){
      const r=(((a+.6*j)%2.4)/2.4);
      g.globalAlpha=1-r;
      for(let n=0;n<98;n++)box(g,'#ffb46f',320+cos(tau*n/98)*92*r,137+sin(tau*n/98)*92*r,2,1);
    }g.globalAlpha=1;twinkle(g,320,137,5);return;
  }
  if(currentLine.scene)firstDayArt(g,currentLine,t,t-lineTime);
  else if(d.kind==='meet')meetingArt(g,d.who,t);
  else if(d.kind==='reply')weather(g,[0,3,6,6,5,4,1,2,0,3,1,6,6][d.end],t,false,t*1.5);
else if(side||[5,7,10,12,13,15,18,20,21,25].includes(i)&&!currentLine.cut)drawRoom(g,t,skiesAt(i),side);
  else routeWeather(g,i,t,t*4);
  if(!currentLine.cut&&!fullTableau(currentLine.scene)){
    actor(g,0,157,t,1,id===0,leftFace,1.06,279);
    if(partner&&!(d.kind==='post'&&d.i===FINAL&&id===-2))actor(g,partner,482,t,-1,id===partner,rightFace,1.06,279);
  }
  if(!hiddenUI){
    box(g,grad(g,0,181,0,264,'#0d0f2600','#0d0f2699'),-160,181,960,140);
    if(currentLine.options&&(!d.replay||d.kind==='meet'))box(g,'#08082677',-160,-96,960,552);
  }
}
function strip(name,ico,back='hub',extras=''){
  return `<header class="strip">${square(back,'back',back==='title'?'返回标题':'返回')}${icon(ico)}<h2>${name}</h2>
    <div class="r">${extras||`<span class="cyan">陆遥　LV.${pad(s.lvl)}</span><span class="accent">${icon('coin')}${s.money} CR</span>`}
    ${square('settings','gear','设置')}${square('menu','menu','菜单')}</div></header>`;
}
const networks=[
  [[97,397],[159,240],[300,299],[329,451],[488,385],[445,224],[594,264],[666,443],[802,359],[826,211]],
  [[97,240],[176,416],[313,358],[362,211],[493,280],[472,437],[639,401],[634,217],[782,268],[839,445]],
  [[99,333],[216,216],[260,423],[401,345],[480,211],[608,287],[540,442],[719,423],[831,337],[753,203]]
];
let nodes=networks[0];
function atlas(){
  const g=surface(960,552),r=seed(3425),n=noiseField(r);
  g.translate(160,96);
  box(g,grad(g,0,-85,0,419,'#0b0e26','#24204c','#773665','#be6667'),-160,-96,960,552);
  for(let i=0;i<850;i++)box(g,['#8b86c9','#efe0d4','#564b94'][i%3],r(-160,800),r(-96,425));
  glow(g,'#ff7643',15,248,125,.64);
  // Atmospheric limb, then relief across the planet
  let cx=174,cy=408,R=333;
  const tex=g.getImageData(0,0,960,552),bits=tex.data,cache={};
  for(let y=-R;y<-R+372;y++){
    const w=sqrt(R*R-y*y);
    for(let x=floor(-w);x<w;x++){
      let depth=sqrt(max(0,1-(x*x+y*y)/R/R)),u=x*.015-depth*3,v=y*.024+depth*2;
      let land=n(u,v)+.39*n(u*3,v*2)+.13*n(u*11,v*11);
      let cloud=n(u*3,v*8)*.6+n(u,v*3);
      let color=land>.01?(land>.22?'#405076':'#2b315a'):'#1e2552';
      if(land<-.16)color='#171e46';
      if(land>0&&land<.03&&r()>.82)color='#fdac72';
      if(cloud>.36)color=cloud>.5?'#6f658a':'#564976';
      if(depth<.18)color=depth<.085?'#ffe8bc':depth<.119?'#ffa27f':'#d05d73';
      else if(depth<.27)color=cloud>.3?'#f38e82':'#984870';
      const rgb=cache[color]??(cache[color]=parseInt(color.slice(1),16));
      const m=((96+cy+y)*960+160+cx+x)*4;
      bits[m]=rgb>>16;bits[m+1]=rgb>>8&255;bits[m+2]=rgb&255;bits[m+3]=255;
    }
  }
  g.putImageData(tex,0,0);
  box(g,grad(g,0,40,0,420,'#0809291c','#0809298c','#070923'),-160,15,960,441);
  for(let i=-160;i<800;i+=28)box(g,'#c9deff0b',i,-96,1,552);
  for(let i=-80;i<440;i+=28)box(g,'#c9deff0b',-160,i,960);
  return g.canvas;
}
const mapVariants=[];let mapTexture=null;
function worldMap(g,t){
  if(!mapTexture)mapTexture=atlas();
  const actIndex=actOf(selected);
  if(actIndex&&!mapVariants[actIndex]){
    const a=surface(960,552);a.filter=actIndex===1?'hue-rotate(78deg) brightness(.8)':'hue-rotate(-52deg)';
    a.drawImage(mapTexture,0,0);mapVariants[actIndex]=a.canvas;
  }
  g.drawImage(mapVariants[actIndex]||mapTexture,-160,-96);
  if(actIndex===1)for(let j=0;j<15;j++){
    let x=j*151%570,y=j*113%360,w=10+j%4*3;
    poly(g,'#29183b',x-w,y,x-4,y-w,x+w,y-w/2,x+w/2,y+w);
    poly(g,'#59436a',x-w,y,x-4,y-w,x+w,y-w/2,x,y-w/2);
  }
  if(actIndex===2){glow(g,'#ffa746',283,153,159,.33);for(let i=0;i<240;i++)box(g,'#ffd3a567',283+cos(i*tau/240)*196,153+sin(i*tau/240)*79,4,1);}
  for(let i=0;i<41;i++){
    let x=((i*157.6)%899)-100,y=i*79%360;
    g.globalAlpha=.4+sin(i+t*1.4)*.4;twinkle(g,x,y,i%3?1:2,'#d1eaff');
  }g.globalAlpha=1;
  nodes.forEach(([u,v],j)=>{
    const i=actIndex*PAGE+j;
    let x=u/2,y=v/2;
    if(j>0){
      let [a,b]=nodes[j-1];
      let len=hypot(x-a/2,y-b/2);
      for(let j=0;j<len;j+=4)box(g,i<=s.passed?'#ffca7c':'#a6a3c4',mix(a/2,x,j/len),mix(b/2,y,j/len),2,1);
    }
const c=skies[skiesAt(i)][6],open=i<=s.passed;
    glow(g,open?c:'#857eb1',x,y,37,open?.44:.28);
    g.save();g.globalAlpha=open?1:.56;
    g.drawImage(portIcon(i),round(x)-32,round(y-29+1.7*sin(t*1.6+i)));g.restore();
    if(i===selected){
      for(let j=0;j<40;j++)if(j%10<7)box(g,'#ffdd89',x+cos(t*.5+j*tau/40)*26,y+sin(t*.5+j*tau/40)*26,2,2);
    }
    if(i===min(s.passed,FINAL)){
      g.drawImage(smallCraft(-1),round(x-43),round(y-(y<115?22:29)+sin(t*2)*2),34,31);
    }
  });
}
function hub(sel=min(s.passed,FINAL)){
  sim=false;selected=sel;nodes=networks[actOf(sel)];record=null;
  const done=s.passed===STAGES,repeat=selected<s.passed,unread=availableTalks(),dates=complement(s.passed).filter(hasDate).length;
  toScene('hub',`
    ${strip('航线图','pin','title',`${btn('notes',puzzles.some((_,j)=>insight(j).ready)?'线索簿 ◆':'线索簿','book','btn')}<span>白帆号　/　<b>LV.${pad(s.lvl)}</b></span><span class="cyan">${icon('mail')}${stampsHere(actOf(sel))}</span><span class="accent">${icon('coin')}${s.money} CR</span>`)}
<div class="chart-tabs">${chartsOpen(actOf(sel),'map')}</div>
    <aside class="dock panel"><div class="kicker">白帆号　/　舰内</div>
    ${[['pilot','飞行员','person',s.pt?`可分配 ${s.pt} 点`:'查看能力'],['hangar','整备机库','wrench','雨燕 07'],['lab','武器研发','gun',guns[s.equipped][0]],['cafe','舰内餐厅','cup',dates?`${dates} 位可赴约`:unread?`${unread} 段新谈话`:'同伴信赖']].map(([cmd,label,ic,t])=>btn(cmd,`<span>${label}<small>${t}</small></span>`,ic,'docklink')).join('')}
    </aside>
    <div class="station-info panel"><div><div class="kicker">${repeat?'自由重飞':!s.passed?'临时试飞':'主线任务'}　/　${pad(sel+1)}　 ${charts[sel][0]}</div>
      <h2>${charts[sel][1]}</h2><div class="sub">${charts[sel][3]}${repeat&&s.stars[sel]?'　·　最佳 '+s.stars[sel]:''}</div></div>
      ${s.stamps[sel]?btn('mail:'+sel,'拆阅信件','mail'):''}
      ${done&&sel===FINAL?btn('reviewEnd','重选结局','book'):''}
      ${btn('goRoute',repeat?'再次出击':s.ready?'出击准备':'推进剧情','ship','btn gold')}</div>
    ${nodes.map(([x,y],j)=>{const n=actOf(sel)*10+j;return `<button class="map-node ${n===selected?'current':''}" data-cmd="node:${n}" style="left:${x}px;top:${y}px" ${n>s.passed?'disabled':''}><span>${n>s.passed?icon('lock'):s.stamps[n]?icon('mail'):''}${charts[n][0]}</span></button>`}).join('')}`);
  mark(screenEl.querySelector('[data-cmd="goRoute"]'));
}
function availableTalks(){return complement(s.passed).reduce((n,id)=>n+max(0,unlockedTalks(id,s.passed)-s.talks[id]),0);}
function pastTalks(id){
  const list=tableTalk[id].slice(0,s.talks[id]).map(([name],i)=>btn('listen:'+id+':'+i,pad(i+1)+'　'+name,'','btn')).join('');
  overlay('past','<h2>'+crew[id].name+'　/　往日谈话 '+square('close','cross','关闭')+'</h2><div class="past-list">'+list+'</div><div class="flex">'+btn('close','返回餐厅','back','btn gold')+'</div>');
}
function cafe(page=crewPage){
  const active=complement(s.passed);
  crewPage=clamp(page,0,floor((active.length-1)/3));roster=active.slice(crewPage*3,crewPage*3+3);
  const list=roster.map((id,j)=>{
    const c=crew[id],read=s.talks[id],open=read<unlockedTalks(id,s.passed);
    return `<div class="table" style="left:${52+((3-roster.length)/2+j)*404}px;--tone:${c.tone}">
      <div class="kicker">${c.role}　/　日常 ${read}${read?btn('past:'+id,'回顾','book','past'):''}</div><h2>${c.name} <span>${icon('heart')} ${s.bond[id]}</span></h2>
      <p>${s.bond[id]>=3?'协力生效':'信赖 3 解锁'}　·　${support[id]}</p>
      ${btn('talk:'+id,open?'谈谈「'+tableTalk[id][read][0]+'」':read===tableTalk[id].length?'谈话已完结':'下一站再聊','cup','btn',!open)}
      ${btn('case:'+id,(hasDate(id)?'◆ ':'')+strands[id].title+'　'+s.arc[id].step+'/4','book','btn journal'+(hasDate(id)?' accent':''))}</div>`;
  }).join('');
  const tabs=Array.from({length:Math.ceil(active.length/3)},(_,i)=>{
    const names=active.slice(i*3,i*3+3).map(id=>crew[id].name+(hasDate(id)||unlockedTalks(id,s.passed)>s.talks[id]?' ◆':'')).join('　');
    return btn('crewPage:'+i,names,'','btn '+(i===crewPage?'on':''));
  }).join('');
  toScene('cafe',`${strip('舰内餐厅','cup')}${list}<div class="crew-tabs">${tabs}</div><div class="cafe-help">${s.passed>=FINAL?'自由赴约':shifts[s.passed%3]+'　·　首通换班'}　/　下方手记开启个人剧情　·　累计救援 ${savedPeople(s)} 人</div>${btn('hub','返回航线','back','btn dock-back')}`);
}
function paintCafe(g,t){
  drawRoom(g,t,skiesAt(min(s.passed,FINAL)),true);
  roster.forEach((id,j)=>actor(g,id,116+202*((3-roster.length)/2+j),t,j===2?-1:1,true,'笑',.93,290));
}
const pips=(lv,total=5)=>`<span class="pips">${Array.from({length:total},(_,i)=>`<i class="${i<lv?'lit':''}"></i>`).join('')}</span>`;
function price(i,n,mode=scene){
  if(mode==='hangar')return [190,190,230,300][i]+n*175;
  return !n?guns[i][3]:[220,240,320,390,370,405,435,470][i]+(n-1)*255;
}
function laboratoryTabs(){
  return '<div class="labnav">'+['主武器 1–4','主武器 5–8','副武器'].map((title,i)=>
    btn('gunPage:'+i,title,'','labtab'+(gunPage===i?' chosen':''))).join('')+'</div>';
}
function mountShop(cursor){
  const rows=auxTypes.map((z,i)=>{
    const lv=s.mounts[i],amount=auxCost(i,lv),full=lv>=7,locked=s.passed<z.at;
    return `<div class="buildrow"><div><h3 style="color:${z.color}">${z.key}　${z.name} ${pips(lv,7)}</h3>
      <small>${z.hint}　·　${z.period} 秒</small></div><div class="buy">${locked?
        `<span class="mountlock">${icon('lock')}通关 ${pad(z.at)} 获图纸</span>`:
        (lv?btn('mount:'+i,s.aux===i?'已装备':'装备','','btn',s.aux===i):'')+
        btn('develop:'+i,full?'已满级':(lv?'':'解锁 ')+amount+' CR',full?'':'plus','btn',full||amount>s.money)
      }</div></div>`;
  }).join('');
  const z=auxTypes[s.aux];
  toScene('lab',`${strip('武器研发','gun')}
    <section class="readout panel mountinfo"><div class="kicker">副武器　/　LV.${s.mounts[s.aux]}</div>
    <h2 style="color:${z.color}">${z.key}　${z.name}</h2><p>${z.info}</p></section>
    <section class="build panel"><h3>${laboratoryTabs()}<b>${s.money} CR</b></h3>
    ${rows}<p class="sub">每级增加 12% 威力　·　按 ZXCV 切换已研发的副武器</p></section>
    <div class="save-note">${icon('save')} ${storageOK?'改动自动保存':'进度仅本次有效'}</div>${btn('hub','返回航线','back','btn gold dock-back')}`,cursor);
}
function garage(mode,cursor=mode==='lab'?gunPage:0){
  if(mode==='lab'&&gunPage===2)return mountShop(cursor);
  const pilot=mode==='pilot',lab=mode==='lab',stats=loadout(s),vals=pilot?s.skills:lab?s.guns:s.parts;
  const labels=pilot?abilities:lab?guns:parts;
  const from=lab?gunPage*4:0;
  const rows=labels.slice(from,from+4).map(([name,desc],j)=>{
    const i=j+from;
    const n=vals[i],maxed=n>=(pilot?10:7),cost=price(i,n,mode);
    return `<div class="buildrow"><div><h3 style="${lab?'color:'+guns[i][2]:''}">${name} ${pips(n,pilot?10:7)}</h3>
      <small>${desc}</small></div>
      ${pilot?`<div class="adjust">${btn('spend:'+i+':-1','','minus','small',!n,'撤回'+name)}<b>${n}</b>${btn('spend:'+i+':1','','plus','small',maxed||!s.pt,'提升'+name)}</div>`:
       `<div class="buy">${lab&&n?btn('equip:'+i,s.equipped===i?'已装备':'装备','','btn',s.equipped===i):''}
       ${btn('buy:'+i,maxed?'已满级':(lab&&!n?'解锁 ':'')+cost+' CR',maxed?'':'plus','btn',maxed||s.money<cost)}</div>`}
    </div>`;
  }).join('');
  let st=pilot?[['火力',round(stats.damage*100)+'%'],['暴击',round(stats.crit*100)+'%'],['航速',round(stats.speed)],['充能',round(stats.charge*100)+'%']]:
    lab?guns.slice(from,from+4).map(([name],j)=>[name,s.guns[from+j]||'—']):
    [['耐久',stats.hp],['护盾',stats.shield],['回复',stats.regen+'/s'],['冲刺',stats.dash.toFixed(2)+'s']];
  toScene(mode,`${strip(pilot?'飞行员能力':lab?'武器研发':'整备机库',pilot?'person':lab?'gun':'wrench')}
    <section class="readout panel"><div class="kicker">${pilot?'PILOT　 /　 LV.'+pad(s.lvl):'SWIFT　 /　 07'}</div>
      <h2>${pilot?'陆遥':lab?guns[s.equipped][0]:'雨燕号'}</h2><div class="specs">${st.map(([l,v])=>`<div>${l}<b>${v}</b></div>`).join('')}</div>
    </section>
    <section class="build panel"><h3>${pilot?'能力分配':lab?laboratoryTabs():'机体改装'}<b>${pilot?'剩余 '+s.pt+' 点':s.money+' CR'}</b></h3>
    ${rows}<p class="sub">${pilot?'经验 '+s.xp+' / '+needXP(s.lvl)+'　·　能力点可随时撤回再分配':lab?'每级增加 17% 威力　·　战斗中可切换全部已解锁武器':'改装即刻生效　·　信用点可通过重飞赚取'}</p></section>
    <div class="save-note">${icon('save')} ${storageOK?'改动自动保存':'进度仅本次有效'}</div>${btn('hub','返回航线','back','btn gold dock-back')}`,cursor);
}
function paintShop(g,t){
  const pilot=scene==='pilot';
  drawRoom(g,t,pilot?1:scene==='lab'?3:2);
  box(g,'#0a112944',-160,-96,960,552);
  if(pilot)actor(g,0,146,t,1,true,'',1.33,314);
  else{
    // Hangar floodlights and an animated scanning beam over the airframe.
    for(let j of [57,198]){
      poly(g,'#befcff19',j,44,j+24,44,j+96,250,j-78,250);
      box(g,'#8afaff',j,44,24,3);glow(g,'#6bdbff',j+12,46,32,.3);
    }
    g.drawImage(swift,15,round(59+sin(1.6*t)*2),260,180);
    if(scene==='lab'){
      const y=74+round((t*41)%155);
      box(g,'#88f9ff88',30,y,225);
    }
  }
}
function training(n=0){
  n=clamp(n,0,discovered()*PAGE-1);sim=true;selected=n;chapter=n;const page=actOf(n);
  toScene('sim',`${strip('模拟战斗','ship','title',`<span class="cyan">模拟　/　主武器全开　·　副武器沿用研发进度</span>`)}
    <div class="sim-pick panel"><div class="sim-tabs">${chartsOpen(page,'sim')}</div>
      ${charts.slice(page*10,page*10+10).map((row,j)=>{const i=page*10+j;return btn('sim:'+i,`<b>${pad(i+1)}</b> ${row[0]}`,'','sim-row '+(n===i?'active':''))}).join('')}</div>
    <div class="sim-target"><div class="kicker">拦截目标　/　${pad(n+1)}</div><h1>${charts[n][2]}</h1></div>
    <div class="sim-info panel"><p>${charts[n][4]}</p><div class="sub">不影响剧情存档　·　最高分 ${pad(book.high,7)}</div>
      <div class="flex">${btn('difficulty','难度 · '+difficulties[prefs.difficulty])}${btn('simLaunch','开始模拟','play','btn gold')}</div></div>`,14);
  mark(screenEl.querySelector('[data-cmd="simLaunch"]'));
}
function flightPilot(){
  return sim?{...pilotForSim(chapter,s),device:practiceDevice,equipped:practiceGun,aux:practiceAux}:s;
}
function focusLaunch(){
  mark(screenEl.querySelector('[data-cmd="launch"]'));
}
function prepareWeapon(aux,n){
  if(scene!=='brief'||modal)return;
  const pilot=flightPilot(),field=aux?'aux':'equipped';
  const levels=aux?pilot.mounts:chapter===INTRO?issuedGuns:pilot.guns;
  if(!aux&&n===-1)n=nextGun(levels,levels[pilot.equipped]?pilot.equipped:0);
  if(!levels[n]){
    if(aux&&auxTypes[n])toast(auxTypes[n].name+'　·　'+auxHint(n,s.passed));
    else if(!aux&&guns[n])toast(chapter===INTRO?'邮航局只配发脉冲炮和扇形弹':guns[n][0]+'　·　请先在武器研发室解锁');
    return;
  }
  if(sim){
    if(aux)practiceAux=n;else practiceGun=n;
  }else if(s[field]!==n){s[field]=n;persist();}
  $$(aux?'.auxpick':'.gunpick').forEach((el,i)=>el.setAttribute('aria-pressed',String(n===i)));
  $(aux?'#aux-tip':'#gun-tip').textContent=aux?auxTypes[n].hint:guns[n][1];
  focusLaunch();sfx('move');
}
function brief(n,trainingMode=false){
  chapter=n;sim=trainingMode;
  if(sim&&!s.mounts[practiceAux])practiceAux=s.aux;
  const ready=s.losses>=2&&!sim,id=max(0,n-INTRO),pilot=flightPilot();
  toScene('brief',`
    ${strip(trainingMode?'模拟出击':id?'随行委托':'出击准备','ship',sim?'training':n===INTRO?'title':id?'case:'+id:'hub',`${btn('plan','敌情　/　'+devices[chosenDevice()][0],'book','btn')}<span class="accent">${sim?'主武器全开':'雨燕七号　 /　 LV.'+pad(s.lvl)}</span>`)}
    <div class="brief-name"><div class="kicker">${n===INTRO?'序章':id?crew[id].name:acts[actOf(n)]}　/　${numberOf(n)}</div><h1>${charts[n][0]}</h1>
      <p>${sim&&n===7?'守住回流风场，掩护车队撤离':charts[n][3]}</p>${id?`<p class="escort-hint">${supportLabel(s,id)}　·　加分条件　${bonusNames[id]}</p>`:''}</div>
    <div class="intel panel"><div class="kicker">${sim?'模拟靶机':traffic[n][0]}　/　拦截目标</div><h2>${charts[n][2]}</h2>
      <p>${charts[n][4]}</p><div class="sub">${n===INTRO?'邮航局配发　·　双主炮与双燕弹':ready?'援护已开启 · 护盾 +35':orders[orderAt(n)][1]+(id?'':'　·　收信得邮戳')}</div>
    </div>
    <div class="launch panel">
      <div class="weapon-banks">${loadoutBank(pilot,false)}${loadoutBank(pilot,true)}</div>
      <div class="launchrow">
        <div class="lesson">
          <span class="move-keys"><kbd>方向键 / WASD</kbd> 移动</span><span class="move-keys"><kbd>Shift</kbd> 慢移</span>
          <span class="move-keys"><kbd>空格</kbd> 冲刺</span><span class="move-keys"><kbd>F</kbd> 过载</span>
          <span class="move-keys fire-mode">${prefs.auto?'自动开火':'按住 <kbd>J</kbd> 开火'}</span>
          <span class="move-touch">轻触武器换装</span><span class="move-touch">拖动战机${prefs.auto?'移动':'开火'}</span>
          <span class="move-touch">战斗中点按冲刺或过载</span>
        </div>
        ${btn('difficulty',difficulties[prefs.difficulty]+'难度')}${btn('launch','立即出击','ship','btn gold')}</div>
    </div>`,1);
  focusLaunch();
}
function paintBrief(g,t){
  routeWeather(g,chapter,t,t*4);
  const m=scene==='sim';
  if(!m){
    const side=chapter>INTRO;
    flypast(g,t,side?-15:-55,106+sin(t)*2,side ? .26 : .35);
  }
  const [x,y]=m?[465,132]:[335,137];
  glow(g,'#7eaaff',x,y,109,.25);
  const stage=bossAt(chapter);
  if(stage>=0){
    g.save();g.translate(x,y);g.scale(m?1:.9,m?1:.9);
    paintBoss(g,{stage,x:0,y:sin(t*2)*3,age:t},t);g.restore();
  }
  else for(let j=0;j<3;j++){
    const k=parseInt(waves[chapter][j][0],36);
    g.drawImage(smallCraft(k),x-73+abs(j-1)*56,round(y-95+j*53+sin(t*2+j)*4),92,85);
  }
}


function pilotForSim(n,source){
  const v=fresh(),a=floor(n/4);
  v.passed=n;v.skills=[min(10,a+1),a,1+floor(a/2),a];v.parts=[a,a,1+floor(a/2),1+floor(a/2)];v.guns.fill(min(7,1+floor(n/4)));
  if(source){v.mounts=source.mounts.slice();v.passed=source.passed;}
  return v;
}
function launch(){
  clearTimeout(toastTimer);$('#toast').classList.remove('on');
  keys.clear();sfx('go');
  const b=sortie=new Sortie(chapter,flightPilot(),sim),cfg=b.cfg;
  toScene('fight',`
    <div class="tophud">
     <span class="mission">${numberOf(chapter)}　${charts[chapter][0]}</span>
     <div class="routebar"><span id="flight-progress"></span><div class="bar"><i id="flightbar"></i></div></div>
     <span class="num"><b id="score"></b> ${icon('mail')}<span id="mailcount"></span></span>
     ${square('sound',prefs.mute?'mute':'sound','声音')}${square('pause','pause','暂停')}
    </div>
    <div id="callout"></div><div id="radio"></div><div id="chain"></div>
    <div class="hud">
      <div class="health">${[['机体','hp',cfg.hp],['护盾','shield',cfg.shield]].map(([title,id,num])=>`<div>${title}<div class="bar"><i id="${id}"></i></div><span id="${id}value"></span></div>`).join('')}</div>
      <div class="guns">${guns.map(([name,desc,col],n)=>btn('gun:'+n,`<i style="--col:${col}">${n+1}</i>${cfg.levels[n]?name:icon('lock')}`,'','gun minor',!cfg.levels[n])).join('')}</div>
      <div class="auxbank">${auxTypes.map((z,n)=>btn('aux:'+n,`<i style="--col:${z.color}">${z.key}</i>${b.mounts[n]?z.name:icon('lock')}<span style="background:${z.color}"></span>`,'','auxgun minor',!b.mounts[n],z.key+' '+z.name+'　'+(b.mounts[n]?z.info:auxHint(n,s.passed)))).join('')}</div>
      <button data-cmd="dash" class="skill minor" id="dash"><kbd>空格</kbd> 冲刺 <i></i></button>
      <button data-cmd="boost" class="skill minor" id="boost"><kbd>F</kbd> <span>过载</span><i></i></button>
    </div>`);
  b.dom=Object.fromEntries($$('#screen [id]').map(v=>[v.id,v]));
  b.gunButtons=$$('.gun');b.auxButtons=$$('.auxgun');b.noted='';
  updateHud(true);
}
function updateHud(force=false){
  const b=sortie,p=b.p,t=b.t,d=b.dom,boss=b.boss;
  if(!force&&t-b.lastHud<.033)return;
  b.lastHud=t;
  function txt(el,v){if(el.textContent!==String(v))el.textContent=v;}
  const width=(el,n)=>el.style.transform='scaleX('+clamp(n,0,1).toFixed(3)+')';
  for(const key of ['hp','shield']){
    txt(d[key+'value'],Math.ceil(p[key])+'/'+b.cfg[key]);
    width(d[key],p[key]/b.cfg[key]);
  }
  txt(d.score,pad(b.points,7));txt(d.mailcount,b.mail+'/2');
  const task=b.side?bonusStatus(b).label:b.carrier?'护航 '+Math.ceil(max(0,b.carrier.hp)/b.carrier.max*100)+'%':b.mode==='rescue'?'救援 '+b.saved+' 人':b.mode==='signal'?'信标 '+b.signals:orders[b.mode][0];
  const trans=boss?.intermission===1;
  const cue=chapter===9?'沿蓝色通道避开主炮':chapter===19?'击毁上下两座炮台':'收集金色灯火 '+b.torches+' / 5';
  txt(d['flight-progress'],b.intro&&boss?'紧急通信　/　装甲无法穿透':trans?cue:task+'　/　'+(boss?'BOSS　'+charts[chapter][2]+'　'+Math.ceil(max(0,boss.hp/boss.max)*100)+'%':'航程　'+floor(min(100,t/b.bossAt*100))+'%　'+Math.ceil(max(0,b.bossAt-t))+'s'));
  d.flightbar.classList.toggle('enemy',!!boss);width(d.flightbar,boss?boss.hp/boss.max:t/b.bossAt);
  b.gunButtons.forEach((el,i)=>el.classList.toggle('selected',i===b.weapon));
  b.auxButtons.forEach((el,i)=>{
    if(force||b.lastAux!==b.aux)el.setAttribute('aria-pressed',String(i===b.aux));
    if(i===b.aux)width(el.lastElementChild,1-b.auxWait/b.auxSpan);
  });
  b.lastAux=b.aux;
  width(d.dash.lastElementChild,1-p.cool/b.cfg.dash);d.dash.classList.toggle('can',p.cool===0);
  width(d.boost.lastElementChild,p.boost?p.boost/b.cfg.duration:p.energy/100);
  txt(d.boost.children[1],p.boost?'超频 '+p.boost.toFixed(1):'过载 '+floor(p.energy)+'%');d.boost.classList.toggle('can',p.energy>=100||!!p.boost);
  txt(d.chain,b.combo>2?b.combo+' CHAIN':'');
  const msg=b.rad?.text||'';
  if(msg!==b.noted){
    b.noted=msg;
    d.radio.innerHTML=msg?`<b style="color:${crew[b.rad.who].tone}">${crew[b.rad.who].name}</b>　${msg}`:'';
  }
  const call=b.done?b.done==='win'?'航路畅通':'信号丢失':t<2?`${sim?'模拟':'航段'} ${numberOf(chapter)}　${charts[chapter][0]}`:b.warn&&!boss?'警告　/　'+charts[chapter][2]:'';
  txt(d.callout,call);d.callout.classList.toggle('warning',b.warn&&!boss);
}
function finishFlight(){
  const b=sortie,ok=b.done==='win',first=chapter===s.passed;
  if(chapter===INTRO&&!sim){
    s.rescues[INTRO]=max(s.rescues[INTRO],b.saved);
    s.ready=false;begin({kind:'wreck',i:INTRO,page:0});return;
  }
  const score={i:chapter,ok,first,saved:b.saved,signals:b.signals,boatLost:b.carrier?.hp<=0,grade:b.grade,points:b.points,mail:b.mail,kills:b.kills,hits:b.hits,combo:b.maxCombo,graze:b.graze,
    money:ok?b.pay:0,xp:ok?b.xp:0,levels:0,stamp:false,sim:b.sim};
  if(b.side){score.side=b.side;score.bonus=bonusStatus(b).earned;}
  if(sim){
    book.high=max(book.high,b.points);write(BOOK,book);
  }else if(ok){
    s.stats.graze+=b.graze;s.stats.beacons+=b.signals;
    s.stats.chain=max(s.stats.chain,b.maxCombo);if(b.carrier)s.stats.escorts++;
    if(b.side){
      const a=s.arc[b.side];
      a.win=true;
      if(score.bonus&&!a.bonus){a.bonus=true;s.bond[b.side]++;score.extra=true;score.money+=350;}
    }else s.rescues[chapter]=max(s.rescues[chapter],b.saved);
    if(first&&chapter===0)s.mailTrial=b.mail;
    if(first&&chapter===7)s.airman=b.airman;
    if(first){s.echoes[chapter]=s.arc.map(a=>({step:a.step,win:a.win}));s.passed++;s.ready=false;}
    if(!b.side&&b.mail&&!s.stamps[chapter]){s.stamps[chapter]=true;score.stamp=true;}
    s.losses=0;s.money+=score.money;s.xp+=score.xp;
    while(s.xp>=needXP(s.lvl)){
      s.xp-=needXP(s.lvl);s.lvl++;const pts=min(s.lvl<=12?2:1,40-s.pt-s.skills.reduce((a,b)=>a+b,0));s.pt+=pts;score.pts=(score.pts||0)+pts;score.levels++;
    }
    let rank='SABC';
    if(!b.side&&(!s.stars[chapter]||rank.indexOf(b.grade)<rank.indexOf(s.stars[chapter])))s.stars[chapter]=b.grade;
    s.last=score;persist();
  }else{s.losses++;persist();}
  result(score);
}
function result(o){
  chapter=o.i;sim=o.sim;
  let win=o.ok;
  const plan=win&&o.first&&!o.sim&&!o.side&&auxTypes.find(z=>z.at===o.i+1);
  const details=[
    ['击落',o.kills],o.saved?['救援',o.saved]:o.signals?['信标',o.signals]:['最高连击',o.combo],['擦弹',o.graze],['受击',o.hits],['邮袋',o.mail+' / 2'],['得分',pad(o.points,7)]
  ];
  toScene('result',`<div class="dim"></div><section class="report panel">
    <div class="kicker">${sim?'模拟报告':'任务报告'}　/　${numberOf(chapter)}　 ${charts[chapter][0]}</div>
    <div class="letter" style="color:${rankColor[o.grade]}">${win?o.grade:'×'}</div>
    <h1>${win?o.side?'委托完成':'航段完成':o.boatLost?'运输艇受损':'战机迫降'}</h1>
    <div class="details">${details.map(([k,v])=>`<span>${k} <b>${v}</b></span>`).join('')}</div>
    ${win?sim?`<p>模拟最高分　<b>${pad(book.high,7)}</b></p>`:
      `<p>经验 <b>+${o.xp}</b>　 信用点 <b>+${o.money}</b> ${o.stamp?'　<span class="cyan">新邮戳</span>':''}</p>
      <p class="sub">${o.side?(o.extra?'★ 首次加分　信赖 +1　已含 350 CR 奖励':o.bonus?'★ 加分目标达成':'可重飞加分　·　'+bonusNames[o.side]):o.levels?'飞行员提升至 LV.'+s.lvl+(o.pts?'　·　获得 '+o.pts+' 个能力点':'　·　能力已满'):'飞行员 LV.'+s.lvl+'　·　经验 '+s.xp+' / '+needXP(s.lvl)}</p>`:
      `<p>飞行员已安全弹射。${o.boatLost?'靠近运输艇修复护甲，替它挡下敌弹。':!sim&&s.losses>=2?'下次出击获得额外护盾。':''}</p><p class="sub">可切换难度重试。${charts[chapter][4]}</p>`}
    ${plan?`<p class="blueprint">获得图纸　${plan.key}　${plan.name}　·　武器研发 → 副武器</p>`:''}
    <div class="flex">
      ${!sim&&!o.side&&win&&o.mail?btn('mail:'+chapter,'拆阅信件','mail'):''}
      ${sim?btn('training','模拟大厅','back'):!win?btn(o.side?'case:'+o.side:'hub',o.side?'返回手记':'返回整备','back'):''}
      ${!win?btn('difficulty',difficulties[prefs.difficulty]+'难度'):''}
      ${sim||!win?btn('launch','再次出击','ship','btn gold'):btn('collect',o.side?'返回手记':o.first?'继续剧情':'返回航线','play','btn gold')}
    </div></section>`,!win?2:sim||o.mail?1:0);
  if(win)sfx('cash');
}
function continueAfter(){
  const o=s.last;if(!o)return;
  s.last=null;
  if(o.side){persist();return caseView(o.side);}
  if(o.first)begin({kind:'post',i:o.i,page:0});
  else{persist();hub(o.i);}
}
function pause(){
  if(!sortie||sortie.done)return;
  sortie.paused=true;sortie.drag=null;keys.clear();
  overlay('pause',`<h2>${icon('pause')} 暂停飞行</h2><p class="sub">${charts[chapter][0]}　/　${difficulties[sortie.dif]}难度</p>
    <p class="aux-pause" style="--tint:${auxTypes[sortie.aux].color}"><b>副武器　${auxTypes[sortie.aux].key}　${auxTypes[sortie.aux].name}</b>${auxTypes[sortie.aux].info}</p>
    <div class="pausebuttons">${btn('close','继续飞行','play','btn gold')}${btn('settings','系统设置','gear')}${btn('restart','重新出击','ship')}${btn('leave',sim?'离开模拟':chapter===INTRO?'返回标题':'撤回母舰','back')}</div>`,true);
}
function menu(){
  if(scene==='fight'){pause();return;}
  if(scene==='title'){settings();return;}
  overlay('menu',`<h2>航行菜单</h2><p class="sub">${storageOK?'主线与整备进度将自动保存。':'浏览器已限制存储，本次游戏进度仅保留到关闭页面。'}</p>
   <div class="pausebuttons">${btn('close','返回游戏','play','btn gold')}${!sim?btn('slots','手动存档','save'):''}${btn('settings','系统设置','gear')}${btn('full','切换全屏','full')}${btn('title','返回标题','back')}</div>`,true);
}
function ending(kind,replay=false){
  endPicture=kind;endingReplay=replay;chapter=FINAL;
  toScene('ending',`<div class="letters panel">
    <div class="kicker">END　${pad(kind+1)}　/　落日航线</div><h1>${endNames[kind]}</h1>
    ${(replay&&book.pages[kind]||epilogue(kind,s)).map(v=>`<p>${v}</p>`).join('')}
    <div class="flex">${replay?'':btn('endhub','返回母舰','ship')}${btn(replay?'archive':'endtitle',replay?'返回档案':'返回标题','back','btn gold')}</div></div>`);
}
function archive(page=logPage){
  page=clamp(page,0,discovered()-1);sim=false;logPage=page;record=null;
  if(s.passed===STAGES&&shelf<0)shelf=0;
  const which=page*10;
  const tabs=chartsOpen(page,'log'),complete=s.passed===STAGES&&!s.last?.first&&s.dlg?.kind!=='post',show=complete||book.ends.length&&shelf>=0;
  toScene('archive',`${strip('航行档案','book','title',`${complete?'<span>结局　<b>'+book.ends.length+' / '+endNames.length+'</b></span>':''}<span>本区邮戳　<b>${stampsHere(page)}</b></span>`)}
   <div class="records panel"><div class="log-tabs">${tabs}${btn('movie','片头')}${btn('watch:opening:'+INTRO,'序章','','btn',s.intro)}${btn('tour','登舰','','btn',s.intro)}</div>
   ${charts.slice(which,which+10).map((row,j)=>{const i=which+j;
    return `<div class="replay"><b>${pad(i+1)}</b><span>${i<s.passed||i===s.passed&&s.ready?row[1]:'——'}</span>${s.stamps[i]?btn('mail:'+i,'','mail','mail-icon',false,'阅读邮袋里的信'):''}
    ${btn('watch:pre:'+i,'出发','','btn',i>=s.passed&&!(i===s.passed&&s.ready))}
    ${btn('watch:post:'+i,'归航','','btn',i>=s.passed||s.last?.first&&s.last.i===i)}</div>`}).join('')}
   </div>
   <div class="unlocks panel">${!show?album(page):`<div class="shelf">${[0,1].map(j=>btn("shelf:"+j,j?"08 — 13":"01 — 07","","btn "+(j===shelf?"on":""))).join("")}${complete?"":btn("shelf:-1","邮戳册","","btn")}</div>${endNames.map((v,i)=>floor(i/7)!==shelf?"":btn('viewEnd:'+i,`<span>${book.ends.includes(i)?v:'结局 '+pad(i+1)}<em>${complete?endHints[i]:book.ends.includes(i)?"已收藏":"尚无回信"}</em></span>`,book.ends.includes(i)?'star':'lock','endingRow',!book.ends.includes(i))).join('')}`}
    </div><div class="save-note">${icon('save')} ${savegame?'本机进度　·　已通关 '+s.passed+' 个航段':'在这里回看已解锁的章节'}</div>
    ${complete&&!s.last?btn('reviewEnd','重选结局','book','btn review-link'):''}
    ${btn('slots','手动存档','save','btn slot-link')}${btn('title','返回标题','back','btn gold dock-back')}`,0);
}
function readMail(i){
  if(!s.stamps[i])return;
  const [from,to,body]=mailbag[i];
  overlay('letter',`<div class="postcard">
    <div class="post-heading">${icon('mail')}　落日邮路　/　${pad(i+1)}　${charts[i][0]}</div>
    <canvas width="72" height="58" id="stamp"></canvas>
    <h2>${to}</h2><p>${body}</p><div class="signature">——　${from}</div>
  </div><div class="flex">${btn('close','收好来信','back','btn gold')}</div>`);
  const g=$('#stamp').getContext('2d');g.imageSmoothingEnabled=false;
  box(g,'#fffbeb',2,2,68,54);
  for(let x=0;x<72;x+=5){box(g,'#fffbeb',x,0,3,58);}
  for(let y=0;y<58;y+=5){box(g,'#fffbeb',0,y,72,3);}
  g.drawImage(scenery(skiesAt(i))[0],280,116,438,321,5,5,62,48);
  g.drawImage(smallCraft(-1),8,11);
  lettering(g,pad(i+1),50,41,'#fff7cc');
}
function setOption(key,delta=1){
  if(key==='difficulty')prefs.difficulty=(prefs.difficulty+delta+3)%3;
  else if(key==='text')prefs.text=(prefs.text+delta+4)%4;
  else if(key==='music'||key==='fx'){prefs[key]=clamp(prefs[key]+delta,0,10);if(prefs[key])prefs.mute=false;}
  else prefs[key]=!prefs[key];
  write(PREF,prefs);audioBus.sync();
}
function back(){
  if(modal){
    if(modal==='help')return settings();
    if(modal==='settings'&&sortie)return pause();
    if(modal==='ask'&&scene==='fight')return pause();
    return closeOverlay();
  }
  if(scene==='fight')return pause();
  if(scene==='story')return menu();
  if(scene==='board')return tour?archive():title();
  if(scene==='ending')return exitEnding(false);
  if(scene==='result'){if(!sim&&s.last)return continueAfter();return sim?training(chapter):chapter>INTRO?caseView(chapter-INTRO):hub();}
  if(scene==='brief'&&chapter===INTRO)return title();
  if(scene==='brief'&&sim)return training(chapter);
  if(scene==='case')return cafe();
  if((scene==='brief'||scene==='result')&&chapter>INTRO)return caseView(chapter-INTRO);
  if(scene==='title')return;
  if(['hub','sim','archive'].includes(scene))return title();
  hub();
}
function exitEnding(toMap){
  if(endingReplay)return archive();
  s.ending=null;persist();if(toMap)hub();else title();
}
function act(action){
  const [cmd,par,value]=action.split(':'),i=Number(par),v=Number(value),focus=navList().indexOf(navButton);
  if(!['next','gun','aux','prepGun','prepAux','dash','boost','sound','history'].includes(cmd))sfx(['cancel','close','return','title','back'].includes(cmd)?'back':'yes');
  switch(cmd){
    case 'tour':return board(true);
    case 'meet':return meet(i);
    case 'rescueLog':return begin({kind:'wreck',i:INTRO,page:0,toBoard:true,tour},true);
    case 'boardEnd':return [1,2,3].every(id=>s.night[id]!=null)?leaveBoard():ask('跳过登舰谈话，直接出发吗？之后仍可从航行档案的「登舰」中回看。','sail','跳过');
    case 'sail':return leaveBoard();
    case 'movie':return film(0,true);
    case 'sections':return viewSections();
    case 'jumpRead':
      if(modal==='sections'&&record?.replay&&transcript[i]?.heading){
        record.page=i;autoRead=false;showLine();
      }
      return;
    case 'cut':return finishFilm();
    case 'holdReel':return holdReel();
    case 'reelBack':return seekReel(reel.index-1);
    case 'reelNext':return seekReel(reel.index+1);
    case 'seek':return seekReel(i);
    case 'new':return savegame?ask('开始新的旅程会覆盖本次航程的主线和整备进度。已收集的结局和模拟最高分会保留。','start','重新开始'):act('start');
    case 'start':
      if(legacy)return overlay('legacy','<h2>旧版航行记录</h2><p>可继承初版自动档的等级、能力、信用点、改装与武器。新故事从序章开始，初版档案独立保留。</p><div class="flex">'+btn('startClean','从零开始','star')+btn('inherit','继承养成','play','btn gold')+'</div>');
      return newGame();
    case 'startClean':return newGame();
    case 'inherit':return newGame(true);
    case 'chart':if(i<discovered())hub(min(i*10+9,s.passed));return;
    case 'logPage':return archive(i);
    case 'gunPage':
      if(i>=0&&i<3){gunPage=i;garage('lab');mark(screenEl.querySelector('.labtab.chosen'));}return;
    case 'develop':
      if(scene==='lab'&&gunPage===2&&researchAux(s,i)){
        const lv=s.mounts[i];
        if(lv===1)s.aux=i;
        persist();sfx('cash');mountShop(focus);
        toast(auxTypes[i].name+(lv===1?'　已解锁并装备':'　LV.'+lv));
      }return;
    case 'mount':
      if(scene==='lab'&&gunPage===2&&s.mounts[i]){
        s.aux=i;persist();mountShop(focus);toast('已装备'+auxTypes[i].name);
      }return;
    case 'shelf':shelf=i;return archive();
    case 'tables':return cafe();
    case 'case':return caseView(i);
    case 'swap':if(standing(i).canSwap){s.swap=s.passed;s.cover=i;persist();return visit(i,s.arc[i].step);}return;
    case 'thread':return visit(i,v);
    case 'side':if(s.arc[i].step>=3)return brief(INTRO+i);return;
    case 'notes':{
      const j=puzzles.findIndex((_,n)=>insight(n).ready);
      return notebook(j>=0?j:insight(notepage).n?notepage:0);
    }
    case 'note':return notebook(i);
    case 'deduce':return deduce(i);
    case 'plan':return planFlight();
    case 'device':if(sim)practiceDevice=i;else{s.device=i;persist();}closeOverlay();brief(chapter,sim);planFlight();return;
    case 'crewPage':return cafe(i);
    case 'past':return pastTalks(i);
    case 'listen':return begin({who:i,i:v,kind:'talk',page:0},true);
    case 'endPage':finalPage=i;return showLine();
    case 'hide':return toggleUI();
    case 'confirmEnd':return choose(i);
    case 'continue':return resume();
    case 'slots':return showSlots();
    case 'backup':return slots[i]?ask('要覆盖位置 '+pad(i+1)+' 的手动进度吗？','saveSlot:'+i,'覆盖'):storeSlot(i);
    case 'saveSlot':return storeSlot(i);
    case 'restore':return ask('确认读取位置 '+pad(i+1)+' 吗？当前自动进度将由这份存档替换。','loadSlot:'+i,'读取');
    case 'loadSlot':
      s=upgradeSave(JSON.parse(JSON.stringify(slots[i].state)));record=null;persist();return resume();
    case 'settings':return settings();
    case 'help':return help();
    case 'opt':case 'vol':setOption(par,v||1);settings();initFocus(focus);return;
    case 'difficulty':setOption('difficulty');document.querySelector('[data-cmd="difficulty"]').textContent=difficulties[prefs.difficulty]+'难度';return;
    case 'full':return fullscreen();
    case 'sound':return toggleSound();
    case 'menu':return menu();
    case 'close':return closeOverlay();
    case 'return':case 'cancel':return back();
    case 'title':return title();
    case 'archive':return archive();
    case 'mail':return readMail(i);
    case 'history':return historyView();
    case 'watch':return begin({kind:par,i:v,page:0},true);
    case 'viewEnd':return begin({kind:'reply',i:FINAL,page:0,end:i,lead:book.tails[i]},true);
    case 'endtitle':return exitEnding(false);
    case 'endhub':return exitEnding(true);
    case 'reviewEnd':
      if(s.passed===STAGES&&!s.last){s.ending=null;const d={i:FINAL,kind:'post',page:0};d.page=chapterRows(d,s).length-1;return begin(d);}return;
    case 'skip':return skip();
    case 'next':return nextLine();
    case 'choice':return currentLine.final?ask('寄出这封回信，进入「'+endNames[i]+'」？完成后可以在航行档案中重选。','confirmEnd:'+i,'寄出'):choose(i);
    case 'autoRead':autoRead=!autoRead;readyAt=0;
      document.querySelector('[data-cmd="autoRead"]').outerHTML=btn('autoRead',autoRead?'自动中':'自动','play','minor '+(autoRead?'accent':''));return;
    case 'hub':return s.intro?title():hub();
    case 'node':if(i<=s.passed)hub(i);return;
    case 'goRoute':return selected<s.passed||s.ready?brief(selected):begin({i:selected,kind:'pre',page:0});
    case 'pilot':case 'hangar':case 'lab':return garage(cmd);
    case 'spend':
      if(v>0&&s.pt&&s.skills[i]<10||v<0&&s.skills[i]>0){
        s.pt-=v;s.skills[i]+=v;persist();sfx('cash');garage(scene);
        mark(screenEl.querySelector('button:not(:disabled)[data-cmd="'+action+'"]')||screenEl.querySelector('button:not(:disabled)[data-cmd="spend:'+i+':'+(-v)+'"]'));
      }return;
    case 'buy':{
      const vals=scene==='lab'?s.guns:s.parts;
      const n=price(i,vals[i]);
      if(s.money>=n&&vals[i]<7){
        s.money-=n;vals[i]++;sfx('cash');persist();garage(scene,focus);
        toast((scene==='lab'?guns:parts)[i][0]+'　LV.'+vals[i]);
      }return;
    }
    case 'equip':if(s.guns[i]){s.equipped=i;persist();garage('lab',focus);toast('已装备'+guns[i][0]);}return;
    case 'cafe':{
      const active=complement(s.passed);
      const j=active.findIndex(id=>hasDate(id)||unlockedTalks(id,s.passed)>s.talks[id]);return cafe(j<0?0:floor(j/3));
    }
    case 'talk':if(aboard(i,s.passed)&&s.talks[i]<unlockedTalks(i,s.passed))begin({i:s.talks[i],kind:'talk',page:0,who:i,fromCase:scene==='case'});return;
    case 'training':return training(sim?clamp(chapter,0,FINAL):0);
    case 'sim':return training(i);
    case 'simLaunch':return brief(selected,true);
    case 'launch':return launch();
    case 'gun':return sortie?.switchGun(i);
    case 'prepGun':return prepareWeapon(false,i);
    case 'prepAux':return prepareWeapon(true,i);
    case 'aux':if(sortie)armAux(sortie,i);return;
    case 'dash':return sortie?.dash();
    case 'boost':return sortie?.boost();
    case 'pause':return pause();
    case 'leave':return ask('撤回将放弃本次战斗的未结算奖励。','abandon','撤回');
    case 'abandon':return sim?training(chapter):chapter===INTRO?title():chapter>INTRO?caseView(chapter-INTRO):hub();
    case 'restart':return ask('重新开始本段战斗？本次战斗的分数将重置。','launch','重新出击');
    case 'collect':return continueAfter();
  }
}
function keyboard(e){
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.code;
  if(k==='Tab')return;
  const gunKey=/^(Digit|Numpad)[1-8]$/.test(k);
  if(/^(Arrow|Key|Digit|Enter|Escape|Space|Shift)/.test(k)||gunKey&&['fight','brief'].includes(scene))e.preventDefault();
  if(e.repeat)return;
  audioBus.unlock();
  if(scene==='story'&&!modal&&(hiddenUI||k==='KeyV'))return toggleUI();
  if(k==='KeyM')return toggleSound();
  if(scene==='film'){
    if(k==='KeyS'||k==='Escape')return finishFilm();
    if(k==='ArrowRight')return seekReel(reel.index+1);
    if(k==='ArrowLeft')return seekReel(reel.index-1);
    if(['Space','Enter','KeyP'].includes(k))return holdReel();
    return;
  }
  if(k==='Escape'||(k==='KeyP'&&scene==='fight')){back();return;}
  if(scene==='lab'&&gunPage===2&&!modal&&auxKeys.includes(k)){
    const i=auxKeys.indexOf(k);
    if(s.mounts[i])act('mount:'+i);else toast(auxTypes[i].name+'　·　'+auxHint(i,s.passed));
    return;
  }
  if(scene==='brief'&&!modal){
    if(k==='KeyQ'||gunKey)return prepareWeapon(false,k==='KeyQ'?-1:Number(k.slice(-1))-1);
    if(auxKeys.includes(k))return prepareWeapon(true,auxKeys.indexOf(k));
  }
  if(scene==='fight'&&!modal){
    keys.add(k);if(sortie.done)return;
    if(['KeyW','KeyS','KeyA','KeyD','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(k))sortie.drag=null;
    if(k==='Space'||k==='KeyK')sortie.dash();
    if(k==='KeyF')sortie.boost();
    if(k==='KeyQ')sortie.switchGun();
    if(auxKeys.includes(k))armAux(sortie,auxKeys.indexOf(k));
    if(gunKey)sortie.switchGun(Number(k.slice(-1))-1);
    return;
  }
  if(modal==='history'&&['ArrowUp','ArrowDown'].includes(k)){
    $('.loglist').scrollBy(0,k==='ArrowUp'?-105:105);return;
  }
  if(scene==='story'&&!modal){
    if(k==='KeyH')return historyView();
    if(k==='KeyA')return act('autoRead');
    if(k==='KeyS')return act('skip');
    if(!currentLine.options||record.replay&&record.kind!=='meet'){
      if(k==='Enter'||k==='Space'||k==='ArrowRight')nextLine();
      return;
    }
  }
  const items=navList(),current=items.indexOf(navButton);
  if(!items.length)return;
  if(k==='Space'||k==='Enter'){(items[current]||items[0]).click();return;}
  const dir=['ArrowRight','ArrowDown','KeyS','KeyD'].includes(k)?1:['ArrowUp','ArrowLeft','KeyA','KeyW'].includes(k)?-1:0;
  if(dir){
    if(modal==='settings'&&['ArrowLeft','ArrowRight'].includes(k)&&navButton?.dataset.cmd?.startsWith('opt:')){
      act(navButton.dataset.cmd+':'+dir);return;
    }
    mark(items[(current+dir+items.length)%items.length],true);
  }
}
addEventListener('keydown',keyboard);
addEventListener('keyup',e=>keys.delete(e.code));
game.addEventListener('pointerover',e=>{
  let node=e.target.closest('button:not(.minor):not(:disabled)');
  if(node&&e.pointerType==='mouse'&&e.relatedTarget&&!node.contains(e.relatedTarget))mark(node,true);
});
game.addEventListener('click',e=>{
  if(scene==='story'&&hiddenUI)return toggleUI();
  const node=e.target.closest('button');
  if(modal&&!layer.contains(e.target))return;
  if(node&&!node.disabled)act(node.dataset.cmd);
  else if(!modal&&scene==='story'&&!currentLine.options)nextLine();
});
game.addEventListener('contextmenu',e=>e.preventDefault());
game.addEventListener('pointerdown',e=>{
  audioBus.unlock();
  if(modal||!sortie||sortie.done||e.target.closest('button')||e.target.closest('.hud,.tophud'))return;
  if(e.button===2){sortie.dash();return;}
  if(sortie.drag)return;
  const [x,y]=pointerPos(e);
  let touch=e.pointerType==='touch';
  sortie.drag={id:e.pointerId,x:touch?sortie.p.x:x,y:touch?sortie.p.y:y,px:x,py:y,touch};
  game.setPointerCapture(e.pointerId);
});
game.addEventListener('pointermove',e=>{
  const drag=sortie?.drag;
  if(!drag||drag.id!==e.pointerId||modal)return;
  const [x,y]=pointerPos(e);
  if(drag.touch){
    drag.x=clamp(drag.x+(x-drag.px)*1.4,23,611);drag.y=clamp(drag.y+(y-drag.py)*1.4,43,307);
    drag.px=x;drag.py=y;
  }else{drag.x=x;drag.y=y;}
});
for(let ev of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(ev,e=>{
  if(sortie?.drag?.id===e.pointerId)sortie.drag=null;
});
addEventListener('blur',()=>{keys.clear();if(sortie&&!modal)pause();});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&sortie&&!modal)pause();
  if(document.hidden&&reel&&!reel.paused)holdReel();audioBus.sleep(document.hidden);
});
function draw(dt){
  if(!modal)time+=dt;
  switch(scene){
    case 'film':project(ctx,dt);break;
    case 'board':paintBoard(ctx,time);break;
    case 'title':titleArt(ctx,time);break;
    case 'story':storyArt(ctx,time);updateLine();break;
    case 'hub':worldMap(ctx,time);break;
    case 'case':paintCase(ctx,time);break;
    case 'notebook':drawRoom(ctx,time,skiesAt(min(s.passed,FINAL)),true);break;
    case 'cafe':paintCafe(ctx,time);break;
    case 'lab':case 'pilot':case 'hangar':paintShop(ctx,time);break;
    case 'brief':case 'sim':paintBrief(ctx,time);break;
    case 'fight':
      sortie.advance(dt);sortie.paint(ctx);updateHud();
      if(sortie.done&&sortie.delay<=0)finishFlight();
      break;
    case 'ending':farewell(ctx,endPicture,time);break;
    case 'result':
      routeWeather(ctx,chapter,time,time*2);flypast(ctx,time,-50+sin(time*.35)*27,sin(time*.88)*5);break;
    case 'archive':weather(ctx,5,time,false,time*3);break;
  }
}
let prevTime=0;
function loop(ms){
  const dt=prevTime?min(.09,(ms-prevTime)/1000):0;prevTime=ms;
  draw(dt);requestAnimationFrame(loop);
}
title();
if(!storageOK)toast('浏览器未允许存档，进度仅在本次运行保留');
requestAnimationFrame(loop);
