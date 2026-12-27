"""Drive only public controls in an isolated offline Edge context."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
out=Path('output/starweave')
out.mkdir(parents=True,exist_ok=True)
url=Path('release/starweave/小鳐织星.html').resolve().as_uri()
errors=[]
requests=[]
story=json.loads(Path('starweave/src/levels.json').read_text(encoding='utf8'))['story']
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True)
    ctx=b.new_context(viewport={'width':1180,'height':760},has_touch=True,offline=True)
    page=ctx.new_page()
    page.set_default_timeout(4000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda e:errors.append(e.text[:200]) if e.type=='error' else None)
    page.on('request',lambda r:requests.append(r.url[:100]) if r.url.startswith('http') else None)
    page.goto(url)
    def pos(query):
        box=page.locator(query).first.bounding_box()
        assert box,query
        x,y=box['x']+box['width']/2,box['y']+box['height']/2
        assert 0<x<page.viewport_size['width'] and 0<y<page.viewport_size['height'],(query,x,y)
        return x,y
    def press(query,touch=True):
        x,y=pos(query)
        if touch:page.touchscreen.tap(x,y)
        else:page.mouse.click(x,y)
    def act(name,touch=True):
        press(('dialog[open] ' if page.locator('dialog[open]').count() else '#root ')+'[data-do="'+name+'"]',touch)
    def status(key):
        return page.locator('#'+key).inner_text()
    def save():
        return page.evaluate("JSON.parse(localStorage.getItem('starweave.1'))")
    def snap(key):
        page.wait_for_timeout(160)
        page.screenshot(path=str(out/f'run-{key}.jpg'),quality=92)
    def settle():
        page.wait_for_selector('dialog[open].result')
        assert page.locator('dialog .score .dim').count()==0
        assert page.locator('dialog .score img').count()==3
    def complete(n):
        for j in range(n):
            act('hint')
            assert page.locator('.lit.free').count()==1, (j,status('guide'))
            press('.lit.free',j%2==0)
        settle()
    act('settings')
    page.wait_for_timeout(350)
    act('motion')
    act('audio')
    act('music')
    act('rules')
    snap('manual')
    act('settings')
    act('close')
    assert not save()['motion'] and not save()['audio'] and not save()['music']
    before=save()
    act('tides')
    act('trial')
    for i in range(60,120,10):
        act('try'+str(i))
        if i==60:assert page.locator('.key').count()==1 and page.locator('.lockedStar').count()>0
        if i==70:assert page.locator('.whirl').count()>0
        if i==80:
            assert page.locator('.awake').count()>0
            press('[data-node="2"]')
            assert page.locator('.asleep').count()>0
            snap('sleep')
            act('undo')
            assert page.locator('.awake').count()>0
        complete(story[i]['par'])
        act('trial')
        assert save()==before
    act('home')
    act('map')
    act('atlas')
    act('jump11')
    assert page.locator('.islet.locked').count()==10
    act('home')
    act('album')
    act('net12')
    assert save()['net']==0 and '虹光' in status('toast')
    act('home')
    act('start')
    page.mouse.move(*pos('.free'))
    page.mouse.down()
    page.mouse.move(20,290)
    page.mouse.up()
    assert status('remaining')=='3'
    press('.free',False)
    settle()
    act('advance')
    press('[data-node="2"]')
    assert status('caught')=='1 / 2'
    page.reload()
    act('start')
    assert status('caught')=='1 / 2' and status('remaining')=='3'
    page.keyboard.press('z')
    assert status('caught')=='0 / 2'
    for i in [2,0,1,2]:
        press('[data-node="'+str(i)+'"]')
    page.wait_for_selector('dialog[open].result')
    assert '还差' in page.locator('dialog h1').inner_text()
    act('undo')
    act('hint')
    assert page.locator('.lit.free').count()==1
    act('retry')
    page.keyboard.press('Escape')
    assert page.locator('dialog[open]').count()==1
    act('close')
    for i,l in enumerate(story[1:],1):
        assert status('remaining')==str(l['par']+2),(i,status('guide'))
        if i==10:
            press('[data-node="3"]')
            assert status('remaining')==str(l['par']+2) and '海胆' in status('guide')
        if i in (2,10,20,30,49,59,60,70,80,91,104,119):
            snap(i+1)
        if i==15:page.set_viewport_size({'width':390,'height':844})
        if i==32:page.set_viewport_size({'width':320,'height':568})
        if i==40:page.set_viewport_size({'width':1280,'height':720})
        if i==79:page.set_viewport_size({'width':390,'height':844})
        if i==99:page.set_viewport_size({'width':1280,'height':720})
        complete(l['par'])
        assert save()['best'][i]==l['par']
        if i%10==9:print('Cleared',i+1,flush=True)
        if i<len(story)-1:act('advance')
    snap('final')
    assert '360' in page.locator('dialog h1').inner_text()
    act('album')
    assert page.locator('.sealed').count()==0
    snap('album')
    act('vol0')
    assert page.locator('.sealed').count()==0
    act('card5')
    snap('memory')
    act('close')
    act('net5')
    act('vol1')
    act('card11')
    snap('card12')
    act('close')
    act('net11')
    assert save()['net']==11
    act('net12')
    act('home')
    act('daily')
    act('dailyPlay')
    assert page.locator('#spectrum').count()==1
    n=int(status('remaining'))-2
    complete(n)
    act('home')
    page.reload()
    progress=save()
    assert progress['dailyBest']==n and progress['net']==12
    assert progress['best']==[l['par'] for l in story]
    act('map')
    assert '360 / 360' in page.locator('header').inner_text()
    act('prev')
    act('next')
    snap('map')
    act('settings')
    act('records')
    code=page.locator('#records').input_value()
    assert code=='SW1-'+'-'.join(['3'*10]*(len(story)//10))
    page.locator('#records').fill('bad')
    act('merge')
    assert '格式不正确' in status('recordStatus')
    page.locator('#records').fill(code)
    act('merge')
    assert '360 / 360' in page.locator('header').inner_text()
    assert not requests and not errors,(requests,errors)
    ctx.close()
    b.close()
    report=dict(offline=True,story=len(story),stars=3*len(story),trials=6,optimalMoves=sum(l['par'] for l in story),dailySteps=n,errors=errors,webRequests=requests)
    (out/'journey.json').write_text(json.dumps(report,indent=2))
    print(report)
