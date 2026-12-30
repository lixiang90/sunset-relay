'use strict';
let practiceDevice=0;
function chosenDevice(){return sim?practiceDevice:s.device;}
let caseId=1,shelf=-1,notepage=0;
const shifts=['晨班','午班','夜班'];
function supportLabel(s,id){
  const a=s.arc[id];
    return (backing[id][a.picks[1]]||'同伴协力')+(a.picks[0]!==wishes[id]?'、盾 +25':'');
}
function proof(id){
  const stamps=s.stamps.filter(Boolean).length;
  const best=s.stats;
  const entries=[[],[best.beacons,3,'连通信标'],[s.guns.reduce((a,v)=>a+v,0),6,'武器等级合计'],
    [best.escorts,2,'护航成功'],[savedPeople(s),4,'累计救援'],[best.chain,5,'单场最高连击'],
    [stamps,8,'主线邮戳'],[best.graze,12,'累计擦弹']];
  const [n,goal,name]=entries[id];
  return {met:n>=goal,note:`${name} ${n} / ${goal}`,tip:['','重飞第 03 章，穿过青环','去武器研发升级或解锁武器','重飞第 02、07 章也计入护航','重飞第 04 章，救生舱取单关最高','用蜂群弹在第 01 章保持连击','重飞未收信的航段，拾取黄色邮袋','贴近敌弹后避开，胜利时累计'][id]};
}
function standing(id){
  const a=s.arc[id],j=a.step,z=strands[id],p=s.passed,free=p>=FINAL,test=proof(id);
  const trust=[1,4,7,10][j];
  const goals=[j<4&&p<z.at[j]?chapterHint(z.at[j]):'',j<4&&s.talks[id]<j+1?'日常 '+s.talks[id]+'/'+(j+1):'',
    j<4&&s.bond[id]<trust?'信赖 '+s.bond[id]+'/'+trust:'',
    j===2&&!test.met?test.note:'',j===3&&!a.win?'完成随行委托':''].filter(Boolean);
  const available=aboard(id,p)&&!goals.length&&j<4;
  const wait=!free&&a.last===p,off=!free&&p%3===z.watch&&!(s.swap===p&&s.cover===id);
  const canSwap=available&&!wait&&off&&s.swap!==p;
  const open=available&&!wait&&!off;
  const reason=goals.length?goals.join('　·　'):wait?'刚见过面，首通下一章再来':off?(canSwap?'正在值班，可请人代班':'本轮已换班，首通下一章再来'):'可以赴约';
  return {canSwap,open,reason,wait,off,free,test};
}
function hasDate(id){
  const a=s.arc[id],v=standing(id);
  return v.open||v.canSwap||a.step===3&&!a.win;
}
function caseView(id){
  if(!aboard(id,s.passed))return cafe();
  record=null;caseId=id;
  const a=s.arc[id],z=strands[id],c=crew[id],v=standing(id),j=a.step,ready=j>=3;
  const note=j===3&&a.win&&s.bond[id]<10?'多聊日常，或通过委托首次加分增加信赖。':j===2&&!v.test.met?v.test.tip:j===4?
    (personalOK(s,id)?'个人结局已开放　·　寄出回信时选择':invitation(s,id)?'多聊日常，信赖满 11 开放结局':'重飞并达成加分目标即可实现心愿'):
    '每次主线首通轮班，重飞不换班。启程前可补读日常。';
  const wish=invitation(s,id)?'心愿达成':'心愿待定';
  const rows=z.titles.map((title,i)=>{
    const past=i<j,now=i===j;
    let earned=i%2?'信赖 +1':z.decisions[i/2][1+(a.picks[i/2]||0)][0];
    return btn(`thread:${id}:${i}`,`<b>${pad(i+1)}</b><span>${past||now&&s.passed>=z.at[i]?title:'未拆封'}<em>${past?earned:now?v.reason:chapterHint(z.at[i])+'，读完前一节'}</em></span><small>${past?'回看':now&&v.open?'赴约':now&&v.canSwap?'换班':'待解锁'}</small>`,past?'book':now&&v.open?'play':now&&v.canSwap?'person':'lock','strand'+(now?' current':''),!(past||now&&(v.open||v.canSwap)));
  }).join('');
  const line=ready?'支援　'+supportLabel(s,id)+'　/　加分　'+bonusNames[id]:'读完第三节，解锁委托并选择支援方式';
  toScene('case',`${strip('同伴手记','book','tables',`<span>${v.free?'自由排班':shifts[s.passed%3]+'　/　'+(v.off?'值班中':'休班')}</span><span class="accent">第 ${pad(s.passed)} 航段后</span>`)}
    <div class="who panel" style="--tone:${c.tone}"><div class="kicker">${z.room}　/　${shifts[z.watch]}值守</div>
      <h2>${c.name}<small>${icon('heart')} ${s.bond[id]}</small></h2>
      <p>${j} / 4 节　·　${wish}</p>
      ${btn('talk:'+id,s.talks[id]<unlockedTalks(id,s.passed)?'补读日常谈话':'日常已读 '+s.talks[id]+' 段','cup','btn',s.talks[id]>=unlockedTalks(id,s.passed))}</div>
    <section class="trace panel">
      <h2>${z.title}</h2><p class="sub">${note}</p>${rows}
      <div class="contract"><span><b>${ready?charts[INTRO+id][0]:'随行委托'}　${a.bonus?'★ 加分达成':a.win?'已完成':''}</b><em>${line}</em></span>
        ${btn('side:'+id,a.win?'重飞':'出击','ship','btn gold',!ready)}</div>
      <p class="invite">${personalOK(s,id)?'★　个人结局可选':'个人结局需要四节、信赖 11 和心愿。委托加分也能实现心愿。'}</p>
    </section>`);
  const active=v.open||v.canSwap?`thread:${id}:${j}`:ready&&!a.win?`side:${id}`:`talk:${id}`;
  mark(screenEl.querySelector(`[data-cmd="${active}"]:not(:disabled)`)||screenEl.querySelector('[data-cmd="tables"]'));
}
function visit(id,i){
  if(i<s.arc[id].step)return begin({kind:'thread',who:id,i,page:0},true);
  const v=standing(id);
  if(i!==s.arc[id].step)return;
  if(v.canSwap)return ask('本轮只能换班一次。请人替'+crew[id].name+'值班，立刻赴约吗？','swap:'+id,'换班');
  if(v.open)begin({kind:'thread',who:id,i,page:0});
}
function paintCase(g,t){
  drawRoom(g,t,skiesAt(min(s.passed,FINAL)),true);
  glow(g,crew[caseId].tone,129,134,148,.4);
  actor(g,caseId,130,t,1,true,s.arc[caseId].step===4?'笑':'',1.38,318);
}
function insight(i){
  const n=puzzles[i][5].filter(r=>s.passed>r[0]).length;
  return {n,ready:n===3&&!s.clues[i]};
}
function notebook(i=notepage,mistake=-1){
  notepage=i;
  const pages=puzzles.map(([name],j)=>{
    let {n}=insight(j);
    return btn('note:'+j,`<span>${n?name:'未发现'}</span><small>${s.clues[j]?'已解':n+'/3'}</small>`,s.clues[j]?'star':n===3?'mail':n?'book':'lock','riddle'+(j===i?' on':''),!n);
  }).join('');
  const [name,q,answers,key,ending,clues]=puzzles[i],info=insight(i);
  const notes=clues.map(([stage,note])=>`<p class="fragment ${stage<s.passed?'':'sealed'}"><b>${stage<s.passed?pad(stage+1):'？'}</b>${stage<s.passed?note:'尚未找到能印证它的记录'}</p>`).join('');
  const solved=s.clues[i];
  const controls=solved?`<div class="solved"><b>解明　/　${answers[key]}</b><p>${ending}</p></div>`:
    info.ready?`<h3>${q}</h3>${answers.map((a,j)=>btn('deduce:'+j,a,'',j===mistake?'wrong':'btn')).join('')}`:'<h3>等待更多证据</h3><p class="sub">归航时自动记下线索。可以在航行档案中回看原文。</p>';
  toScene('notebook',`${strip('线索簿','book','hub',`<span>谜题解明　<b class="accent">${s.clues.filter(Boolean).length}</b></span>`)}
    <section class="cluelist panel">${pages}</section><section class="paper panel">${info.n&&(i!==6||info.ready||solved)?`<img class="relic" alt="" src="${keepsake(i).toDataURL()}">`:""}
     <div class="kicker">霞湾邮政　 /　疑件 ${pad(i+1)}</div><h2>${info.n?name:'尚未发现线索'}</h2>
     ${notes}<div class="guess">${controls}</div>
    </section><p class="save-note">${s.passed>=FINAL?'解开七谜，让七位同伴都能寄出自己的回信，开启最后的结局。':'在航行档案中回看归航记录，可以找回证词的原话。'}</p>${btn('hub','返回航线','back','btn dock-back')}`);
  mark(screenEl.querySelector('[data-cmd="note:'+i+'"]:enabled')||screenEl.querySelector('[data-cmd="hub"]'));
}
function deduce(i){
  if(!insight(notepage).ready)return;
  if(puzzles[notepage][3]!==i){notebook(notepage,i);toast('和证词对不上，再读读上面的记录。');return;}
  s.clues[notepage]=true;sfx('cash');persist();notebook();
}
// Each glyph shows the projectile pattern. The two banks follow the HUD order.
const shotPatterns=[
  'M1 4h6v2H1zM9 3h12v1h2v2h-2v1H9zM1 10h6v2H1zM9 9h12v1h2v2h-2v1H9z',
  'M2 7h5v2H2zM8 4h5v2H8zM8 10h5v2H8zM15 1h5v2h-5zM18 7h5v2h-5zM15 13h5v2h-5z',
  'M0 7h14V4h3V2h2v3h2v2h3v2h-3v2h-2v3h-2v-2h-3V9H0zM3 4h8v1H3zM3 11h8v1H3z',
  'M0 8h5V6h5V3h5V1h6v3h-5v1h-5v3H6v2H0zM8 9h8V7h8v3h-6v1H8zM3 12h7v1h6v-1h6v3H9v-1H3z',
  'M5 1h7v2h4v2h3v2h2v3h-2v2h-3v2h-4v1H5v-2h4v-2h3V9h2V7h-2V5H9V3H5zM1 7h9v2H1z',
  'M0 5h5V3h4v2h3V3h8v2h2v6h-2v2h-8v-2H7v2H3v-2H0V9h6V7H0zM14 6v4h5V6z',
  'M1 9h4V7h4V5h3V3h4v3h-2v1h6V5h4v3h-3v2h-6v2h-5v2H6v-3h3V9H7v2H1z',
  'M0 7h4V4h3V1h5v3h3v3h4V4h4v3h-2v3h-5v3h-4v2H7v-2H4v-3H0zM6 8l4 4 4-4-4-4z',
  'M0 5h7V3h4V1h2v2h6v1h2v2h-2v1H7V6H0zM2 11h7V9h12v1h2v2h-2v1h-6v2h-2v-2H9v-1H2z',
  'M0 7h7V4h3v2h4V3h2v2h3v1h2v1h3v2h-3v1h-2v1h-3v2h-2v-3h-4v2H7V9H0z',
  'M11 0h2v4h2V2h3v3h-2v2h5v2h-5v2h2v3h-3v-2h-2v4h-2v-4H9v2H6v-3h2V9H3V7h5V5H6V2h3v2h2z',
  'M9 0h7v2h3v3h2v6h-2v3h-3v2H9v-2H6v-3H4V5h2V2h3zM9 3v2H7v6h2v2h7v-2h2V5h-2V3zM11 6h3v4h-3z'
];
function loadoutBank(pilot,aux){
  const levels=aux?pilot.mounts:chapter===INTRO?issuedGuns:pilot.guns;
  const chosen=aux?pilot.aux:pilot.equipped,selected=levels[chosen]?chosen:0;
  const label=aux?'副武器':'主武器';
  const choices=levels.map((level,i)=>{
    const [title,description,tint,cost]=aux?[auxTypes[i].name,auxTypes[i].info,auxTypes[i].color]:guns[i];
    const key=aux?auxTypes[i].key:i+1;
    const note=level?'LV.'+level:aux?auxHint(i,pilot.passed):'研发 '+cost+' CR';
    const glyph=level?`<svg class="pattern" aria-hidden="true" viewBox="0 0 24 16"><path fill-rule="evenodd" d="${shotPatterns[aux?guns.length+i:i]}"/></svg>`:icon('lock');
    return `<button class="weapon-pick ${aux?'auxpick':'gunpick'}" data-cmd="${aux?'prepAux':'prepGun'}:${i}"
      style="--tint:${tint}" aria-pressed="${i===selected}" ${level?'':'disabled'}
      title="${title}　·　${level?description:note}" aria-label="${key} ${title}　${note}　${description}">
      <kbd>${key}</kbd><span>${title}<small>${note}</small></span>${glyph}</button>`;
  }).join('');
  return `<section class="weapon-bank ${aux?'secondary':'primary'}" aria-label="${label}">
    <h3>${label}<span id="${aux?'aux':'gun'}-tip" aria-live="polite">${aux?auxTypes[selected].hint:guns[selected][1]}</span>
      <small>${aux?'随主炮开火':'<kbd>Q</kbd> 轮换'}</small></h3>
    <div class="weapon-grid">${choices}</div></section>`;
}
function planFlight(){
  const encounters=[...new Set([...waves[chapter].join('')].map(n=>parseInt(n,36)).filter(n=>n>=15))];
  const lead=encounters.length?'本段特殊敌机':'本段基础敌机';
  const general=[['截击机','上下摆动，冲进我方航道。贴近后用扇形弹清理密集编队。'],['突进机','高速扑向机体。提前变向，用冲刺避开碰撞。']];
  let risks=encounters.length?encounters.map(k=>[k,...raiders[k-15]]):general.map((v,i)=>[i*3,...v]);
  const message=sim?'本次训练使用模拟靶机，副武器沿用存档中的研发进度。':traffic[chapter][1];
  let html=`<h2>战术准备 ${square('close','cross','关闭')}</h2><p class="contact">${message}</p><p class="sub">${lead}　/　共 ${waves[chapter].length} 波　·　${orders[orderAt(chapter)][1]}</p>`;
  html+=`<div class="risk-grid">${risks.map(([k,name,hint])=>`<div><img alt="" src="${smallCraft(k).toDataURL()}"><span><b>${name}</b> ${hint}</span></div>`).join('')}</div>`;
  html+=`<div class="kicker">附加装置　/　选装一件，免费更换</div><div class="device-grid">${devices.map(([n,h],j)=>btn('device:'+j,`<span>${n}<em>${h}</em></span>`,chosenDevice()===j?'star':'','btn '+(chosenDevice()===j?'on':''))).join('')}</div>`;
  overlay('plan',html+`<div class="flex">${btn('close','整备完毕','back','btn gold')}</div>`);
}

