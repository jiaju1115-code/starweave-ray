"""Play all star-song stages, then verify outfits and combined score backup."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
url=Path('release/starweave/小鳐织星.html').resolve().as_uri()
out=Path('output/starweave')
out.mkdir(parents=True,exist_ok=True)
stages=json.loads(Path('starweave/src/song.json').read_text('utf-8'))
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True)
    ctx=b.new_context(viewport={'width':1280,'height':720},has_touch=True,offline=True)
    page=ctx.new_page()
    page.set_default_timeout(5000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda e:errors.append(e.text[:160]) if e.type=='error' else None)
    page.on('request',lambda r:errors.append(r.url[:150]) if r.url.startswith('http') else None)
    page.goto(url)
    def act(k):
        scope='dialog[open] ' if page.locator('dialog[open]').count() else '#root '
        page.locator(scope+'[data-do="'+k+'"]').first.tap()
    def save():
        return page.evaluate("JSON.parse(localStorage.getItem('starweave.1'))")
    def snap(k,ms=300):
        page.wait_for_timeout(ms)
        page.screenshot(path=str(out/('song-'+str(k)+'.jpg')),quality=95)
    def merge(code):
        act('settings')
        act('records')
        page.locator('#records').fill(code)
        act('merge')
    def start(i):
        act('song')
        act('isle'+str(6+i//10))
        act('dive'+str(60+i))
    def move():
        act('hint')
        el=page.locator('.free.lit')
        rect=el.bounding_box()
        page.touchscreen.tap(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
    act('closet')
    act('wear1')
    assert not page.locator('[data-do="equip"]').count() and save()['skin']==0
    act('song')
    act('isle6')
    act('dive60')
    move()
    page.wait_for_timeout(680)
    move()
    page.wait_for_selector('dialog.success[open]')
    assert '桃花来信' in page.locator('.unlocked').inner_text()
    snap('unlock',820)
    act('reward')
    snap('outfit',760)
    page.reload()
    assert save()['skin']==1 and save()['tideBest'][60]==2
    start(20)
    move()
    assert page.locator('#caught').inner_text()=='1 / 1'
    assert save()['tideRoutes'][80]==[2]
    page.reload()
    start(20)
    assert '归港' in page.locator('#guide').inner_text()
    act('retry')
    act('settings')
    act('motion')
    act('home')
    start(0)
    for i,l in enumerate(stages):
        if i==10:page.set_viewport_size({'width':390,'height':844})
        if i==20:page.set_viewport_size({'width':320,'height':568})
        if i==30:page.set_viewport_size({'width':1280,'height':720})
        if i in [0,10,20,30,40,50,59]:snap(i+1)
        assert int(page.locator('#remaining').inner_text())==l['par']+2,i
        for _ in range(l['par']):move()
        page.wait_for_selector('dialog.success[open]')
        assert save()['tideBest'][60+i]==l['par'] and page.locator('dialog .dim').count()==0,i
        if i==0:assert not page.locator('.unlocked').count()
        if i%10==9:print('Cleared',i+1,flush=True)
        if i<59:act('dive'+str(61+i))
    act('song')
    assert '180 / 180' in page.locator('dialog').inner_text()
    act('home')
    page.reload()
    result=save()
    assert result['best']==[0]*120 and result['index']==0
    assert result['tideBest']==[0]*60+[l['par'] for l in stages]
    merge('SW1-'+'3'*120+'/T'+'3'*60)
    act('settings')
    act('records')
    full=page.locator('#records').input_value()
    assert len(full)==257 and full.endswith('/T'+'3'*120)
    act('settings')
    act('motion')
    act('close')
    act('closet')
    assert '720 / 720' in page.locator('header').inner_text()
    for i in range(9):
        act('wear'+str(i))
        act('equip')
        assert save()['skin']==i
    snap('gold')
    page.reload()
    assert save()['skin']==8
    start(59)
    snap('last')
    assert not errors,errors
    report=dict(offline=True,levels=len(stages),optimalMoves=sum(l['par'] for l in stages),stars=180,skins=9,errors=errors)
    (out/'song.json').write_text(json.dumps(report,indent=2))
    print(report)
    b.close()
