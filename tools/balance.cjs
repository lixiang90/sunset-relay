// Deterministic gameplay check using the actual simulation and simple steering AI.
const fs=require('node:fs'),vm=require('node:vm');
const get=n=>fs.readFileSync(__dirname+'/../js/'+n+'.js','utf8');
const game=get('game');
const engine=get('pixel').split('const sky=')[0]+'\n'+['routes','story','threads','armada','raiders','battle'].map(get).join('\n')+'\n'+game.slice(game.indexOf('function fresh'),game.indexOf('const legacy'))+'\n'+game.slice(game.indexOf('function pilotForSim'),game.indexOf('function launch'));
vm.runInNewContext(engine+`
const prefs={difficulty:1,auto:true};function sfx(){}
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
   let p=pilotForSim(i);p.equipped=gun;if(!i&&gun===0)p=fresh();console.log(play(i,p,policy,diff));
 }
}
for(let alt of [0,1]){
  console.log('contracts '+alt+' - stage outcome seconds kills hits hull mail graze xp credits');
  for(let j=1;j<=7;j++){
    let p=pilotForSim(sideRank[j]);p.passed=29;p.arc[j].picks=[alt,1-alt];p.device=j%4;
    console.log(play(INTRO+j,p,2,1));
  }
}`,{console});
