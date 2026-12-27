"""Exercise a 1.0 import, a partially played 1.1 puzzle, and the full-score reward."""
from pathlib import Path
from playwright.sync_api import sync_playwright

url=Path('release/starweave/小鳐织星.html').resolve().as_uri()
out=Path('output/starweave')
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True)
    ctx=b.new_context(offline=True,has_touch=True,viewport={'width':320,'height':568})
    page=ctx.new_page()
    page.set_default_timeout(5500)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('console',lambda event:errors.append(event.text[:200]) if event.type=='error' else None)
    page.goto(url)
    def act(key):
        scope='dialog[open] ' if page.locator('dialog[open]').count() else '#root '
        page.locator(scope+'[data-do="'+key+'"]').tap()
    def load(all_areas):
        act('settings')
        act('records')
        page.locator('#records').fill('SW1-'+'-'.join(['3333333333']*all_areas))
        act('merge')
    def record():
        return page.evaluate("JSON.parse(localStorage.getItem('starweave.1'))")
    def snapshot(name):
        page.wait_for_timeout(460)
        page.screenshot(path=str(out/(name+'.jpg')),quality=93)
    load(6)
    assert record()['index']==60
    act('start')
    page.locator('.lit.free').tap()
    assert page.locator('.lockedStar').count()==0
    assert record()['route']==[2]
    act('leave')
    act('home')
    before=record()
    act('tides')
    act('trial')
    act('try110')
    act('hint')
    page.locator('.lit.free').tap()
    act('leave')
    act('home')
    page.reload()
    assert record()==before
    act('start')
    assert page.locator('#caught').inner_text()=='1 / 2'
    act('leave')
    act('home')
    load(12)
    act('album')
    act('net12')
    assert record()['net']==12
    act('home')
    page.reload()
    act('start')
    assert page.locator('header h1').inner_text().startswith('第 120 关')
    snapshot('320-prism')
    page.set_viewport_size({'width':1280,'height':720})
    act('hint')
    snapshot('1280-prism')
    assert 'spectrum' in page.locator('#net .base').evaluate('(el)=>getComputedStyle(el).stroke')
    page.locator('.lit.free').tap()
    assert page.locator('.trail').count()==9
    page.wait_for_timeout(1000)
    assert page.locator('.trail').count()==0
    act('undo')
    act('settings')
    act('motion')
    act('close')
    act('hint')
    page.locator('.lit.free').tap()
    assert page.locator('.trail').count()==0
    assert not errors,errors
    print('Old SW1, in-progress trial isolation, reload and rainbow effects passed')
    b.close()
