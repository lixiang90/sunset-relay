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
    let target=b.items.find(a=>a.k==='ring'&&a.x<260&&a.x>72)||b.items.find(a=>a.k==='pod'&&a.x<265&&a.x>72)||b.items.find(a=>a.k==='mail'&&a.x<265&&a.x>72)||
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
    assert ev("!$('[data-cmd=\"sim:10\"]') && !screenEl.innerText.includes('第二幕')")
    select('sim:4')
    select('simLaunch')
    select('plan')
    select('device:3')
    select('close')
    assert ev('s.device===0&&practiceDevice===3')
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
    state('film')
    assert ev("reels.length===8&&$('.cine-captions').innerText.includes('我叫陆遥')")
    p.keyboard.press('Space')
    p.keyboard.press('ArrowRight')
    assert ev("reel.paused&&reel.index===1")
    select('seek:2')
    assert ev("reel.paused&&s.dlg.page===2")
    ev('()=>{reel.at=22.5;draw(0)}')
    snap('overture')
    p.reload()
    select('continue')
    assert ev("scene==='film'&&reel.index===2&&!reel.paused")
    select('cut')
    state('story')
    assert ev('record.kind')=='opening'
    assert ev("transcript[5].text.includes('我叫陆遥')&&speaker(transcript[6])==='邮局柜员'&&speaker(transcript[11])==='陆晴'&&speaker(transcript[26])==='港口警备队'")
    p.keyboard.press('v')
    assert ev('hiddenUI')
    p.mouse.click(300,200)
    assert not ev('hiddenUI')
    ev('()=>{record.page=24;showLine();lineFull=true;draw(0)}')
    snap('story')
    ev('()=>{record.page=17;showLine();lineFull=true;draw(0)}')
    snap('umbrella')
    select('skip')
    state('brief')
    select('launch')
    state('fight')
    start=ev(auto_pilot)
    assert start[0]=='lost',start
    state('story')
    assert ev('record.kind')=='wreck'
    assert ev("transcript.some(r=>r.text.includes('我叫陆遥'))")
    assert ev("transcript.some(r=>r.text.includes('六月雪'))&&replies[5].includes('六月雪')")
    ev('()=>{record.page=transcript.length-1;showLine();lineFull=true;draw(0)}')
    assert ev('currentLine.pass')
    snap('pass')
    select('next')
    state('board')
    assert p.locator('[data-cmd="meet:3"]').is_disabled()
    snap('boarding')
    for who,answer in [(2,1),(1,0),(3,1)]:
        select('meet:'+str(who))
        state('story')
        select('skip')
        assert ev("currentLine.options.length===2")
        select('choice:'+str(answer))
        if who==2:
            p.reload()
            select('continue')
            assert ev("record.kind==='meet'&&record.answer===1&&currentLine.id===0")
        select('skip')
        state('board')
    assert ev("s.night.join(',')===',0,1,1'&&s.intro&&!s.passed&&!s.bond.some(Boolean)")
    select('boardEnd')
    state('hub')
    action('archive')
    select('tour')
    select('rescueLog')
    select('skip')
    state('board')
    select('meet:1')
    ev('()=>{record.page=transcript.findIndex(r=>r.options);showLine()}')
    select('choice:1')
    select('skip')
    assert ev("tour&&s.night[1]===0&&s.dlg===null")
    select('archive')
    select('movie')
    ev('()=>{reel.at=filmLength-.01;draw(.04)}')
    state('archive')
    action('hub')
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
    for ui in ['hub','cafe','case:1','notes','archive','training']:
        action(ui)
        assert ev("!/(第二幕|第三幕|越过暗面|第零封信|第 29 章|背光锚地|影子河|\\/ 30|岑野|白鸦)/.test(screenEl.innerText)"),ui
    action('hub')
    snap('map')
    assert ev("""()=>[[2,5],[3,8],[1,24]].every(([id,i])=>{
        const lines=pick=>{const v=fresh();v.night[id]=pick;return JSON.stringify(chapterRows({kind:'post',i},v))};
        return new Set([null,0,1].map(lines)).size===3;
    })""")
    print('Film, introductions, all first-night branches, controls and slots OK',start,flush=True)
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
        assert ev('discovered()')==chapter//10+1
        if chapter in [10,20]:
            action('training')
            assert ev("document.querySelectorAll('.sim-tabs button').length")==chapter//10+1
            assert chapter==20 or not ev("screenEl.innerText.includes('第三幕')")
            action('hub')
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
        if chapter==2:
            # Resolve one event now, so that the next is gated by time and trust.
            select('case:1')
            select('thread:1:0')
            action('skip')
            select('choice:1')
            p.reload()
            select('continue')
            assert ev("record.kind==='thread'&&s.arc[1].picks[0]===1&&currentLine.id===1")
            action('skip')
            assert ev("s.arc[1].step===1&&!standing(1).open")
            action('tables')
        if chapter==6:
            # Her shift is occupied. Test both the decline and the accept paths.
            action('case:2')
            assert ev('standing(2).canSwap')
            select('thread:2:0')
            select('cancel')
            assert ev('s.swap<0')
            select('thread:2:0')
            select('swap:2')
            action('skip')
            action('choice:0')
            action('skip')
            assert ev('s.swap===6&&standing(2).wait&&!standing(2).canSwap&&!standing(2).open')
            action('tables')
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
        if chapter==29:
            select('plan')
            select('device:3')
            select('close')
            assert ev('s.device===3')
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
        if chapter in [9,19,29]:
            assert ev("discovered()")==chapter//10+1
            ev("""()=>{
              for(let i=0;i<transcript.length;i++){
                const row=transcript[i];if(!row.stamp&&row.relic==null)continue;
                record.page=i;showLine();draw(0);
              }
            }""")
            if chapter==9:
                p.reload()
                select('continue')
                assert ev("currentLine.stamp==='reverse'&&discovered()===1")
        ev("draw(0)")
        action('skip')
    assert ev('s.passed===30 && !endAccess(s)[12] && !endAccess(s)[9]')
    action('choice:0')
    action('confirmEnd:0')
    action('skip')
    action('endhub')
    state('hub')
    select('notes')
    snap('notes')
    for j in range(7):
        select('note:'+str(j))
        correct=ev(f'puzzles[{j}][3]')
        select('deduce:'+str((correct+1)%3))
        assert not ev(f's.clues[{j}]')
        select('deduce:'+str(correct))
        assert ev(f's.clues[{j}]')
    action('hub')
    print('Proof',ev('[s.stats,savedPeople(s),s.stamps.filter(Boolean).length]'))
    # Catch up on missed shifts after the last chapter. Each flight is played.
    for j in range(1,8):
        action('cafe')
        action('crewPage:'+str((j-1)//3))
        select(f'case:{j}')
        for m in range(ev(f's.arc[{j}].step'),4):
            if m==3:
                if j==2:snap('handbook')
                select('side:'+str(j))
                state('brief')
                if j==6:
                    select('plan')
                    select('device:2')
                    snap('tactics')
                    select('close')
                select('launch')
                state('fight')
                assert ev(f"sortie.side==={j} && sortie.device===s.device")
                outcome=ev(auto_pilot)
                print('Contract',j,outcome,ev(f's.arc[{j}].bonus'))
                assert outcome[0]=='win'
                assert ev(f's.arc[{j}].win&&s.passed===30&&s.stamps.length===30&&s.stars.length===30')
                if j==2:
                    p.reload()
                    select('continue')
                select('collect')
            state('case')
            assert ev(f'standing({j}).open'),ev(f'standing({j})')
            action(f'thread:{j}:{m}')
            state('story')
            action('skip')
            if m%2==0:
                action('choice:'+str(ev(f'wishes[{j}]') if m==0 else j%2))
                action('skip')
        state('case')
        past=ev(f's.bond[{j}]')
        select(f'thread:{j}:0')
        action('skip')
        assert ev(f's.bond[{j}]')==past
        action('tables')
        action('hub')
    select('reviewEnd')
    print('End conditions',ev("[s.lvl,s.bond,s.talks,savedPeople(s),endAccess(s)]"),flush=True)
    assert ev("s.passed===STAGES&&endAccess(s).every(Boolean)&&s.talks.every((n,i)=>n===schedule[i].length)")
    for i in range(13):
        state('story')
        if i>=4:select('endPage:'+str(i//4))
        select('choice:'+str(i))
        assert ev('modal')=='ask'
        action('confirmEnd:'+str(i))
        state('story')
        assert ev("record.kind==='reply'&&transcript.length>=7")
        action('skip')
        state('ending')
        assert ev('s.ending')==i
        action('endhub')
        if i<12:action('reviewEnd')
    assert ev('book.ends.length===13')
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
    select('shelf:1')
    select('viewEnd:12')
    select('skip')
    select('archive')
    select('shelf:0')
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
      for(let i=0;i<13;i++){
        ending(i,true);const rect=$('.letters').getBoundingClientRect();
        if(rect.top<0||rect.bottom>innerHeight)fails.push('end'+i);
        if(i<8&&tableTalk[i].length!==schedule[i].length)fails.push('talk'+i);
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
    check=ev("""()=>{
      // Paired answers must reach different branches, and no route may be left permanently locked.
      let rows=0;
      for(let id=1;id<=7;id++){
        const v=fresh();v.intro=false;v.passed=29;v.bond[id]=11;
        for(let i=0;i<4;i++){
          const variants=new Set();
          for(let j=0;j<8;j++){
            v.arc[id]={step:4,picks:[j%2,j>>1&1],win:true,bonus:!!(j&4)};
            const script=threadRows({i,who:id},v);
            if(script.length<7||script.some(r=>!r.text||r.text.includes('undefined')||/^[ABCD?]/.test(r.text)))throw Error('Script '+id+'-'+i);
            if(script.some(r=>r.options)!==(i%2===0))throw Error('Decision '+id+'-'+i);
            variants.add(JSON.stringify(script));rows+=script.length;
          }
          if(variants.size!==(i===3?4:2))throw Error('Missing branch '+id+'-'+i+' '+variants.size);
        }
        v.arc[id].picks[0]=1-wishes[id];v.arc[id].bonus=false;
        if(personalOK(v,id))throw Error('Premature invitation '+id);
        v.arc[id].bonus=true;
        if(!personalOK(v,id))throw Error('Bonus did not count '+id);
        v.bond[id]=10;
        if(personalOK(v,id))throw Error('Trust gate bypassed '+id);
      }
      for(let j=0;j<7;j++){
        evidenceFrame(ctx,j,1);notebook(j);
        if($('.guess').getBoundingClientRect().bottom>$('.paper').getBoundingClientRect().bottom)throw Error('Clipped guess '+j);
      }
      return rows;
    }""")
    print('All personal choices and bonus alternatives OK',check,flush=True)
    # Use the old field set for both an in-progress automatic save and a completed slot.
    ev("""()=>{
      let old=JSON.parse(JSON.stringify(s));
      for(let k of ['arc','clues','stats','device','echoes','swap','cover','night'])delete old[k];
      const mid={...old,passed:10,dlg:{kind:'post',i:9,page:3}};
      write(SAVE,mid);write(SAVE+'.manual',[{date:'V2.0',state:old},null,null]);
    }""")
    p.reload()
    select('continue')
    assert ev("record.page===3&&currentLine.text===conversation(scenes[9].split('~')[1],9,s)[3].text&&discovered()===1")
    select('skip')
    assert ev("discovered()===2&&s.arc[1].step===0")
    action('slots')
    select('restore:0')
    select('loadSlot:0')
    assert ev("endAccess(s).slice(0,8).every(Boolean)&&!endAccess(s)[12]&&s.passed===30&&s.bond[1]>0&&s.guns[0]===7")
    print('V2.0 migration, completed and mid-conversation, OK',flush=True)
    ev("""()=>{
      const old=fresh();delete old.night;old.dlg={kind:'opening',i:INTRO,page:16};write(SAVE,old);
    }""")
    p.reload()
    select('continue')
    assert ev("record.page===24&&currentLine.text.includes('照片')&&s.night.length===4")
    print('V3.0 opening save migration OK',flush=True)
    p.close()
    mobile=browser.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True)
    use(mobile)
    mobile.evaluate("()=>{let old=fresh();old.lvl=8;old.money=1007;old.guns=[3,2,1,1];write('sunset-relay.flight.1',old)}")
    mobile.reload()
    mobile.locator('[data-cmd="new"]').tap()
    mobile.locator('[data-cmd="inherit"]').tap()
    mobile.locator('[data-cmd="reelNext"]').tap()
    mobile.locator('[data-cmd="cut"]').tap()
    mobile.locator('[data-cmd="skip"]').tap()
    assert mobile.evaluate("s.lvl===8&&s.money===1007&&s.guns.length===8&&s.passed===0&&s.intro")
    mobile.locator('[data-cmd="launch"]').tap()
    assert mobile.evaluate("scene==='fight'&&sortie.intro")
    print('Portrait touch, rotation and legacy import OK',flush=True)
    print('Errors',errors[:3],flush=True)
    assert not errors,errors
    browser.close()
