"""Record the shipped offline game in an isolated Edge tab. No injected game state."""
from pathlib import Path
from base64 import b64decode
from playwright.sync_api import sync_playwright
from fractions import Fraction
import av
out=Path('output/starweave')
out.mkdir(exist_ok=True,parents=True)
page_url=Path('release/starweave/小鳐织星.html').resolve().as_uri()
w,h=1280,720
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True)
    ctx=b.new_context(offline=True,has_touch=True,viewport={'width':w,'height':h})
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_default_timeout(4000)
    page.goto(page_url)
    def action(k):
        scope='dialog[open] ' if page.locator('dialog[open]').count() else '#root '
        page.locator(scope+'[data-do="'+k+'"]').first.tap()
    def cast(i):
        page.locator('[data-node="'+str(i)+'"]').tap()
    def go(i):
        action('song')
        action('isle'+str(6+i//10))
        action('dive'+str(60+i))
    page.wait_for_timeout(460)
    session=ctx.new_cdp_session(page)
    shots=[]
    def receive(e):
        session.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})
        shots.append((e['metadata']['timestamp'],e['data']))
    session.on('Page.screencastFrame',receive)
    session.send('Page.startScreencast',{'format':'jpeg','quality':92,'maxWidth':w,'maxHeight':h,'everyNthFrame':1})
    page.wait_for_timeout(830)
    action('closet')
    page.wait_for_timeout(800)
    for s in (1,3,6,7,8):
        action('wear'+str(s))
        page.wait_for_timeout(810)
    action('home')
    go(0)
    page.wait_for_timeout(1100)
    cast(2)
    page.wait_for_timeout(950)
    cast(3)
    page.wait_for_selector('dialog.success[open]')
    page.wait_for_timeout(1510)
    action('reward')
    page.wait_for_timeout(1200)
    action('isle6')
    go(10)
    page.wait_for_timeout(1000)
    cast(2)
    page.wait_for_timeout(1080)
    cast(3)
    page.wait_for_selector('dialog.success[open]')
    page.wait_for_timeout(1190)
    action('isle7')
    go(59)
    page.wait_for_timeout(1070)
    for _ in range(10):
        action('hint')
        page.wait_for_timeout(235)
        page.locator('.lit.free').tap()
        page.wait_for_timeout(610)
    page.wait_for_selector('dialog.success[open]')
    page.wait_for_timeout(1750)
    session.send('Page.stopScreencast')
    b.close()
    assert not errors and shots,errors
shots.sort(key=lambda pair:pair[0])
codec=av.CodecContext.create('mjpeg','r')
dest=out/'星歌与衣橱-实机演示.mp4'
with av.open(str(dest),'w',options={'movflags':'+faststart'}) as f:
    stream=f.add_stream('libx264',rate=30)
    stream.width,stream.height=w,h
    stream.pix_fmt='yuv420p'
    stream.options={'crf':'18','preset':'veryfast'}
    pos=-1
    for when,s in shots:
        step=round((when-shots[0][0])*30)
        if step<=pos:continue
        frame=codec.decode(av.Packet(b64decode(s)))[0]
        frame.pict_type=0
        frame.pts=step
        frame.time_base=Fraction(1,30)
        for packet in stream.encode(frame):f.mux(packet)
        pos=step
    for packet in stream.encode():f.mux(packet)
print(len(shots),dest.stat().st_size, round(pos/30,2),'seconds')
with av.open(str(dest)) as f:
    frames=list((frame.pts,frame.width,frame.height) for frame in f.decode(video=0))
    assert len(frames)>100 and all((width,height)==(w,h) for _,width,height in frames)
    print('Decoded',len(frames),'frames')
