'use strict';
// Real-time game cues. Music tracks are kept separate from the cue bus.
const audioBus=(()=>{
  let ac,master,noise,wind,windGain,current='',suspended=false,held=false;
  const tracks={},times={};
  function unlock(){
    if(!window.AudioContext)return;
    if(!ac){
      ac=new AudioContext();
      master=ac.createGain();master.connect(ac.destination);
      noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
      let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      wind=ac.createBufferSource();wind.buffer=noise;wind.loop=true;
      let lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=360;
      windGain=ac.createGain();windGain.gain.value=0;
      wind.connect(lp).connect(windGain).connect(master);wind.start();
      for(let key of ['cafe','flight','night','knock','bell']){
        const track=tracks[key]=new Audio(window.localTracks?.[key]||'assets/'+key+'.mp3');
        track.loop=true;track.volume=0;
      }
      sync();
    }
    if(ac.state==='suspended'&&!suspended)ac.resume().catch(()=>{});
    if(!held&&current&&tracks[current]?.paused&&!suspended&&!prefs.mute&&prefs.music)tracks[current].play().catch(()=>{});
  }
  function sync(){
    if(!ac)return;
    master.gain.setTargetAtTime(prefs.mute||suspended?0:prefs.fx*.08,ac.currentTime,.035);
    windGain.gain.setTargetAtTime(current===''?.16:.015,ac.currentTime,.3);
    for(let [name,m] of Object.entries(tracks)){
      const vol=!held&&!prefs.mute&&!suspended&&current===name?prefs.music*({flight:.060,cafe:.083,knock:.092,night:.042,bell:.056}[name]):0;
      if(vol&&m.paused)m.play().catch(()=>{});
      clearInterval(times[name]);
      times[name]=setInterval(()=>{
        if(abs(m.volume-vol)<.014){m.volume=vol;if(!vol)m.pause();clearInterval(times[name]);}
        else m.volume+=Math.sign(vol-m.volume)*.013;
      },35);
    }
  }
  function tone(type,from,to,dur,vol,delay=0){
    const at=ac.currentTime+delay;
    let o,frequency,node;
    if(type==='noise'){
      o=ac.createBufferSource();o.buffer=noise;
      node=ac.createBiquadFilter();node.type='lowpass';o.connect(node);frequency=node.frequency;
    }else{
      o=ac.createOscillator();o.type=type;node=o;frequency=o.frequency;
    }
    frequency.setValueAtTime(from,at);frequency.exponentialRampToValueAtTime(to,at+dur);
    const level=ac.createGain(),v=level.gain;
    v.setValueAtTime(.0001,at);v.linearRampToValueAtTime(vol,at+.005);v.exponentialRampToValueAtTime(.0001,at+dur);
    node.connect(level).connect(master);o.start(at);o.stop(at+dur+.01);
  }
  function fx(name){
    if(!ac||prefs.mute||!prefs.fx||suspended)return;
    const t=ac.currentTime;
    if((times['fx'+name]||0)>t)return;times['fx'+name]=t+(name==='pop'?.09:.045);
    switch(name){
      case 'pair':tone('sine',185,92,.28,.56);tone('noise',900,114,.18,.42);tone('sine',190,95,.31,.48,.49);tone('noise',920,131,.17,.35,.49);break;
      case 'knock':tone('sine',195,82,.32,.55);tone('noise',900,120,.16,.36);break;
      case 'move':tone('triangle',520,340,.06,.13);break;
      case 'yes':tone('square',660,790,.072,.064);tone('sine',1170,1340,.16,.13,.057);break;
      case 'back':tone('triangle',510,210,.14,.18);break;
      case 'type':tone('sine',475,358,.036,.045);break;
      case 'cash':tone('triangle',980,1500,.1,.2);tone('sine',1770,1770,.32,.14,.065);break;
      case 'fire':tone('triangle',620,115,.1,.115);tone('noise',3200,900,.066,.073);break;
      case 'auxFly':tone('triangle',390,1080,.17,.057);tone('noise',470,2300,.13,.046);break;
      case 'auxPike':tone('sawtooth',310,44,.22,.055);tone('noise',3100,400,.14,.11);break;
      case 'auxIce':tone('sine',1470,425,.32,.082);tone('sine',2010,201,.3,.058,.045);break;
      case 'auxGuard':tone('triangle',540,1730,.18,.105);tone('sine',1770,410,.21,.057,.09);break;
      case 'ray':tone('sawtooth',1010,98,.23,.058);break;
      case 'pop':tone('noise',1800,90,.39,.44);tone('triangle',105,34,.32,.29);break;
      case 'big':tone('noise',4200,125,1.34,.72);tone('sine',118,23,1.32,.5);tone('noise',1100,70,1.5,.48,.19);break;
      case 'warn':tone('sawtooth',220,430,.42,.09);tone('sawtooth',220,430,.42,.09,.54);break;
      case 'hit':tone('square',192,48,.29,.102);tone('noise',2600,120,.26,.35);break;
      case 'dash':tone('noise',550,7200,.29,.42);tone('sine',80,490,.21,.17);break;
      case 'boost':tone('sawtooth',130,1980,.59,.12);tone('noise',11200,120,.92,.58,.1);break;
      case 'ping':tone('sine',1480,1660,.12,.12);break;
      case 'go':tone('noise',110,4800,1.17,.64);tone('triangle',50,310,.86,.27);break;
    }
  }
  function position(key,seconds){
    const m=tracks[key];
    if(m){try{m.currentTime=seconds;}catch{}}
  }
  function hold(value){
    if(held===value)return;
    held=value;if(held)tracks[current]?.pause();sync();
  }
  return {unlock,fx,sync,hold,position,track(key){if(key!==current){current=key;sync();}},sleep(flag){suspended=flag;sync();}};
})();
const sfx=audioBus.fx;
