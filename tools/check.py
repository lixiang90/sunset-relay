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
        if os.environ.get('CAPTURE') and (not os.environ.get('ONLY_SCREENS') or name in os.environ['ONLY_SCREENS'].split(',')):
            p.wait_for_function("!document.querySelector('#toast.on')")
            p.wait_for_timeout(450)
            bounds = ev("()=>{let r=frame.getBoundingClientRect();return [r.x,r.y,scrollX,scrollY,game.scrollLeft,game.scrollTop]}")
            assert max(abs(n) for n in bounds)<2, (name,bounds)
            p.screenshot(path=str(root/'screens'/(name+'.png')))
    def action(cmd):
        ev('(cmd)=>act(cmd)',cmd)
    def tableau(name,needle=""):
        assert ev("""([place,needle])=>{
          const page=transcript.findIndex(r=>r.scene===place&&r.text.includes(needle));
          if(page<0)return false;
          record.page=page;showLine();lineFull=true;draw(0);return true;
        }""",[name,needle]),name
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
    assert ev("s.mounts.join()==='1,0,0,0'&&$$('.auxpick:disabled').length===3")
    assert ev("$$('.gunpick:enabled').length===8&&$$('.gunpick[aria-pressed=true]').length===1")
    select('prepGun:6')
    assert ev("practiceGun===6&&s.equipped===0&&$('#gun-tip').textContent===guns[6][1]")
    p.keyboard.press('Numpad8')
    assert ev("practiceGun===7")
    p.keyboard.press('q')
    assert ev("practiceGun===0")
    p.keyboard.press('3')
    select('plan')
    p.keyboard.press('7')
    assert ev("practiceGun===2")
    select('device:3')
    select('close')
    assert ev("$('.gunpick[aria-pressed=true]').dataset.cmd==='prepGun:2'&&s.equipped===0")
    p.keyboard.press('c')
    assert ev("practiceAux===0")
    select('launch')
    p.keyboard.press('x')
    assert ev("sortie.weapon===2&&sortie.aux===0&&$$('.auxgun:disabled').length===3")
    # Isolated simulator setup, discarded at new game.
    ev("()=>{s.passed=8;s.mounts.fill(1);brief(4,true)}")
    select('prepAux:2')
    assert ev('practiceAux===2&&s.aux===0')
    p.keyboard.press('v')
    assert ev('practiceAux===3&&s.aux===0')
    select('settings')
    select('opt:auto')
    p.keyboard.press('Escape')
    assert ev("$('.fire-mode').innerText.includes('J')&&practiceGun===2&&practiceAux===3")
    select('settings')
    select('opt:auto')
    p.keyboard.press('Escape')
    assert ev("$('.fire-mode').innerText.includes('自动开火')")
    snap('loadout')
    p.keyboard.press('Enter')
    state('fight')
    assert ev('sortie.weapon===2&&sortie.aux===3&&s.equipped===0&&s.aux===0')
    for key,axis,sign in [('ArrowUp','y',-1),('ArrowDown','y',1),('ArrowRight','x',1),('ArrowLeft','x',-1),
                          ('s','y',1),('w','y',-1),('d','x',1),('a','x',-1)]:
        ev('()=>{Object.assign(sortie.p,{x:135,y:172,vx:0,vy:0})}')
        start=ev('sortie.p.'+axis)
        p.keyboard.down(key)
        p.wait_for_function(f'(v)=>(sortie.p.{axis}-v)*({sign})>3',arg=start,timeout=3000)
        p.keyboard.up(key)
    for j in range(8):
        p.keyboard.press(str(j+1))
        assert ev('sortie.weapon')==j
    p.keyboard.press('Numpad2')
    assert ev('sortie.weapon')==1
    p.keyboard.press('Numpad8')
    assert ev('sortie.weapon')==7
    ev('sortie.p.energy=100')
    for i,k in enumerate('zxcv'):
        p.keyboard.press(k)
        assert ev('[sortie.weapon,sortie.aux,sortie.p.boost]')==[7,i,0]
    p.keyboard.press('q')
    p.keyboard.press('f')
    assert ev('sortie.weapon===0&&sortie.aux===3&&sortie.p.boost>0')
    select('aux:1')
    assert ev('sortie.aux===1&&sortie.weapon===0&&s.aux===0')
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
    assert ev("transcript.length>110&&transcript.some(v=>v.text.includes('我叫陆遥'))&&['邮局柜员','陆晴','港口警备队','黄伞姑娘'].every(n=>transcript.some(v=>speaker(v)===n))")
    assert ev("['亮两盏白灯','沿海自治联盟','武装邮航执照','镜庭统辖区','我飞了三年','联盟海防军'].every(a=>transcript.some(r=>r.text.includes(a)||r.source===a))")
    p.keyboard.press('v')
    assert ev('hiddenUI')
    p.mouse.click(300,200)
    assert not ev('hiddenUI')
    for shot in ['issue','sight','chart']:
        tableau(shot)
        snap(shot)
    tableau('quay','小时候')
    snap('quay')
    tableau('roof','照片')
    snap('story')
    tableau('umbrella')
    snap('umbrella')
    select('skip')
    state('brief')
    p.keyboard.press('x')
    assert ev("s.aux===0&&$$('.auxpick:disabled').length===3")
    assert ev("$$('.gunpick:disabled').length===6&&$$('.gunpick').length===8&&$$('.auxpick').length===4")
    snap('issue-loadout')
    select('prepGun:1')
    p.keyboard.press('8')
    assert ev("s.equipped===1&&$('.gunpick[aria-pressed=true]').dataset.cmd==='prepGun:1'")
    p.keyboard.press('q')
    assert ev("s.equipped===0")
    p.keyboard.press('2')
    assert ev("navButton.dataset.cmd==='launch'")
    p.reload()
    select('continue')
    assert ev("scene==='brief'&&s.aux===0&&s.equipped===1&&$('.gunpick[aria-pressed=true]').dataset.cmd==='prepGun:1'")
    select('launch')
    state('fight')
    assert ev('sortie.weapon===1')
    p.keyboard.press('1')
    p.keyboard.press('6')
    p.keyboard.press('v')
    assert ev("sortie.aux===0&&sortie.weapon===0&&sortie.cfg.levels.filter(Boolean).length===2")
    start=ev(auto_pilot)
    assert start[0]=='lost',start
    state('story')
    assert ev('record.kind')=='wreck'
    assert ev("transcript.some(r=>r.text.includes('我叫陆遥'))")
    assert ev("transcript.some(r=>r.text.includes('六月雪'))&&replies[5].includes('六月雪')")
    tableau('watch','掉头')
    snap('watch')
    tableau('wings','要是它坏了')
    snap('wings')
    tableau('guest')
    assert ev('currentLine.pass')
    snap('pass')
    select('skip')
    state('board')
    assert p.locator('[data-cmd="meet:3"]').is_disabled()
    snap('boarding')
    for who,answer in [(2,1),(1,0),(3,1)]:
        select('meet:'+str(who))
        state('story')
        select('skip')
        if who==1:
            assert ev('currentLine.promise&&currentLine.options.length===3')
            select('choice:2')
            p.reload()
            select('continue')
            assert ev("record.promise===2&&s.promise==null")
            select('skip')
        assert ev("currentLine.options.length===2")
        select('choice:'+str(answer))
        if who==2:
            p.reload()
            select('continue')
            assert ev("record.kind==='meet'&&record.answer===1&&currentLine.id===0")
        select('skip')
        state('board')
    assert ev("s.night.join(',')===',0,1,1'&&s.intro&&!s.passed&&s.promise===2&&s.bond[1]===1")
    select('boardEnd')
    state('hub')
    action('archive')
    select('watch:opening:30')
    select('sections')
    assert ev("modal==='sections'")
    stop=ev("transcript.findIndex(v=>v.scene==='umbrella')")
    select('jumpRead:'+str(stop))
    assert ev("record.replay&&record.page==="+str(stop)+"&&s.dlg===null")
    select('skip')
    select('tour')
    select('rescueLog')
    select('skip')
    state('board')
    select('meet:1')
    ev('()=>{record.page=transcript.findIndex(r=>r.options);showLine()}')
    select('choice:1')
    select('skip')
    assert ev("tour&&s.night[1]===0&&s.dlg===null&&s.promise===2&&s.bond[1]===1")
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
    print('Film, introductions, controls and slots OK',start,flush=True)
    # Paint the entire new route, including the pages skipped by the campaign test.
    result=ev("""()=>{
      const before=JSON.stringify(s);
      let count=0, chars=0;const failures=new Set();
      const show=d=>{
        begin(d,true);
        for(let j=0;j<transcript.length;j++){
          const r=transcript[j];record.page=j;showLine();lineFull=true;draw(0);
          const text=$('#words'),a=text.getBoundingClientRect(),f=$('.speech-count').getBoundingClientRect();
          const clip=a.bottom>f.top+2||text.scrollWidth>text.clientWidth+1
            ||$('.storyTop').getBoundingClientRect().right>$('.storytools').getBoundingClientRect().left;
          const bad=r.id<-3||r.id>7||!r.text||!speaker(r)||/^[@!~]/.test(r.text)||screenEl.innerText.includes('undefined');
          if(clip||bad)failures.add([d.kind,j,r.text,clip,bad].join('/'));
          count++;chars+=r.text.length;
        }
      };
      for(const kind of ['opening','wreck'])show({kind,i:INTRO,page:0});
      for(const who of [1,2,3])show({kind:'meet',i:INTRO,page:0,who,promise:2,answer:0});
      for(const kind of ['pre','post'])show({kind,i:0,page:0});
      for(const who of [1,2,3]){
        const scripts=new Set();
        for(const promise of (who===1?[0,1,2]:[null]))for(const answer of [0,1]){
          const lines=meetingRows({who,promise,answer});
          if(lines.filter(r=>r.options).length!==(who===1?2:1))throw Error('Missing question');
          scripts.add(JSON.stringify(lines));
        }
        if(scripts.size!==(who===1?6:2))throw Error('Duplicate introduction');
      }
      for(const n of [0,1,2,3]){
        const v=fresh();v.rescues[INTRO]=n;
        const rescue=chapterRows({kind:'wreck',i:INTRO},v);
        if(rescue.some(r=>r.text.includes('旧闹钟'))!==!!n)throw Error('Rescue branch');
      }
      for(const [i,kind] of [[0,'pre'],[0,'post'],[20,'pre'],[23,'post']]){
        const lines=new Set();
        for(const promise of [0,1,2]){
          const v=fresh();v.promise=promise;
          lines.add(JSON.stringify(chapterRows({kind,i},v)));
        }
        if(lines.size!==3)throw Error('Lost callback '+i);
      }
      const test=fresh();test.promise=2;
      const b=new Sortie(0,test,false);
      for(let i=0;i<waves[0].length;i++){
        const mailCount=b.items.filter(v=>v.k==='mail').length;
        b.group();
        const mail=b.items.filter(v=>v.k==='mail');
        if(mail.length!==mailCount){
          if(b.lamp.n!==mailCount||b.lamp.y!==mail.at(-1).y)throw Error('Navigation lamp');
          b.t+=.4;b.paint(ctx);
        }
      }
      if(b.lamp.n!==1)throw Error('Missing second light');
      b.end(true);
      if(b.lamp.n!==2||!b.rad.text.includes('快撤'))throw Error('No recall signal');
      const late=chapterRows({kind:'post',i:25},test);
      if(!late.some(r=>r.text.includes('《我的姐姐》')))throw Error('Phone call');
      for(const [i,kind,clue] of [[1,'post','白扣子'],[9,'post','五十克'],[21,'post','四十六克'],[25,'pre','五十一克']]){
        if(!chapterRows({kind,i},test).some(r=>r.text.includes(clue)))throw Error('Missing key clue '+i);
      }
      for(let j=1;j<4;j++){
        const spec=auxTypes[j];
        if(!chapterRows({kind:'post',i:spec.at-1},test).some(row=>row.text.includes(spec.name)))throw Error('Blueprint scene '+spec.name);
      }
      for(const branch of ['rescue','relay',null]){
        test.airman=branch;
        const doc=chapterRows({kind:'post',i:7},test);
        const testimony=chapterRows({kind:'post',i:18},test);
        const final=chapterRows({kind:'pre',i:28},test);
        if(!doc.some(r=>r.source==='林荻')||!testimony.some(r=>r.role==='出庭证言'))throw Error('Testimony');
        if(final.some(r=>r.text.includes('渡船的大叔'))!==(branch==='relay'))throw Error('Recall');
      }
      if(before!==JSON.stringify(s))throw Error('Replay mutated save');
      hub();return {count,chars,errors:[...failures]};
    }""")
    print('First-day rendering and branches',result,flush=True)
    assert not result['errors'],result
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
        if chapter in [0,2,5,8]:
            j=[0,2,5,8].index(chapter)
            select('lab')
            select('gunPage:2')
            if j<3:
                money=ev('s.money')
                action('develop:'+str(j+1))
                assert ev('s.money')==money and not ev(f's.mounts[{j+1}]')
            assert ev("$$('.mountlock').length")==3-j
            if j:
                price=ev(f'auxTypes[{j}].cost')
                money=ev('s.money')
                assert money>=price,(chapter,price,money)
                select('develop:'+str(j))
                assert ev(f"s.aux==={j}&&s.mounts[{j}]===1&&s.money==={money-price}")
                if j==1:
                    p.reload()
                    select('continue')
                    assert ev("scene==='hub'&&s.aux===1&&s.mounts[1]===1")
                    select('lab')
                    select('gunPage:2')
            if chapter==5: snap('aux-lab')
            select('gunPage:0')
            select('hub')
        ev("""()=>{
          act('pilot');
          for(let i of [0,1,3,2])while(s.pt&&s.skills[i]<10)act('spend:'+i+':1');
          act('hub');
          act('lab');
          const reserve=s.passed<2?360:s.passed<5?600:s.passed<8?860:0;
          while(s.guns[0]<7&&s.money>=price(0,s.guns[0])+reserve)act('buy:0');
          act('hub');act('hangar');
          for(let i of [3,1,0,2])if(s.parts[i]<7&&s.money>=price(i,s.parts[i])+reserve)act('buy:'+i);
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
        if chapter==7:
            tableau('lark')
            snap('lark')
        ev("draw(0)")
        action('skip')
        if ev('scene')=='story':
            assert ev('!!currentLine.options')
            action('choice:'+('1' if chapter==14 else '0'))
            action('skip')
        state('brief')
        ev('draw(0)')
        if chapter==0:
            p.keyboard.press('1')
            snap('brief')
            select('prepGun:1')
            assert ev("s.equipped===1&&s.aux===0")
            p.keyboard.press('q')
            assert ev('s.equipped===0')
        if chapter==2:
            select('prepGun:1')
            p.keyboard.press('z')
            assert ev('s.equipped===1&&s.aux===0')
            p.keyboard.press('x')
            p.keyboard.press('1')
            assert ev('s.equipped===0&&s.aux===1')
            assert ev("navButton.dataset.cmd==='launch'")
        if chapter==29:
            select('plan')
            select('device:3')
            select('close')
            assert ev('s.device===3')
        action('launch')
        state('fight')
        if chapter in [0,2,5,8]:
            assert ev('sortie.aux')==[0,2,5,8].index(chapter)
            assert ev("$$('.auxgun:disabled').length")==3-[0,2,5,8].index(chapter)
        if chapter==7:
            ev("""()=>{while(!sortie.lark?.ejected&&!sortie.done&&sortie.t<24)sortie.simulate(1/120);draw(0)}""")
            assert ev("sortie.items.some(v=>v.k==='chute')")
            snap('chute')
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
        if chapter in [1,4,7]:
            assert ev("!!$('.blueprint')")
            if chapter==1:snap('blueprint')
        if chapter==7: assert ev("s.airman==='rescue'||s.airman==='relay'")
        if chapter==2:
            snapshot=ev("[s.money,s.xp,s.lvl]")
            p.reload()
            select('continue')
            state('result')
            assert ev("[s.money,s.xp,s.lvl]")==snapshot
        action('collect')
        state('story')
        if chapter==0:
            assert ev("s.mailTrial!=null&&s.passed===1&&transcript.some(r=>r.scene==='depart')")
            tableau('ledger','自己签')
            snap('ledger')
            select('next')
            assert ev("currentLine.scene==='signed'")
            p.reload()
            select('continue')
            assert ev("currentLine.scene==='signed'")
            tableau('member')
            snap('member')
            tableau('cups','海鸥')
            snap('cups')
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
      if(traffic.length!==routes.length)fails.push('incomplete area brief');
      for(let i=0;i<routes.length;i++){
        brief(i);
        const box=$('.launch').getBoundingClientRect();
        if(box.bottom>innerHeight||['.intel','.escort-hint'].some(sel=>$(sel)?.getBoundingClientRect().bottom>box.top))fails.push(['overlap',i]);
        for(let k of ['.primary','.secondary']){
          if($$(k+' [aria-pressed=true]').length!==1)fails.push(['selection',i,k]);
          if($(k+' h3').scrollWidth>$(k+' h3').clientWidth)fails.push(['description',i,k]);
        }
        if($$('.weapon-pick').some(el=>el.scrollWidth>el.clientWidth||el.scrollHeight>el.clientHeight))fails.push(['overflow',i]);
        planFlight();
        const el=$('.window'),message=$('.contact').textContent;
        if(el.scrollHeight>el.clientHeight+1||message!==traffic[i][1])fails.push(['brief',i,el.scrollHeight]);
        closeOverlay();
      }
      for(let id=1;id<=7;id++){
        for(let i=0;i<tableTalk[id].length;i++){
          const rows=interlude(id,i);
          if(!i&&rows.length<6)fails.push('cabin'+id);
          if(rows.some(row=>!row.text||row.text.length>54||![0,id,-1].includes(row.id)))fails.push(['talk',id,i]);
        }
      }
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
          if(screenEl.innerText.includes('undefined'))fails.push('undefined brief '+i);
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
      for(let k of ['arc','clues','stats','device','echoes','swap','cover','night','edition','aux','promise','mailTrial'])delete old[k];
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
      const old=fresh();delete old.night;delete old.edition;old.dlg={kind:'opening',i:INTRO,page:16};write(SAVE,old);
    }""")
    p.reload()
    select('continue')
    assert ev("currentLine.scene==='roof'&&currentLine.text.includes('照片')&&s.night.length===4")
    print('V3.0 opening save migration OK',flush=True)
    ev("""()=>{
      const old=fresh();delete old.edition;delete old.aux;delete old.promise;
      old.dlg={kind:'meet',who:1,i:INTRO,page:9,answer:1};
      write(SAVE,old);
    }""")
    p.reload()
    select('continue')
    assert ev("record.answer===1&&currentLine.text.includes('屋顶')&&s.aux===0")
    select('skip')
    assert ev("scene==='board'&&s.night[1]===1&&s.promise==null")
    select('boardEnd')
    select('sail')
    assert ev("!s.intro&&scene==='hub'&&s.passed===0")
    print('V3.1 introduction save, optional boarding, OK',flush=True)
    assert ev("""()=>{
      for(const n of [0,1,2,4,5,7,8,18,30]){
        const old=fresh();delete old.mounts;old.passed=n;old.aux=3;old.edition=4;
        const v=upgradeSave(old);
        if(v.mounts.filter(Boolean).length!==[0,2,5,8].filter(x=>x<=n).length||v.aux!==(n>=8?3:0)||v.edition!==5)return false;
      }
      const old=fresh();old.edition=4;delete old.mounts;old.aux=3;old.dlg={kind:'opening',i:INTRO,page:123};write(SAVE,old);
      return true;
    }""")
    p.reload()
    select('continue')
    assert ev("s.aux===0&&currentLine.heading==='白灯仍亮'")
    print('V4.0 active flight inventory, new chapter anchors and migration OK',flush=True)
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
    assert mobile.evaluate("$$('.gunpick:disabled').length===6&&$('.move-touch').offsetWidth>0")
    mobile.locator('[data-cmd="prepGun:1"]').tap()
    mobile.locator('[data-cmd="launch"]').tap()
    assert mobile.evaluate("scene==='fight'&&sortie.intro&&sortie.weapon===1")
    assert mobile.evaluate("$$('.auxgun:disabled').length===3")
    mobile.evaluate("()=>{s.intro=false;s.passed=8;s.mounts.fill(1);brief(4,true)}")
    mobile.locator('[data-cmd="prepGun:7"]').tap()
    mobile.locator('[data-cmd="prepAux:3"]').tap()
    mobile.locator('[data-cmd="launch"]').tap()
    assert mobile.evaluate("sortie.weapon===7&&sortie.aux===3&&s.equipped===1&&s.aux===0")
    for i in [2,3,0,1]:
        mobile.locator(f'[data-cmd="aux:{i}"]').tap()
        assert mobile.evaluate('sortie.aux')==i
    mobile.locator('[data-cmd="gun:5"]').tap()
    assert mobile.evaluate("sortie.weapon===5&&sortie.aux===1")
    print('Portrait touch, rotation and legacy import OK',flush=True)
    print('Errors',errors[:3],flush=True)
    assert not errors,errors
    browser.close()
