"""Browser flow test for the static game. Requires Python Playwright and Chromium.
Pass a Chromium executable via CHROMIUM_PATH if needed.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
game_path = root / os.environ.get("GAME_FILE", "index.html")
errors = []
if os.environ.get('TEST_LOG'):
    import sys
    sys.stdout = sys.stderr = open(root/'work'/os.environ['TEST_LOG'],'w',encoding='utf8',buffering=1)
def use(page):
    page.set_default_timeout(25000)
    page.add_init_script("""window.heard=new Set();window.Audio=class extends Audio{
      constructor(src){ super(src); this.addEventListener('playing',()=>heard.add(Math.round(this.duration))); }
    }""")
    page.on("pageerror", lambda e: (errors.append(e.stack),print(e.stack,flush=True)))
    page.on("console", lambda m: errors.append(m.text) if m.type=="error" else None)
    page.goto(game_path.as_uri())
    page.wait_for_function("scene === 'title'")
    page.evaluate("document.fonts.ready")

# Only test input drives the plane. Collisions, time, damage and rewards use the full simulation.
auto_pilot = """() => {
  let b=sortie;
  while (!b.done&&b.t<200) {
    let target=b.items.find(a=>a.k==='pod'&&a.x<265&&a.x>72)||b.items.find(a=>a.k==='mail'&&a.x<265&&a.x>72)||
      b.enemies.filter(e=>e.x>110).sort((a,b)=>a.x-b.x)[0];
    b.drag={x:85,y:target?target.y:170};
    if(b.t>4&&!b.frame){b.frame=1;draw(0)}
    if(b.boss&&b.boss.age>2&&!b.second){b.second=1;draw(0)}
    if(b.boss?.intermission===1&&!b.mid){b.mid=1;draw(0)}
    if(b.p.energy>=100&&(b.boss||b.t<b.bossAt-10))b.boost();
    for(let n=0;n<12&&!b.done;n++)b.simulate(1/120);
  }
  if(isBreak(b.index)&&b.done==='win'&&!b.mid)throw Error("Missed act finale "+b.index);
  let report=[b.done,Math.round(b.t),b.mail,b.hits];
  while (b.delay>0)b.simulate(1/120);
  draw(0);
  return report;
}"""

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
    p=browser.new_page(viewport={"width":1366,"height":768})
    use(p)
    ev=p.evaluate
    def select(cmd):
        p.locator(f'button[data-cmd="{cmd}"]:visible').last.click()
    def state(name):
        assert ev('scene')==name, (name,ev("scene"),errors)
    def snap(name):
        if os.environ.get('CAPTURE'):
            p.wait_for_function("!document.querySelector('#toast.on')")
            p.wait_for_timeout(450)
            bounds = ev("()=>{let r=frame.getBoundingClientRect();return [r.x,r.y,scrollX,scrollY,game.scrollLeft,game.scrollTop]}")
            assert max(abs(n) for n in bounds)<2, (name,bounds)
            p.screenshot(path=str(root/'screens'/(name+'.png')))
    def action(cmd):
        ev('(cmd)=>act(cmd)',cmd)
    snap('title')
    p.keyboard.press('ArrowDown')
    p.keyboard.press('Enter')
    state('sim')
    select('sim:20')
    select('sim:24')
    select('simLaunch')
    select('launch')
    state('fight')
    p.keyboard.down('ArrowUp')
    p.wait_for_timeout(280)
    p.keyboard.up('ArrowUp')
    assert ev('sortie.p.y<170')
    for j in range(8):
        p.keyboard.press(str(j+1))
        assert ev('sortie.weapon')==j
    p.keyboard.press('Space')
    p.keyboard.press('Escape')
    assert ev('modal')=='pause'
    select('leave')
    select('abandon')
    state('sim')
    select('title')
    select('new')
    state('story')
    assert ev('record.kind')=='opening'
    p.keyboard.press('v')
    assert ev('hiddenUI')
    p.mouse.click(300,200)
    assert not ev('hiddenUI')
    ev('()=>{record.page=16;showLine();lineFull=true;draw(0)}')
    snap('story')
    ev('()=>{record.page=9;showLine();lineFull=true;draw(0)}')
    snap('umbrella')
    select('skip')
    state('brief')
    select('launch')
    state('fight')
    start=ev(auto_pilot)
    assert start[0]=='lost',start
    state('story')
    assert ev('record.kind')=='wreck'
    select('skip')
    state('hub')
    select('menu')
    select('slots')
    select('backup:0')
    select('close')
    select('goRoute')
    select('skip')
    select('choice:1')
    assert ev('s.route[0]===1&&s.bond[2]===1')
    p.reload()
    select('continue')
    assert ev("record.kind==='pre'&&currentLine.id===2")
    select('menu')
    select('slots')
    select('restore:0')
    select('loadSlot:0')
    state('hub')
    assert ev('s.route[0]==null&&s.bond[2]===0')
    ev("game.scrollTo(150,100)")
    assert ev("game.scrollLeft===0&&game.scrollTop===0")
    snap('map')
    print('Intro, controls and slots OK',start,flush=True)
    # use the most accessible difficulty for this progression test
    ev('()=>{prefs.difficulty=0;prefs.text=3;write(PREF,prefs)}')
    assert ev("schedule.every((v,i)=>v.length===tableTalk[i].length)&&mailbag.length===STAGES")
    assert ev("scenes.length===STAGES&&scenes.every((r,i)=>r.split('~').length===2&&r.includes('?')===!!forks[i])")
    for chapter in range(30):
        state('hub')
        assert ev('s.passed')==chapter and ev('selected')==chapter
        if chapter in [10,20]:
            action('chart:0')
            assert ev('selected')==9
            action('goRoute')
            state('brief')
            action('hub')
            assert ev('selected')==chapter
        if chapter==10: assert not ev('aboard(3,s.passed)')
        if chapter==20: assert ev("JSON.stringify(complement(s.passed))")=="[2,3]"
        if chapter==25: assert ev("complement(s.passed).length===7")
        if chapter==18: snap('second')
        if chapter==28: snap('third')
        # Resolve all eligible crew conversations with the game's normal actions.
        ev("""()=>{
          act('cafe');draw(0);
          for(const id of complement(s.passed)){
            while(s.talks[id]<unlockedTalks(id,s.passed)){
              const before=s.talks[id];act('talk:'+id);draw(0);act('skip');
              if(s.talks[id]!==before+1)throw Error('talk '+id);
            }
          }
        }""")
        if chapter==25:
            action('crewPage:1')
            snap('cafe')
            before=ev("s.bond[4]")
            select('past:4')
            select('listen:4:0')
            select('skip')
            state('cafe')
            assert before==ev("s.bond[4]")
        action('hub')
        # Buy upgrades with actual earnings. No injected credits or stats.
        ev("""()=>{
          act('pilot');
          for(let i of [0,1,3,2])while(s.pt&&s.skills[i]<10)act('spend:'+i+':1');
          act('hub');
          act('lab');
          while(s.guns[0]<7&&s.money>=price(0,s.guns[0]))act('buy:0');
          act('hub');act('hangar');
          for(let i of [3,1,0,2])if(s.parts[i]<7&&s.money>=price(i,s.parts[i]))act('buy:'+i);
          act('hub');
        }""")
        if chapter==26:
            action('lab')
            select('gunPage:1')
            snap('lab')
            select('buy:4')
            select('equip:4')
            select('gunPage:0')
            select('equip:0')
            select('hub')
        action('goRoute')
        state('story')
        ev("draw(0)")
        action('skip')
        if ev('scene')=='story':
            assert ev('!!currentLine.options')
            action('choice:'+('1' if chapter==14 else '0'))
            action('skip')
        state('brief')
        ev('draw(0)')
        action('launch')
        state('fight')
        if chapter==9:
            ev("""()=>{while(sortie.t<sortie.bossAt+5&&!sortie.done)sortie.simulate(1/120);draw(0)}""")
            snap('flight')
        if chapter==19:
            ev("""()=>{while(sortie.t<sortie.bossAt+5.3&&!sortie.done)sortie.simulate(1/120);draw(0)}""")
            snap('carrier')
        outcome=ev(auto_pilot)
        print('Stage',chapter+1,outcome,flush=True)
        assert outcome[0]=='win',outcome
        state('result')
        if chapter==2:
            snapshot=ev("[s.money,s.xp,s.lvl]")
            p.reload()
            select('continue')
            state('result')
            assert ev("[s.money,s.xp,s.lvl]")==snapshot
        action('collect')
        state('story')
        ev("draw(0)")
        action('skip')
    print('End conditions',ev("[s.lvl,s.bond,s.talks,savedPeople(s),endAccess(s)]"),flush=True)
    assert ev("s.passed===STAGES&&endAccess(s).every(Boolean)&&s.talks.every((n,i)=>n===schedule[i].length)")
    for i in range(8):
        state('story')
        if i>=4:action('endPage:1')
        action('choice:'+str(i))
        assert ev('modal')=='ask'
        action('confirmEnd:'+str(i))
        state('story')
        assert ev("record.kind==='reply'&&transcript.length>=7")
        action('skip')
        state('ending')
        assert ev('s.ending')==i
        action('endhub')
        if i<7:action('reviewEnd')
    assert ev('book.ends.length===8')
    select('title')
    select('archive')
    select('logPage:2')
    snap('archive')
    select('mail:29')
    assert ev("modal==='letter'")
    select('close')
    select('watch:pre:24')
    select('skip')
    state('archive')
    select('viewEnd:1')
    select('skip')
    select('archive')
    select('reviewEnd')
    select('choice:2')
    select('confirmEnd:2')
    select('skip')
    state('ending')
    select('endtitle')
    select('continue')
    state('hub')
    ev('()=>{act("chart:0");act("node:0");act("goRoute");act("launch")}')
    assert ev(auto_pilot)[0]=='win'
    action('collect')
    assert ev('scene==="hub"&&s.passed===30&&selected===0')
    select('title')
    select('new')
    select('cancel')
    assert ev('s.passed')==30
    print('Campaign, replay and endings OK',flush=True)
    # Check both pre/post variants, layouts, music decoding and non-campaign failure paths.
    for track,duration in [('knock',72),('bell',60),('night',80),('flight',77),('cafe',69)]:
        ev("(key)=>audioBus.track(key)",track)
        p.wait_for_function("heard.has("+str(duration)+")",timeout=10000)
    print('All five music tracks reached playing',flush=True)
    report=ev("""()=>{
      let fails=[],count=0,actors=new Set(),maxLen=0,options=0;
      const before=JSON.stringify(s);
      for(let pick of [0,1]){
        let v=fresh();v.route=Array(STAGES).fill(pick);v.rescues.fill(pick);
        for(let i=0;i<STAGES;i++){
          for(let kind of ['pre','post']){
            let rows=chapterRows({kind,i},v);
            for(let row of rows){
              if(!row.text||row.id< -3||row.id>7)fails.push(i);
              if(row.options)options++;
              actors.add(row.id);
              maxLen=Math.max(row.text.length,maxLen);
              count+=row.text.length;
            }
          }
          brief(i,true);
          if($('.intel').getBoundingClientRect().bottom>$('.launch').getBoundingClientRect().top)fails.push('intel'+i);
        }
      }
      for(let i=0;i<8;i++){
        ending(i,true);const rect=$('.letters').getBoundingClientRect();
        if(rect.top<0||rect.bottom>innerHeight)fails.push('end'+i);
        if(tableTalk[i].length!==schedule[i].length)fails.push('talk'+i);
      }
      if(before!==JSON.stringify(s))fails.push('save');
      for(let i of [1,8,17,23]){
        brief(i,true);launch();
        if(sortie.carrier)sortie.carrier.hp=0;
        sortie.p.ifr=0;sortie.wound(9999);sortie.delay=0;draw(0);
        if(scene!=='result'||!sim||before!==JSON.stringify(s))fails.push('loss'+i);
      }
      return {count,actors:actors.size,maxLen,options,fails};
    }""")
    print('Variant and layout audit',report,flush=True)
    assert not report['fails'] and report['options']==36
    p.close()
    mobile=browser.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True)
    use(mobile)
    mobile.evaluate("()=>{let old=fresh();old.lvl=8;old.money=1007;old.guns=[3,2,1,1];write('sunset-relay.flight.1',old)}")
    mobile.reload()
    mobile.locator('[data-cmd="new"]').tap()
    mobile.locator('[data-cmd="inherit"]').tap()
    mobile.locator('[data-cmd="skip"]').tap()
    assert mobile.evaluate("s.lvl===8&&s.money===1007&&s.guns.length===8&&s.passed===0&&s.intro")
    mobile.locator('[data-cmd="launch"]').tap()
    assert mobile.evaluate("scene==='fight'&&sortie.intro")
    print('Portrait touch, rotation and legacy import OK',flush=True)
    print('Errors',errors[:3],flush=True)
    assert not errors,errors
    browser.close()
