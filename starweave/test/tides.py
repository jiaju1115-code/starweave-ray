"""Play the whole free-selection campaign through pointer input, with no test hooks."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
out=Path('output/starweave')
out.mkdir(parents=True,exist_ok=True)
src=Path('release/starweave/小鳐织星.html').resolve().as_uri()
extra=json.loads(Path('starweave/src/tides.json').read_text('utf-8'))
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True)
    ctx=b.new_context(viewport={'width':1280,'height':720},has_touch=True,offline=True)
    page=ctx.new_page()
    page.set_default_timeout(4200)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda e:errors.append(e.text[:150]) if e.type=='error' else None)
    page.on('request',lambda r:errors.append(r.url[:100]) if r.url.startswith('http') else None)
    page.goto(src)
    def act(k):
        scope='dialog[open] ' if page.locator('dialog[open]').count() else '#root '
        page.locator(scope+'[data-do="'+k+'"]').first.tap()
    def save():
        return page.evaluate("JSON.parse(localStorage.getItem('starweave.1'))")
    def shot(name):
        page.wait_for_timeout(310)
        page.screenshot(path=str(out/('tide-'+name+'.jpg')),quality=94)
    act('tides')
    shot('menu')
    act('isle0')
    shot('map')
    act('dive0')
    shot('mirror')
    act('leave')
    act('tides')
    act('isle1')
    act('dive10')
    shot('drift')
    page.locator('.lit.free').tap()
    shot('drift2')
    act('leave')
    act('tides')
    act('isle2')
    act('dive20')
    shot('gate')
    page.locator('.lit.free').tap()
    assert page.locator('.wake').count()>0 and page.locator('.curl path').count()==2
    page.wait_for_timeout(720)
    assert save()['tideRoutes'][20]==[2] and page.locator('.ray').get_attribute('data-node')=='3'
    assert page.locator('.ray').evaluate("e=>!e.style.translate&&!e.style.scale")
    page.reload()
    act('tides')
    act('isle2')
    act('dive20')
    assert page.locator('.ray').get_attribute('data-node')=='3'
    act('undo')
    page.locator('[data-node="2"]').tap()
    page.locator('[data-node="0"]').tap()
    page.wait_for_selector('dialog.result[open]')
    assert save()['tideBest'][20]==2
    act('retry')
    page.wait_for_timeout(1200)
    assert page.locator('.wake,.curl,.foam').count()==0
    act('settings')
    act('motion')
    act('close')
    act('leave')
    act('tides')
    act('isle0')
    act('dive0')
    for i,l in enumerate(extra):
        if i==10:page.set_viewport_size({'width':390,'height':844})
        if i==20:page.set_viewport_size({'width':320,'height':568})
        if i==30:page.set_viewport_size({'width':844,'height':390})
        if i==40:page.set_viewport_size({'width':1280,'height':720})
        if i==10:
            assert save()['tideRoutes'][10]==[2]
            act('retry')
        assert int(page.locator('#remaining').inner_text())==l['par']+2,i
        for j in range(l['par']):
            act('hint')
            if j==0 and i in (0,10,20,30,40,50,59):shot(str(i+1))
            el=page.locator('.lit.free')
            box=el.bounding_box()
            tap=page.touchscreen.tap if j%2 else page.mouse.click
            tap(box['x']+box['width']*.5,box['y']+box['height']*.5)
        page.wait_for_selector('dialog[open].result')
        assert save()['tideBest'][i]==l['par'] and page.locator('dialog .dim').count()==0,i
        if i%10==9:print('Cleared',i+1,flush=True)
        if i<59:act('dive'+str(i+1))
    shot('final')
    act('tides')
    assert '180 / 180' in page.locator('dialog').inner_text()
    act('home')
    page.reload()
    assert save()['best']==[0]*120 and save()['index']==0 and save()['route']==[]
    assert save()['tideBest']==[l['par'] for l in extra]+[0]*60
    act('settings')
    act('records')
    code=page.locator('#records').input_value()
    assert code=='SW1-/T'+'3'*60
    act('merge')
    assert not errors,errors
    report=dict(offline=True,levels=len(extra),optimalMoves=sum(l['par'] for l in extra),stars=180,errors=errors)
    (out/'tides.json').write_text(json.dumps(report,indent=2))
    print(report)
    b.close()
