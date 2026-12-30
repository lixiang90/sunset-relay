// Deterministic gameplay check using the actual simulation and simple steering AI.
const fs=require('node:fs'),vm=require('node:vm');
const get=n=>fs.readFileSync(__dirname+'/../js/'+n+'.js','utf8');
const game=get('game');
const engine=get('pixel').split('const sky=')[0]+'\n'+['routes','firstday','story','threads','armada','raiders','auxiliary','whitewing','battle'].map(get).join('\n')+'\n'+game.slice(game.indexOf('function fresh'),game.indexOf('const legacy'))+'\n'+game.slice(game.indexOf('function pilotForSim'),game.indexOf('function launch'));
vm.runInNewContext(engine+`
const prefs={difficulty:1,auto:true};function sfx(){}function toast(){}
function verifyMount(){
  const require=(ok,msg)=>{if(!ok)throw Error(msg)};
  function fixture(slot){
    const pilot=fresh();pilot.passed=8;pilot.mounts.fill(1);pilot.aux=slot;
    const b=new Sortie(0,pilot,true);
    b.spawn(16,0,1,172,180);b.spawn(16,0,1,172,228);
    for(const e of b.enemies)e.armor=true;
    return b;
  }
  for(let i=0;i<4;i++){
    const b=fixture(i),p=b.p;
    for(let j=0;j<5;j++)b.bullet(p.x+39+4*j,p.y+3,Math.PI);
    launchAux(b);
    const rounds=b.shots.slice(),reload=b.auxWait;
    for(let v=0;v<4;v++)armAux(b,v);
    require(b.auxWait===reload&&b.weapon===0,'Switch reset reload or main gun');
    require(rounds.length===[2,1,1,4][i]&&rounds.every(q=>q.aux===i),'Wrong auxiliary salvo');
    if(i===0)require(rounds[0].target!==rounds[1].target,'Both darts locked the same target');
    if(i===3)require(b.bullets.length===2,'Interception limit');
    for(let tick=0;tick<144;tick++)
      for(const q of rounds)if(!q.dead){q.age+=1/120;stepAux(b,q,1/120);}
    require(b.enemies.some(e=>e.hp<e.max),'No damage from auxiliary '+i);
    if(i===1)require(b.enemies.every(e=>e.breached===2),'Lance failed to penetrate both shields');
    if(i===2)require(b.bullets.some(v=>v.frost>0)&&b.enemies.every(e=>e.hp<e.max),'Frost field missed');
    const cover=fixture(i);
    for(const e of cover.enemies)e.intermission=1;
    launchAux(cover);
    require(!cover.shots.length,'Invulnerable target lock');
    prefs.auto=false;
    const manual=fixture(i);
    manual.t=1;keys.add(auxKeys[i]);manual.move(1/120);
    require(!manual.shots.length,'Selection triggered manual fire');
    keys.add('KeyJ');manual.move(1/120);keys.clear();prefs.auto=true;
    require(manual.shots.some(q=>q.aux===i)&&manual.shots.some(q=>q.k===0),'J must fire both weapons');
  }
  for(let i=1;i<4;i++){
    const p=fresh(),z=auxTypes[i];p.money=99999;p.passed=z.at-1;p.aux=i;
    require(!researchAux(p,i),'Early blueprint');
    const first=new Sortie(0,p,false);
    armAux(first,i);require(first.aux===0,'Locked mount activated');
    p.passed=z.at;p.money=z.cost-1;
    require(!researchAux(p,i)&&!p.mounts[i],'Insufficient funds');
    p.money++;require(researchAux(p,i)&&p.mounts[i]===1&&p.money===0,'Unlock price');
    p.money=99999;while(researchAux(p,i)){}
    require(p.mounts[i]===7,'Mount cap');
  }
  for(const rescue of [true,false]){
    const pilot=pilotForSim(7);pilot.passed=7;
    const b=new Sortie(7,pilot,false);b.group();b.group();b.group();b.group();
    const pod=b.lark.pod;pod.x=440;
    if(rescue)b.kill(pod);else{pod.age=6.2;b.foeAI(pod,.01);}
    const chute=b.items.find(v=>v.k==='chute');
    require(chute&&b.airman==='relay'&&!b.enemies.includes(chute),'No neutral chute');
    if(rescue){b.p.x=chute.x;b.p.y=chute.y;}
    else {b.p.x=55;b.p.y=305;}
    b.nextWave=500;b.enemies=[];b.p.ifr=40;
    for(let j=0;j<1600;j++)b.simulate(1/120);
    require(b.airman===(rescue?'rescue':'relay'),'Wrong evac survivor');
    pilot.airman=b.airman;pilot.passed=28;
    const last=new Sortie(28,pilot,false);last.p.hp=10;last.p.shield=0;
    escortAnswer(last,3);
    require(rescue?last.p.shield===32:last.p.hp===38,'Missing return escort');
  }
  console.log('Four auxiliary effects, research gates, reload, manual fire and both rescue branches OK');
}
verifyMount();
function play(i,pilot,policy,diff){
  prefs.difficulty=diff;
  const b=new Sortie(i,pilot,true);
  const p=b.p;
  while(!b.done&&b.t<210){
    if(policy){
      let aim=b.items.find(a=>a.k==='mail'&&a.x<310&&a.x>70) || b.enemies.filter(e=>e.x>110).sort((a,b)=>a.x-b.x)[0];
      const dest=aim?aim.y:170;
      if(policy===2&&b.bullets.some(b=>b.x>p.x&&b.x<p.x+58&&abs(b.y-p.y)<12))b.dash();
      b.drag={x:85,y:dest};
      if(p.energy>=100&&(b.boss||b.t<b.bossAt-10))b.boost();
    }
    for(let j=0;j<12&&!b.done;j++)b.simulate(1/120);
  }
  if(!b.done||!Number.isFinite(b.pay+b.kills+b.xp+p.hp))throw Error('Stalled or invalid '+i+' weapon '+b.weapon);
  return [i+1,b.done,floor(b.t),b.kills,b.hits,round(p.hp),b.mail,b.graze,b.xp,b.pay].join(' ');
}
for(let [title,policy,diff,gun] of [['pursue',1,1,0],['pursue swarm',1,1,3],['pursue on ace',2,2,2],['pursue on easy',1,0,1],...[4,5,6,7].map(i=>['extra '+i,2,1,i])]){
 console.log(title,'- stage outcome seconds kills hits hull mail graze xp credits');
 for(let i=0;i<30;i++){
   let p=pilotForSim(i);p.equipped=gun;p.aux=(i+gun)%4;p.mounts=auxTypes.map(z=>i>=z.at?min(7,1+floor((i-z.at)/4)):0);if(!i&&gun===0)p=fresh();console.log(play(i,p,policy,diff));
 }
}
for(let alt of [0,1]){
  console.log('contracts '+alt+' - stage outcome seconds kills hits hull mail graze xp credits');
  for(let j=1;j<=7;j++){
    let p=pilotForSim(sideRank[j]);p.passed=29;p.mounts.fill(4);p.aux=j%4;p.arc[j].picks=[alt,1-alt];p.device=j%4;
    console.log(play(INTRO+j,p,2,1));
  }
}`,{console});
