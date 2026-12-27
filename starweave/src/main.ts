import {Reef,chapters,names,count,hasKey,isCurrent,type Level,type Point,type State} from './reef'
import {levels,challenge,read,write,today,unlocked,replay,exportRecords,mergeRecords} from './save'
import {effects,sound,media,icon,picture as img,paint} from './art'
import {starAt,flip,finished,nextNote} from './reef'
import {extra,collection} from './save'
import {skins} from './skins'
import {tides,tideNames} from './tides'
import {ocean,swim,manta} from './motion'
import {celebrate} from './celebrate'

const $=<T extends HTMLElement=HTMLElement>(q:string)=>document.querySelector<T>(q)!
const root=$('#root'), modal=$<HTMLDialogElement>('#modal'), toast=$('#toast')
const save=read(), audio=sound(save), burst=effects(save)
let page:'home'|'map'|'album'|'game'|'closet'='home'
let choice=0,newSkin=-1
let chapter=0, puzzle=0, reef:Reef, level:Level, history:State[]
let hint=-1, winTimer=0, toastTimer=0, guide='', closing=false, warned=false
let trial=false,volume=0
const lastIndex=levels.length-1
const samples=[60,70,80,90,100,110]
const state=()=>history[history.length-1]
const daily=()=>puzzle===-1
const tideIndex=()=>puzzle-levels.length
const voyage=()=>tideIndex()>=0
const sea=ocean(save)
const steps=()=>history.length-1
const medals=(l:Level,n:number)=>n?Math.max(1,3+l.par-n):0
const total=()=>save.best.reduce((sum,n,i)=>sum+medals(levels[i],n),0)
const perfect=()=>total()===levels.length*3
const earned=(i:number)=>!!save.best[i*10+9]
const colors=['#ffde76','#ff907e','#77ffce','#ff9de4','#77dcff','#b5acff','#ffb348','#adff77','#f1f5ff','#ff678f','#53fff6','#ef94ff']
const scores=(n:number)=>'<span class="score" aria-label="'+n+' 星">'+[0,1,2].map(i=>img('star',i<n?'':'dim')).join('')+'</span>'
const btn=(action:string,text:string,cl='blue',sym='')=>'<button class="'+cl+'" data-do="'+action+'">'+(sym?icon(sym):'')+text+'</button>'
const round=(id:string,sym:string,label:string)=>'<button class="round" data-do="'+id+'" aria-label="'+label+'" title="'+label+'">'+icon(sym)+'</button>'
const nav=(id:string,label:string)=>'<button data-do="'+id+'">'+img(id==='song'?'cup':id==='tides'?'current':id)+'<span>'+label+'</span></button>'
const heading=(name:string)=>'<h1>'+name+'</h1>'
const banner=(title:string,sub:string)=>'<header>'+round('home','back','回到首页')+'<div>'+heading(title)+'<small>'+sub+'</small></div>'+round('settings','gear','设置')+'</header>'
const dateName=()=>{const d=new Date(save.day*86400000);return (d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日'}
const desktop=(window as any).chrome?.webview
function notify(message:string) {
  clearTimeout(toastTimer)
  toast.textContent=message
  toast.hidden=false
  toastTimer=window.setTimeout(()=>toast.hidden=true,2600)
}
function persist(){
  if(!write(save)&&!warned){warned=true;notify('此窗口无法存档，进度仅保留到关闭前')}
}
function resetDaily() {
  const day=today()
  if(day!==save.day) {save.day=day; save.dailyBest=0; save.dailyRoute=[]}
}
function theme(){
  document.documentElement.style.setProperty('--wake',skins[save.skin].wake)
  document.body.classList.toggle('still',!save.motion)
  document.documentElement.style.setProperty('--thread',colors[save.net]??'#b7fbff')
  document.body.classList.toggle('prism',save.net===colors.length)
  sea.refresh()
}
function screen(id:typeof page,content:string,sea=0){
  clearTimeout(winTimer)
  closing=false
  page=id
  toast.hidden=true
  if(modal.open)modal.close()
  document.body.dataset.page=id
  document.body.dataset.sea=String(sea)
  document.body.classList.toggle('voyage',id==='game'&&voyage())
  const bg=$('#bg')
  if(id!=='home'){
    bg.style.setProperty('--bay','url("'+media['bay'+sea]+'")')
    bg.style.setProperty('--cove','url("'+media['cove'+sea]+'")')
  }
  if(save.motion)bg.animate([{opacity:.7},{opacity:1}],{duration:390})
  root.innerHTML=content
  paint(root)
}
function show(content:string,cl=''){
  modal.innerHTML=content
  modal.className=cl
  paint(modal)
  if(!modal.open)modal.showModal()
  modal.focus({preventScroll:true})
}
function home(){
  trial=false
  resetDaily()
  const i=save.index
  const resume=save.route.length?'继续冒险':save.best[lastIndex]?'重游星海':save.best[0]?'继续冒险':'开始冒险'
  screen('home','<button class="closetButton" data-do="closet"><canvas width="320" height="286"></canvas><span>小鳐衣橱<small>★ '+collection(save)+'</small></span></button><div class="corner">'+(desktop||document.fullscreenEnabled?round('full','full','切换全屏'):'')+round('settings','gear','设置')+'</div>'+
    '<main class="menu"><h1 class="sr">小鳐织星</h1>'+btn('start',resume,'gold start','play')+
    (save.best[0]||save.route.length?'<div class="current">第 '+(i+1)+' 关 · '+names[i]+'</div>':'')+
    '<nav>'+nav('map','海域地图')+nav('tides','奇潮探险')+nav('song','星歌新篇')+nav('daily','每日挑战')+nav('album','星海图册')+'</nav></main>')
  sea.attach($('.closetButton canvas'))
}
function equip(id:number){
  if(!skins[id]||skins[id].cost>collection(save))return
  save.skin=id;theme();persist()
}
function closet(id=save.skin){
  choice=id
  const points=collection(save),s=skins[id],need=s.cost-points
  const cards=skins.map((v,k)=>'<button class="suit" data-do="wear'+k+'" aria-pressed="'+(k===id)+'" style="--tone:'+v.base+'">'+
    '<canvas width="320" height="286"></canvas><span>'+v.name+'</span><small>'+(save.skin===k?'穿戴中':points>=v.cost?'已解锁':'★ '+v.cost)+'</small></button>').join('')
  screen('closet','<header>'+round('home','back','回到首页')+'<div>'+heading('小鳐衣橱')+'<small>★ '+points+' / 720　·　已解锁 '+skins.filter(s=>s.cost<=points).length+' / '+skins.length+'</small></div>'+round('home','close','关闭衣橱')+'</header>'+
    '<main class="fitting"><section style="--tone:'+s.wake+'"><div class="aura"><canvas width="320" height="286"></canvas></div><h2>'+s.name+'</h2>'+
    '<p>'+(need>0?'还差 '+need+' 颗星 · 可先试穿':'累计星星解锁，换装不扣星')+'</p>'+
    (need>0?btn('song','去星歌收星','gold'):btn('equip',save.skin===id?'穿戴中':'换上这套','gold',save.skin===id?'check':''))+
    '</section><div class="suits">'+cards+'</div></main>',s.sea)
  document.querySelectorAll<HTMLCanvasElement>('.suit canvas').forEach((node,k)=>manta(node.getContext('2d')!,1.4,0,0,0,k))
  const canvas=$<HTMLCanvasElement>('.aura canvas'),c=canvas.getContext('2d')!
  function frame(t:number){
    if(!canvas.isConnected)return
    manta(c,t*.001,0,.35*Math.sin(t*.0015),0,id)
    if(save.motion)requestAnimationFrame(frame)
  }
  frame(save.motion?performance.now():1400)
}
const tideStars=(from=0,to=60)=>save.tideBest.slice(from,to).reduce((v,n,i)=>v+medals(extra[from+i],n),0)
function expeditions(book=0){
  if(page!=='home')home()
  const start=book*6
  show(heading(book?'星歌新篇':'奇潮探险')+'<p>自由选关 · 独立存档 · '+tideStars(start*10,start*10+60)+' / 180 星</p><div class="samples">'+
    tides.slice(start,start+6).map(([area,mode],j)=>{const i=start+j;return '<button data-do="isle'+i+'">'+img('bay'+(i+12))+'<span>'+area+'<small>'+mode+'</small><small>★ '+tideStars(10*i,10*i+10)+' / 30</small></span></button>'}).join('')+'</div>'+
    '<div class="pair">'+(book?btn('tides','奇潮探险','glass'):btn('trial','远海试玩','glass'))+btn('home','回到首页','glass')+'</div>','trial expedition')
}
function island(i:number){
  chapter=i+12
  const from=i*10
  const rows=extra.slice(from,from+10).map((l,j)=>{
    const k=from+j,n=save.tideBest[k]
    return '<button class="islet '+(n?'passed':save.tideRoutes[k].length?'active':'')+'" data-do="dive'+k+'" aria-label="'+tideNames[k]+'"><b>'+(j+1)+'</b>'+scores(medals(l,n))+'</button>'
  }).join('')
  const book=i>=6?6:0,menu=book?'song':'tides',title=book?'星歌新篇':'奇潮探险'
  screen('map','<header>'+round(menu,'back',title)+'<div>'+heading(tides[i][0])+'<small>'+tides[i][1]+' · '+tideStars(from,from+10)+' / 30 星</small></div>'+round('settings','gear','设置')+'</header>'+
    '<main class="map"><button data-do="'+menu+'" class="scene">'+img('bay'+chapter)+'<div><small>'+title+' '+(i%6+1)+' / 6</small><h2>'+tides[i][1]+'</h2></div><span>切换海域 '+icon('next')+'</span></button>'+
    '<div class="chapter">'+round('isle'+(book+(i+5)%6),'prev','上一片海域')+'<strong>'+tides[i][2]+'</strong>'+round('isle'+(book+(i+1)%6),'next','下一片海域')+'</div><div class="islands">'+rows+'</div></main>',chapter)
}
function trials() {
  show(heading('远海初探')+'<p>任选一关试玩，保留主线进度。</p><div class="samples">'+
    samples.map((i,n)=>'<button data-do="try'+i+'">'+img('card'+(i/10))+'<span>'+chapters[i/10][0]+'<small>'+['星钥匙','回潮珠','瞌睡海胆','钥匙与回潮','海胆与回潮','星门试炼'][n]+'</small></span></button>').join('')+'</div>'+btn('home','回到首页','glass'),'trial')
}
function map(){
  const start=chapter*10
  const rows=Array.from({length:10},(_,j)=>{
    const i=j+start,lock=i>unlocked(save)
    return '<button class="islet '+(lock?'locked':!save.best[i]?'active':'passed')+'" data-do="go'+i+'" aria-label="第 '+(i+1)+' 关" '+(lock?'disabled':'')+'><b>'+(lock?icon('lock'):i+1)+'</b>'+scores(medals(levels[i],save.best[i]))+'</button>'
  }).join('')
  screen('map',banner('海域地图','已收集 '+total()+' / '+levels.length*3+' 颗星')+
    '<main class="map"><button data-do="atlas" class="scene">'+img('card'+chapter)+'<div><small>海域 '+(chapter+1)+' / '+chapters.length+'</small><h2>'+chapters[chapter][0]+'</h2></div>'+
    '<span>'+save.best.slice(start,start+10).filter(Boolean).length+' / 10<small>切换海域 '+icon('next')+'</small></span></button>'+
    '<div class="chapter">'+round('prev','prev','上一片海域')+'<strong>'+chapters[chapter][1]+'</strong>'+round('next','next','下一片海域')+'</div><div class="islands">'+rows+'</div></main>',chapter)
}
function atlas(){
  show(heading('选择海域')+'<div class="samples">'+chapters.map(([name],i)=>'<button data-do="jump'+i+'">'+img('card'+i)+'<span>'+name+'<small>第 '+(i*10+1)+'–'+(i*10+10)+' 关</small></span></button>').join('')+'</div>'+btn('close','返回','glass'),'atlas')
}
const memories=['阳光落在海床上。从今天起，小鳐有了一张会发光的网。','在沉船的船舷旁，小鳐悄悄给熟睡的海胆留了一盏灯。','最大的泡泡升到了水面，装着整片海的倒影。','两颗走散的星星，终于又牵起了手。','水母提着灯前来送行。一条水晶小径通向海面。','小鳐跃出海面，把收集来的星光织进了夜空。',
  '水巷里，最后一盏灯也亮了。灯下的金鱼把一枚星钥匙交给小鳐。',
  '小海马拉住一根飘带。转了一圈，小鳐又回到了它身边。',
  '海胆们闭上眼睛，月亮就悄悄落进了水母的摇篮里。',
  '风铃挨个响起来。小鳐游到尽头，听见有人在远处和它唱歌。',
  '白鲸唱完了最后一个音。它抬起胸鳍，指向天池上的金环。',
  '穿过星门，小鳐看见了晴沙湾。原来，十二片海的灯火连起来，正好是回家的路。']
function album(n=volume){
  volume=n
  const first=n*6
  const cards=chapters.slice(first,first+6).map(([name],j)=>{
    const i=first+j
    return '<button class="postcard '+(earned(i)?'':'sealed')+'" data-do="card'+i+'">'+img('card'+i)+'<span>'+name+'　'+(earned(i)?icon('check'):icon('lock')+' 第 '+(10*i+10)+' 关')+'</span></button>'
  }).join('')
  const palette=colors.slice(first,first+6).map((c,j)=>{
    const i=first+j
    return '<button class="swatch" style="--c:'+c+'" title="'+chapters[i][2]+'" aria-label="'+chapters[i][2]+'" data-do="net'+i+'" aria-pressed="'+(i===save.net)+'">'+(save.net===i?icon('check'):i&&!earned(i-1)?icon('lock'):'')+'</button>'
  }).join('')
  const rainbow='<button class="swatch rainbow" title="虹光 · 集齐 360 星" aria-label="虹光星网，集齐 360 星解锁" data-do="net12" aria-pressed="'+(save.net===colors.length)+'">'+
    (save.net===colors.length?icon('check'):perfect()?img('star'):icon('lock'))+'</button>'
  screen('album',banner('星海图册','明信片 '+chapters.filter((_,i)=>earned(i)).length+' / '+chapters.length)+
    '<div class="volumes">'+btn('vol0','上卷 · 浅海',n?'glass':'gold')+btn('vol1','下卷 · 远海',n?'gold':'glass')+'</div>'+
    '<main class="album">'+cards+'</main><div class="threads"><strong>星网颜色</strong>'+palette+rainbow+'</div>',n?8:0)
}
function postcard(i:number){
  if(!earned(i)){notify('通过第 '+(i*10+10)+' 关，解锁这张明信片');return}

  show(img('card'+i,'art')+heading(chapters[i][0])+'<p>'+memories[i]+'</p>'+btn('close','收好明信片','gold'),'memory')
}
function settings(){
  const play=page==='game'
  const toggle=(id:'music'|'audio'|'motion',label:string)=>'<button class="switch" role="switch" aria-checked="'+save[id]+'" data-do="'+id+'">'+label+'<i></i></button>'
  show(heading(play?'休息一下':'游戏设置')+'<div class="toggles">'+toggle('music','海底音乐')+toggle('audio','游戏音效')+toggle('motion','动态效果')+'</div>'+
    '<div class="pair">'+btn('rules','玩法','glass','book')+(play?btn('home','首页','glass','home'):btn('info','关于','glass','tip'))+'</div>'+
    (play?'':btn('records','冒险成绩备份','glass'))+btn('close',play?'继续游戏':'完成','gold'))
}
function records(){
  const value=save.best[0]||save.tideBest.some(Boolean)?exportRecords(save):''
  show(heading('冒险成绩备份')+'<p>主线、奇潮和星歌的星级均可合并。每关保留较高星级，皮肤随星数解锁。</p>'+
    '<textarea spellcheck="false" id="records" aria-label="冒险成绩" placeholder="通关后可复制成绩，也可以在这里粘贴已有备份" maxlength="320">'+value+'</textarea>'+
    '<small id="recordStatus" role="status">不含每日挑战、设置和未完成的关卡</small>'+
    '<div class="pair">'+btn('copy','复制','glass')+btn('merge','合并成绩','glass')+'</div>'+btn('settings','返回','gold'))
}
async function copyRecords(){
  const field=$<HTMLTextAreaElement>('#records')
  if(!field.value.trim()){$('#recordStatus').textContent='还没有可复制的成绩';return}
  field.focus()
  field.select()
  try {
    await navigator.clipboard.writeText(field.value)
    $('#recordStatus').textContent='已复制，请将备份文字保存到安全的位置'
  } catch {
    if(modal.open&&field.isConnected)$('#recordStatus').textContent='已选中，请手动复制'
  }
}
function rules(){
  if(page==='game'&&tideIndex()>=60){
    show(heading('星歌指南')+'<div class="manual">'+[
      ['pearl','点一颗空闲珍珠织网，按住看范围。发亮的边会留下来。'],
      ['star','从 1 开始依次收编号星。每网最多收一颗编号星。普通星不限。'],
      ['medusa','网到一盏灯就会改变它的亮灭。所有灯都要亮着，预览时红圈表示会熄灭。'],
      ['cup','有旗帜时，收齐目标后还要让小鳐停在旗帜处。最后一网可以同时完成两件事。'],
      ['current','有泡泡的星要网两次。避开海胆，可空网换位。']
    ].map(([a,t])=>'<div>'+img(a)+'<span>'+t+'</span></div>').join('')+'</div>'+btn('settings','我知道了','gold'),'guide')
    return
  }
  if(page==='game'&&voyage()){
    show(heading('奇潮指南')+'<div class="manual">'+[
      ['pearl','点空闲珍珠织成三角网。按住看范围，滑开取消。'],
      ['star','金网收金星，青色倒影只收蓝星。只有金网会被海胆挡住。'],
      ['current','带彗尾的星每步在两点间往返。先收星，再移动。空网也能让它换位。'],
      ['album','点粉贝先在原处织网，再从另一枚粉贝出现。若另一端是小鳐的起点，就停在点选处。'],
      ['medusa','带泡泡的星要网两次。提示会从当前局面计算最短路线。']
    ].map(([a,t])=>'<div>'+img(a)+'<span>'+t+'</span></div>').join('')+'</div>'+btn('settings','我知道了','gold'),'guide')
    return
  }
  show(heading('织网指南')+'<div class="manual">'+[
    ['pearl','点一颗空闲珍珠，与亮线织成三角网。普通珍珠会留住最新的两个落点。'],
    ['star','星星中心落在网中或边上就能收集。最少步数通关得三星，每多一步少一星。'],
    ['thorn','网到海胆会被弹回，不消耗步数。可以空网换位置。'],
    ['medusa','带泡泡的星先破泡再收集。粉线连接的两颗星必须同时入网。'],
    ['key','星钥匙也算一颗星。先收钥匙，下一网才能收走蓝色锁星。'],
    ['current','点有漩涡的回潮珠，会留下旧珍珠这一端。预览中的亮边就是下一步的底边。'],
    ['sleep','酣梦谷起，带月亮标记的海胆每步睡醒交替。戴睡帽时可以放心网住它。']
  ].map(([art,label])=>'<div>'+img(art)+'<span>'+label+'</span></div>').join('')+'</div><p>按住珍珠预览，滑开取消。可随时撤销或提示。</p>'+btn('settings','我知道了','gold'),'guide')
}
function dailyIntro(){
  resetDaily()
  const l=challenge(save.day)
  show(img('daily','badge')+heading('每日挑战')+'<p>'+dateName()+'　·　最少 '+l.par+' 步</p><p>'+(l.twins?'双星要一起网住。':'')+(l.thorns.length?'避开海胆。':'')+(l.shells?'泡泡星要网两次。':'')+'</p>'+
  (save.dailyBest?scores(medals(l,save.dailyBest))+'<p>今日最佳 '+save.dailyBest+' 步</p>':'')+
  btn('dailyPlay',save.dailyRoute.length?'继续挑战':save.dailyBest?'再次挑战':'开始挑战','gold')+btn('close','返回','plain'))
}

function start(i:number,restore=false,practice=false) {
  if(practice?!samples.includes(i):i>=levels.length?i>=levels.length+extra.length:i>unlocked(save))return
  trial=practice
  hint=-1
  puzzle=i
  if(daily())resetDaily()
  chapter=daily()?5:Math.floor(i/10)
  level=daily()?challenge(save.day):voyage()?extra[tideIndex()]:levels[i]
  reef=new Reef(level)
  history=replay(level,restore?(daily()?save.dailyRoute:voyage()?save.tideRoutes[tideIndex()]:save.route):[])
  if(!daily()&&!trial&&!voyage())save.index=i
  remember()
  const title=daily()?'每日挑战':voyage()?tides[chapter-12][0]+' '+(i%10+1)+' · '+tideNames[tideIndex()]:(trial?'试玩':'第 '+(i+1)+' 关')+' · '+names[i]
  screen('game','<header>'+round('leave','back','离开关卡')+'<div class="ribbon">'+heading(title)+'</div>'+round('settings','pause','暂停')+'</header>'+
    '<main class="playfield"><div class="hud"><span>'+img('star')+'<b id="caught"></b></span><span>剩余 <b id="remaining"></b> 步</span><span class="par">三星 '+level.par+' 步</span></div>'+
    '<div class="basin"><div id="board" role="group" aria-label="织星海域"><div id="net"></div><div id="things"></div><div id="nodes"></div></div></div>'+
    '<div id="guide" role="status"></div></main><footer>'+btn('undo','撤销','blue','undo')+btn('retry','重来','blue','again')+btn('hint','提示','blue','tip')+'</footer>',chapter)
  renderBoard()
}
function remember(){
  if(trial)return
  const path=history.length>level.par+2||finished(level,state())?[]:history.slice(1).map(s=>s.via??s.b)
  if(daily())save.dailyRoute=path
  else if(voyage())save.tideRoutes[tideIndex()]=path
  else save.route=path
  persist()
}
const pos=([x,y]:Point)=>'left:'+x/3.6+'%;top:'+y/3.6+'%'
function note(){
  if(tideIndex()>=60){
    if(!state().left)return '目标已齐，停在小旗处归港'
    if(!steps())return tides[chapter-12][2]
    const note=nextNote(level,state())
    if(note)return '下一颗编号星是 '+(1+Math.log2(note))+(level.lamps?'，留意灯的亮灭':'，每网只收一个编号')
    if(level.lamps)return '灯要全部亮起，红圈表示将熄灭'
    if(level.dock!==undefined)return '收齐目标后，落在小旗处'
  }
  if(voyage()){
    if(!steps())return tides[chapter-12][2]
    if(level.drift&&state().left&1)return '下一步流星会移到虚圈处'
    if(level.mirror!&state().left)return '青色倒影只收蓝星，金网避开海胆'
    if(level.gates)return '点粉贝后看亮线，预判传送落点'
  }
  if(!daily()&&puzzle===0)return '点上方的珍珠，把星星网进三角里'
  if(!daily()&&puzzle===1)return steps()?'亮线跟着小鳐移动，接着网下一颗星':'先点左上角的珍珠，看看亮线怎么移动'
  if(!daily()&&puzzle===2)return '一张网能同时兜住好几颗星'
  if(puzzle===70&&!steps())return '点左上回潮珠，亮线会留住左下角'
  if(puzzle===80&&!steps())return '先绕开海胆走一步，它就会睡着'
  if(hasKey(level,state())&&level.pulse)return state().asleep?'趁海胆睡着找钥匙，下一网解锁':'避开醒着的海胆，先收星钥匙'
  if(hasKey(level,state()))return '先收星钥匙，下一网才能收锁星'
  if(level.pulse)return state().asleep?'海胆睡着了，这一网可以穿过它':'海胆醒着，走一步它就会睡着'
  if(level.currents&&!steps())return '点回潮珠，留下原来那颗亮珠'
  if(steps()===level.par+1)return '还剩最后一步，试试按住预览'
  if(level.twins&&(state().left&3))return '用同一张网兜住粉线两端的星星'
  if(state().shells)return '先网破泡泡，再网一次收星'
  if(level.thorns.length)return '避开海胆，按住珍珠可以预览'
  return '按住珍珠预览，滑开取消'
}
function renderBoard(){
  const s=state()
  guide=note()
  $('#caught').textContent=(level.stars.length-count(s.left))+' / '+level.stars.length
  $('#remaining').textContent=String(level.par+2-steps())
  $('#remaining').classList.toggle('red',steps()>level.par)
  $<HTMLButtonElement>('[data-do=undo]').disabled=steps()===0
  $('#things').innerHTML=level.stars.map((_,i)=>{
    const p=starAt(level,s,i)
    if(level.lamps!&1<<i)return '<div class="target lantern '+(s.left&1<<i?'off':'on')+'" style="'+pos(p)+'" id="star'+i+'"><i></i></div>'
    if(!(s.left&1<<i))return ''
    if(i<(level.notes??0))return '<div class="target numbered '+(nextNote(level,s)===1<<i?'now':'')+'" style="'+pos(p)+'" id="star'+i+'">'+img('star')+'<b>'+(i+1)+'</b></div>'
    const kind=hasKey(level,s)?(i===level.stars.length-1?'key':level.locks!&1<<i?'lockedStar':'star'):'star'
    const cl=level.mirror!&1<<i?' cyan':level.drift&&!i?' comet':''
    return '<div class="target '+kind+cl+' '+(s.shells&1<<i?'bubble ':'')+(level.twins&&i<2?'twin':'')+'" style="'+pos(p)+';--delay:-'+i*.7+'s" id="star'+i+'">'+img(kind)+'</div>'
  }).join('')+level.thorns.map((p,i)=>'<div class="target thorn '+(level.pulse?(s.asleep?'asleep':'awake'):'')+'" id="thorn'+i+'" style="'+pos(p)+'">'+img(s.asleep?'sleep':'thorn')+'</div>').join('')
  $('#nodes').innerHTML=level.points.map((p,i)=>{
    const on=i===s.b,old=i===s.a
    const tide=isCurrent(level,i),gate=level.gates?.includes(i)
    return '<button aria-label="'+(gate?'传送贝 ':tide?'回潮珠 ':'珍珠 ')+(i+1)+(on?' 小鳐':old?' 已连接':'')+'" class="node '+(on?'ray':old?'older':'free')+(tide&&!on?' whirl':'')+(gate?' gate':'')+'" data-node="'+i+'" style="'+pos(p)+'" '+(on||old?'disabled':'')+'>'+(on?'<canvas width="320" height="286"></canvas>':img(gate?'album':tide?'current':'pearl'))+'</button>'
  }).join('')
  if(level.dock!==undefined){
    const spot=level.points[level.dock]
    $('#things').insertAdjacentHTML('beforeend','<div class="target harbor '+(spot[1]<85?'low':'')+'" style="'+pos(spot)+'"><i></i></div>')
  }
  paint($('#board'))
  sea.attach($('.ray canvas'))
  if(!steps()&&[0,1,60,70,80,120,130,140,180,190,200].includes(puzzle))hint=reef.solve()?.[0]??-1
  preview()
}
function preview(index=hint){
  if(page!=='game'||closing)return
  const s=state(),pts=level.points,a=pts[s.a],b=pts[s.b]
  const net=reef.cast(s,index),c=pts[index]
  const line=(u:Point,v:Point,cl:string)=>'<line x1="'+u[0]+'" y1="'+u[1]+'" x2="'+v[0]+'" y2="'+v[1]+'" class="'+cl+'"/>'
  let chain=level.twins&&s.left&3?line(level.stars[0],level.stars[1],'pairLine'):''
  if(level.mirror){
    chain+=line([180,14],[180,346],'axis')+line(flip(a),flip(b),'twinBase')
    if(net)chain+='<polygon points="'+[flip(a),flip(b),flip(c)].join(' ')+'" class="reflected"/>'
  }
  if(level.drift&&s.left&1){
    const q=s.high?level.stars[0]:level.drift
    chain+=line(starAt(level,s,0),q,'orbit')+'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="14" class="orbit"/>'
  }
  if(net?.next.via!==undefined)chain+=line(c,pts[net.next.b],'jump')
  const spectrum=save.net===colors.length?'<linearGradient id="spectrum" gradientUnits="userSpaceOnUse" x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'">'+
    ['#ff9dd5','#ffd367','#faffae','#7affc7','#72ebff','#c5a5ff','#ff9dd5'].map((v,i)=>'<stop stop-color="'+v+'" offset="'+i/6+'"/>').join('')+'</linearGradient>':''
  let message=guide
  if(net){
    if(net.blocked)message=level.pulse?'海胆还醒着，换颗珍珠让它睡着':'这里有海胆，换一颗珍珠吧'
    else if(index!==hint){
      const news=[net.caught?'收星 × '+count(net.caught):'',net.popped?'破泡 × '+count(net.popped):'']
      if(level.lamps){
        const lit=net.caught&level.lamps
        if(lit)news[0]=(net.caught&~level.lamps?'收星 · ':'')+'亮灯 × '+count(lit)
        if(net.dimmed)news.push('熄灭 × '+count(net.dimmed))
      }
      if(level.dock===index)news.push(finished(level,net.next)?'归港成功':'到达小旗')
      if(net.next.via!==undefined)news.push('穿过传送贝')
      if(hasKey(level,s)&&!hasKey(level,net.next))news.push('解除星锁')
      else if(net.single)news.push('双星未成对')
      else if(isCurrent(level,index))news.push('留住旧珠')
      message=news.filter(Boolean).join(' · ')||'空网移位'
    }
  }
  $('#net').innerHTML='<svg preserveAspectRatio="none" viewBox="0 0 360 360" class="'+(net?.blocked?'danger':'')+'"><defs>'+spectrum+'<pattern id="mesh" width="15" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0H15V15" fill="none" stroke="var(--thread)" stroke-width="1.3"/></pattern></defs>'+
  (net?'<polygon points="'+[a,b,c].join(' ')+'" class="netFill"/><polygon points="'+[a,b,c].join(' ')+'" fill="url(#mesh)" opacity=".36"/>'+line(b,c,'planned')+line(c,a,'planned')+(net.blocked?'':line(pts[net.next.a],pts[net.next.b],'retained')):'')+chain+line(a,b,'base')+line(a,b,'spark')+'</svg>'
  $('#guide').textContent=message
  $('#guide').classList.toggle('warn',!!net?.blocked)
  document.querySelectorAll<HTMLElement>('.node').forEach(el=>el.classList.toggle('lit',Number(el.dataset.node)===index))
  level.stars.forEach((_,i)=>$('#star'+i)?.classList.toggle('in',!!(net&&(net.caught|net.popped)&(1<<i))))
  if(level.lamps)level.stars.forEach((_,i)=>$('#star'+i)?.classList.toggle('willDim',!!((net?.dimmed??0)&1<<i)))
  level.thorns.forEach((_,i)=>$('#thorn'+i).classList.toggle('in',!!(net&&net.blocked&(1<<i))))
}
function cast(i:number) {
  if(page!=='game'||modal.open||closing)return
  const hit=reef.cast(state(),i)
  if(!hit)return
  if(hit.blocked){
    preview(i)
    audio.play('pop',.56)
    if(save.motion)$('#board').animate([{translate:'0'},{translate:'-6px'},{translate:'6px'},{translate:'0'}],{duration:210})
    return
  }
  const board=$('#board')
  const rect=board.getBoundingClientRect()
  const [x,y]=level.points[state().b],[nx,ny]=level.points[i]
  const opening=hasKey(level,state())&&!hasKey(level,hit.next)
  preview(i)
  if(save.motion){
    const echo=$('#net').cloneNode(true) as HTMLElement
    echo.removeAttribute('id')
    echo.querySelector('defs')?.remove()
    echo.className='echo'
    board.prepend(echo)
    echo.animate([{opacity:1},{opacity:0}],{duration:480,fill:'forwards'}).onfinish=()=>echo.remove()
  }
  const previous=state()
  history.push(hit.next)
  hint=-1
  remember()
  renderBoard()
  const px=(v:number)=>v*rect.width/360
  const py=(v:number)=>v*rect.height/360
  if(isCurrent(level,i))burst(rect.left+px(nx),rect.top+py(ny),18,'#6affca')
  if(save.motion&&save.net===colors.length){
    for(let j=1;j<10;j++){
      const t=j/10, spark=document.createElement('i')
      spark.style.cssText='left:'+px(x+t*(nx-x))+'px;top:'+py(y+t*(ny-y))+'px;background:'+colors[j]
      spark.className='trail'
      board.append(spark)
      spark.animate([{opacity:0,scale:0},{opacity:1,scale:1,offset:.2},{opacity:0,scale:.28,translate:'0 -1.45em',rotate:'120deg'}],{fill:'both',duration:480,delay:j*22}).onfinish=()=>spark.remove()
    }
  }
  if(save.motion){
    const [ex,ey]=level.points[hit.next.b]
    swim(sea,$('.ray'),[px(x-ex),py(y-ey)],[px(nx-ex),py(ny-ey)])
    if(level.drift&&hit.next.left&1){
      const [u,v]=starAt(level,previous,0),[w,z]=starAt(level,hit.next,0)
      $('#star0').animate([{translate:px(u-w)+'px '+py(v-z)+'px'},{translate:'0 0'}],{duration:410,easing:'ease-in-out'})
    }
  }
  level.stars.forEach((_,j)=>{
    const [u,v]=starAt(level,previous,j)
    if(opening&&level.locks!&1<<j){
      burst(rect.left+px(u),rect.top+py(v),19,'#96faff')
      if(save.motion)$('#star'+j)?.animate([{scale:1.48,filter:'brightness(2)'},{scale:1,filter:'none'}],{duration:660})
    }
    if((hit.caught|hit.popped)&(1<<j)){
      const sx=rect.left+px(u),sy=rect.top+py(v)
      burst(sx,sy,14,hit.popped&1<<j?'#83fff7':'#ffd84e')
      if(hit.caught&1<<j && save.motion && !(level.lamps!&1<<j)) {
        const end=$('.hud img').getBoundingClientRect()
        const fly=new Image()
        fly.src=media.star
        fly.className='fly'
        if(level.mirror!&1<<j)fly.style.filter='hue-rotate(146deg) saturate(1.45)'
        fly.style.cssText='left:'+sx+'px;top:'+sy+'px;width:'+Math.min(px(38),py(38))+'px'
        document.body.append(fly)
        fly.animate([{transform:'scale(1)'},{transform:'translate('+(end.x+end.width/2-sx)+'px,'+(end.y+end.height/2-sy)+'px) scale(.42) rotate(155deg)'}],{duration:470,easing:'cubic-bezier(.54,0,.8,.4)'}).onfinish=()=>fly.remove()
      }
    }
  })
  audio.play(hit.caught?'chime':'pop',hit.popped?1.3:1+Math.min(3,steps())*.07)
  if(opening)$('#guide').textContent='星锁打开了！现在可以收星'
  else if(hit.popped)$('#guide').textContent='泡泡破了！再网一次就能收星'
  if(finished(level,hit.next) || steps()===level.par+2){
    closing=true
    const win=finished(level,hit.next)
    const before=collection(save)
    newSkin=-1
    const wasPerfect=perfect()
    if(win&&!trial){
      if(daily())save.dailyBest=Math.min(save.dailyBest||Infinity,steps())
      else if(voyage())save.tideBest[tideIndex()]=Math.min(save.tideBest[tideIndex()]||Infinity,steps())
      else {
        save.best[puzzle]=Math.min(save.best[puzzle]||Infinity,steps())
        save.index=unlocked(save)
      }
      const after=collection(save)
      newSkin=skins.findIndex(v=>v.cost>before&&v.cost<=after)
      persist()
    }
    $('#guide').textContent=win?(level.dock!==undefined?'满载归港！':'星星收齐啦！'):'这张网还差一点'
    winTimer=window.setTimeout(()=>result(win,!wasPerfect&&perfect()),save.motion?640:120)
  }
}
function result(win:boolean,allStars:boolean){
  const last=puzzle===lastIndex, end=!daily()&&puzzle%10===9
  const n=medals(level,steps())
  audio.play(win?'finish':'pop',win?1:.66)
  const reveal=(content:string)=>{
    const unlock=newSkin<0?'':'<button class="unlocked" data-do="reward">新皮肤 · '+skins[newSkin].name+'　立即换上</button>'
    show('<div class="stage">'+img('bay'+chapter)+'<canvas width="760" height="310"></canvas></div>'+content+unlock,'result success')
    celebrate($('.stage canvas'),save,n,end)
  }
  if(win&&voyage()){
    const k=tideIndex(),i=chapter-12,stars=tideStars(i*10,i*10+10)
    const book=k>=60?60:0
    reveal(heading(tideStars(book,book+60)===180?(book?'星歌全满星':'奇潮全满星'):stars===30?'这片海满星了':n===3?'完美收星':'收星成功')+scores(n)+
      '<p>'+steps()+' 步完成 · '+tides[i][0]+' '+stars+' / 30 星</p>'+
      (k%60===59?btn(book?'song':'tides',book?'星歌新篇':'奇潮探险','gold'):btn('dive'+(k+1),end?'前往'+tides[i+1][0]:'下一关','gold'))+
      '<div class="pair">'+btn('retry','再玩一次','glass')+btn('isle'+i,'选择关卡','glass')+'</div>')
    return
  }
  if(win){
    const title=allStars?'集齐了 360 颗星':trial?'试玩完成':last?'星海织成了':end?'海域探索完成':daily()?'挑战完成':n===3?'完美收星':'收星成功'
    const reward=allStars?'<p class="prize">「虹光」星网已解锁，去图册换上吧！</p>':end?'<p>已解锁「'+chapters[chapter][0]+'」明信片'+(last?'':'和「'+chapters[chapter+1][2]+'」星网')+'</p>':''
    const albumLink=last||allStars
    reveal(heading(title)+scores(n)+
      '<p>用了 '+steps()+' 步　·　最少 '+level.par+' 步</p>'+reward+
      btn(trial?'trial':albumLink?'album':daily()?'home':'advance',trial?'再选一片海域':albumLink?'查看图册':daily()?'回到首页':'下一关','gold')+
      '<div class="pair">'+btn('retry','再玩一次','glass')+(trial?btn('home','回到首页','glass'):btn('map','海域地图','glass'))+'</div>')
  }else show(img('medusa','badge')+heading(!state().left?'还没到港':(state().left&(level.lamps??0))?'灯火还未齐':'还差 '+count(state().left)+' 颗星')+
    '<p>步数用完了。可以退回上一步，重新选一颗珍珠。</p>'+btn('undo','退回一步','gold','undo')+
    '<div class="pair">'+btn('retry','重来','glass')+btn('home','首页','glass')+'</div>','result')
}
function undo(){
  if(steps()===0)return
  if(modal.open)modal.close()
  history.pop()
  closing=false
  hint=-1
  remember()
  renderBoard()
}
function suggest(){
  const path=reef.solve(state(),level.par+2-steps())
  if(path?.length){
    hint=path[0]
    guide='试试发光的珍珠，最少还需 '+path.length+' 步'
    preview()
  }else {
    let n=1
    while(n<steps()&&!reef.solve(history[steps()-n],level.par+2-steps()+n))n++
    guide='剩余步数不够，先撤销 '+n+' 步再试试'
    hint=-1
    preview()
  }
}
function fullscreen(){
  if(desktop)desktop.postMessage('fullscreen')
  else if(document.fullscreenElement)void document.exitFullscreen()
  else document.documentElement.requestFullscreen?.().catch(()=>notify('此窗口暂不支持全屏'))
}
function action(id:string){
  if(closing&&!modal.open)return
  audio.play('pop',id==='undo'?.82:1)
  switch(id) {
    case 'start':start(save.index,true);break
    case 'home':home();break
    case 'trial':if(page!=='home')home();trials();break
    case 'tides':expeditions();break
    case 'song':expeditions(1);break
    case 'closet':closet();break
    case 'equip':equip(choice);closet();break
    case 'reward':
      if(newSkin>0){
        equip(newSkin)
        const el=$<HTMLButtonElement>('.unlocked')
        el.textContent='已换上「'+skins[newSkin].name+'」'
        el.disabled=true
        celebrate($('.stage canvas'),save,medals(level,steps()),true)
      }
      break
    case 'leave':if(trial){home();trials()}else if(daily())home();else if(voyage())island(chapter-12);else map();break
    case 'settings':settings();break
    case 'records':records();break
    case 'copy':void copyRecords();break
    case 'merge':
      if(mergeRecords(save,$<HTMLTextAreaElement>('#records').value)){
        persist()
        if(page==='home')home()
        else if(page==='map'&&chapter>=12)island(chapter-12)
        else if(page==='map'){chapter=Math.floor(save.index/10);map()}
        else album()
        notify(warned?'已合并，本窗口无法保存':'已合并成绩，共 '+collection(save)+' 颗星')
      }else $('#recordStatus').textContent='格式不正确，请粘贴以 SW1 开头的完整文字'
      break
    case 'full':fullscreen();break
    case 'rules':rules();break
    case 'info':show(img('ray','badge')+heading('小鳐织星')+'<p>独立单机版 · 1.3.0</p><p>进度只保存在本机当前应用或浏览器。无需联网，没有广告和内购。</p><p>图像与声音使用生成式工具辅助创作。</p>'+btn('settings','返回','gold'));break
    case 'close':modal.close();break
    case 'music':case 'audio':case 'motion':
      save[id]=!save[id];theme();persist();audio.sync()
      $('[data-do="'+id+'"]').setAttribute('aria-checked',String(save[id]));break
    case 'map':chapter=Math.floor((page==='game'&&!daily()?puzzle:save.index)/10);map();break
    case 'prev':case 'next':chapter=(chapter+chapters.length+(id==='next'?1:-1))%chapters.length;map();break
    case 'atlas':atlas();break
    case 'album':album(unlocked(save)>=60?1:0);break
    case 'vol0':album(0);break
    case 'vol1':album(1);break
    case 'daily':dailyIntro();break
    case 'dailyPlay':start(-1,true);break
    case 'undo':undo();break
    case 'retry':start(puzzle,false,trial);break
    case 'advance':start(puzzle+1);break
    case 'hint':suggest();break
    default:
      if(id.startsWith('wear'))closet(Number(id.slice(4)))
      if(id.startsWith('isle'))island(Number(id.slice(4)))
      if(id.startsWith('dive'))start(levels.length+Number(id.slice(4)),true)
      if(id.startsWith('try'))start(Number(id.slice(3)),false,true)
      if(id.startsWith('jump')){chapter=Number(id.slice(4));map()}
      if(id.startsWith('go')){const i=Number(id.slice(2));start(i,save.index===i)}
      if(id.startsWith('card'))postcard(Number(id.slice(4)))
      if(id.startsWith('net')){
        const i=Number(id.slice(3))
        if(i===colors.length){
          if(perfect()){save.net=i;persist();theme();album();notify('已换上「虹光」星网')}
          else notify('再收集 '+(levels.length*3-total())+' 颗星，解锁虹光星网')
          break
        }
        if(!i||earned(i-1)){save.net=i;persist();theme();album();notify('已换上「'+chapters[i][2]+'」星网')}
        else notify('完成「'+chapters[i-1][0]+'」可解锁')
      }
  }
}
let pressed:number|null=null
function nodeAt(e:PointerEvent) {
  const el=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('.free')
  return el?Number(el.dataset.node):-1
}
document.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||modal.open||page!=='game'||closing)return
  const i=nodeAt(e)
  if(i<0)return
  e.preventDefault()
  pressed=e.pointerId
  $('#board').setPointerCapture(e.pointerId)
  preview(i)
})
document.addEventListener('pointermove',e=>{
  if(page!=='game'||closing||modal.open||!e.isPrimary||e.pointerType==='touch'&&pressed!==e.pointerId)return
  const i=nodeAt(e)
  const lit=$('.node.lit')?.dataset.node
  const next=i>=0?i:hint
  if(next!==Number(lit??-1))preview(next)
})
document.addEventListener('pointerup',e=>{
  if(pressed!==e.pointerId)return
  pressed=null
  const i=nodeAt(e)
  if(i>=0)cast(i)
  else preview()
})
function cancel(){
  if(pressed!==null){pressed=null;preview()}
}
document.addEventListener('pointercancel',cancel)
document.addEventListener('visibilitychange',()=>{
  cancel()
  if(document.hidden&&page==='game'&&!closing&&!modal.open)settings()
})
document.addEventListener('click',e=>{
  const b=(e.target as Element).closest('button')
  if(!b||b.disabled)return
  if(b.dataset.do)action(b.dataset.do)
  if(b.dataset.node&&e.detail===0)cast(Number(b.dataset.node))
})
modal.addEventListener('cancel',e=>{
  e.preventDefault()
  if(!closing)modal.close()
})
document.addEventListener('keydown',e=>{
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
  const k=e.key.toLowerCase()
  if(k==='f11'){e.preventDefault();fullscreen();return}
  if(modal.open||closing||pressed!==null)return
  if(k==='escape'){e.preventDefault();action(page==='game'?'settings':page==='home'?'settings':'home')}
  if(page==='game'){
    if(k==='z'||k==='backspace'){e.preventDefault();action('undo')}
    if(k==='r')action('retry')
    if(k==='h')action('hint')
    if(/^[1-9]$/.test(k))cast(Number(k)-1)
  }
  if(k==='enter'&&page==='home'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();action('start')}
})
theme()
home()
persist()
desktop?.postMessage('ready')