// The next chart is only real to the crew after its discovery on the return leg.
// Boarding the title screen or a manual slot mid-debrief must respect that window.
function discovered(data=s){
  let pages=data.passed;
  if(data.last?.first||data.dlg?.kind==='post')pages--;
  return min(acts.length,1+floor(max(0,pages)/PAGE));
}
function chapterHint(stage){
  return stage<=discovered()*PAGE?'首通第 '+pad(stage)+' 章':'等新的消息';
}
function stampsHere(page){
  return s.stamps.slice(page*PAGE,(page+1)*PAGE).filter(Boolean).length+' / '+PAGE;
}
function album(page){
  const base=page*PAGE;
  let tiles=Array.from({length:PAGE},(_,n)=>{
    const i=base+n;
    return btn('mail:'+i,`<span>${icon(s.stamps[i]?'mail':'pin')}${pad(i+1)}</span>`,'','imprint',!s.stamps[i]);
  }).join('');
  return `<div class="kicker">霞湾邮政　/　${acts[page]}</div><h2>邮戳册</h2>
    <div class="imprints">${tiles}</div><p class="sub">带回一个金色邮袋，就能在这里拆阅当地的来信。重飞也能补收。</p>
    <div class="stamp-foot"><span>已读日常　${s.talks.reduce((a,b)=>a+b,0)}</span><span>救援　${savedPeople(s)} 人</span></div>
    ${book.ends.length?btn('shelf:0','查看已收藏的回信','book','btn'):''}`;
}
function chartsOpen(page,mode){
  const count=discovered();
  if(count===1)return `<span class="route-name">${mode==='map'?'霞湾港　→　钟塔海峡':acts[0]}</span>`;
  return acts.slice(0,count).map((name,i)=>btn((mode==='map'?'chart:'+i:mode==='sim'?'sim:'+i*PAGE:'logPage:'+i),mode==='map'?name:actLabel(i*10),'','btn '+(i===page?'on':''))).join('');
}
