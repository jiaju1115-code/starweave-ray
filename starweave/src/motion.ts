import type {Point} from './reef'
import {skins,mark,crest} from './skins'
type C=CanvasRenderingContext2D
type Paint=string|CanvasGradient
const {sin,cos,PI,hypot}=Math
const tau=2*PI
function color(g:CanvasGradient,stops:string[]){
  stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s))
  return g
}
function paint(c:C,fill:Paint,edge?:Paint,w=1){
  c.fillStyle=fill
  c.fill()
  if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
}
function oval(c:C,x:number,y:number,rx:number,ry:number,fill:Paint,edge?:Paint){
  c.beginPath()
  c.ellipse(x,y,rx,ry,0,0,tau)
  paint(c,fill,edge)
}
function star(c:C,x:number,y:number,r:number,fill:Paint){
  c.beginPath()
  for(let i=0;i<10;i++){
    const a=i*PI/5,b=r*(i%2?.52:1)
    c.lineTo(x+sin(a)*b,y-cos(a)*b)
  }
  c.closePath()
  paint(c,fill,'#fffac4',1)
}

// Frame coordinates are in artwork units. Pectoral rays bend progressively from
// the root, with the trailing edge lagging behind the leading edge.
export function manta(c:C,t:number,drive:number,turn:number,dive:number,id=0){
  const outfit=skins[id]
  const {base,edge,deep,silk,dark}=outfit
  c.setTransform(1,0,0,1,0,0)
  c.clearRect(0,0,320,286)
  c.translate(160,139+6*sin(2.7*t))
  const phase=t*4.3+1.5*drive
  c.rotate(-.105+.045*sin(2.4*t)+turn*.19)
  c.scale(1-.13*Math.abs(turn),1-.055*dive)
  c.lineJoin=c.lineCap='round'
  const grad=(y:number,v:number,...s:string[])=>color(c.createLinearGradient(0,y,0,v),s)
  const blue=grad(-55,37,edge,base,deep)
  const ivory=grad(-18,70,'#fff','#fffbeb','#ffddb3','#ffeda7')
  const red=grad(23,78,edge,silk,dark,silk)
  const sway=sin(t*3.4)*12
  // The tapered tail traces the wake and the scarf has two free ends.
  c.save()
  c.translate(-turn*12,0)
  const x=-65+sway-turn*30
  c.beginPath()
  c.moveTo(-14,42); c.bezierCurveTo(-19,93,x-38,71,x,118+sway*.5)
  c.bezierCurveTo(x-19,83,-4,105,7,46)
  paint(c,blue,edge,2)
  c.restore()
  for(const side of [-1,1]){
    c.save()
    c.scale(side*(1-side*turn*.14),1)
    const wave=(span:number,lag:number)=>Math.pow(span,1.55)*(32+drive*20)*sin(phase-1.55*span-lag)
    const tip=wave(1,0),rear=wave(.9,.83),mid=wave(.61,.38)
    const w=143-9*Math.abs(tip/45)
    c.beginPath()
    c.moveTo(21,-36)
    c.bezierCurveTo(70,-34+mid,114,-78+tip,w,-34+tip)
    c.bezierCurveTo(w+8,-15+tip,137,1+rear,117,-2+rear)
    c.bezierCurveTo(89,3+rear,66,46+mid,15,57)
    c.closePath()
    paint(c,grad(-58+tip,39+mid,edge,base,deep,deep),edge,3)
    c.beginPath();c.moveTo(19,24)
    c.bezierCurveTo(71,18+mid,114,-48+rear,w,-21+tip)
    c.bezierCurveTo(w,-10+tip,134,2+rear,117,-2+rear)
    c.bezierCurveTo(89,3+rear,66,46+mid,15,57)
    paint(c,grad(-24+rear,44+mid,'#ffc69f','#fff6e8','#fff8c6'),'#fff8d7',2)
    c.beginPath();c.moveTo(125,-26+rear);c.quadraticCurveTo(105,-23+rear,67,15+mid)
    c.quadraticCurveTo(113,-21+rear,125,-26+rear);paint(c,'#edab9a80')
    if(id)mark(c,id,t,87,-16+mid)
    else star(c,85,-16+mid,14,grad(-30+mid,mid,'#fffcc3','#ffb326'))
    for(const [x,y,r] of [[65,-17,2],[108,-31,3],[106,-14,2],[73,-3,2],[118,-26,1.7]])oval(c,x,y+wave(x/145,.3),r,r,'#e4fbff')
    c.restore()
  }
  // Cephalic lobes and dorsal cap.
  c.save();c.translate(turn*13,dive*9)
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    c.beginPath();c.moveTo(13,-43);c.bezierCurveTo(42,-70,3,-82,18,-83)
    c.bezierCurveTo(36,-81,48,-61,43,-32)
    paint(c,grad(-84,-49,edge,base,deep),edge,2.5)
    c.restore()
  }
  oval(c,0,1,64,57,blue,edge)
  c.beginPath();c.moveTo(-61,10);c.bezierCurveTo(-57,-53,-25,-42,0,-36)
  c.bezierCurveTo(32,-47,60,-39,61,10);c.bezierCurveTo(52,68,-51,70,-61,10)
  paint(c,ivory)
  crest(c,id,t)
  c.translate(turn*6,-dive*2)
  const blink=Math.max(.055,Math.min(1,Math.abs(t%4.7-3.88)*11))
  for(const s of [-1,1]){
    const x=s*29
    oval(c,s*43,10,16,11,color(c.createRadialGradient(s*43,10,1,s*43,10,16),['#ff786aa6','#ff9b9200']))
    c.save();c.translate(x,-9);c.scale(1,blink)
    oval(c,0,0,12.5,15,'#fff')
    oval(c,0,0,11.5,14,grad(-12,14,'#13112c','#22112a','#ab4728'),'#130f2e')
    oval(c,turn*2,-2,8.8,10,'#101331')
    oval(c,-3,-6,4.5,4,'white');oval(c,5,3,2.3,2.3,'#a8fcff')
    c.restore()
  }
  const grin=drive*4
  c.beginPath();c.moveTo(-15,6);c.quadraticCurveTo(0,10,15,6)
  c.bezierCurveTo(12,30+grin,-12,30+grin,-15,6)
  paint(c,'#8d2029','#621322',1.7)
  oval(c,0,18+grin*.63,8,4.5,'#ff7977')
  c.restore()
  const flap=sin(t*5.4-.7)*10-turn*17
  c.save();c.translate(turn*8,0)
  c.beginPath();c.moveTo(-40,39);c.quadraticCurveTo(-5,55,41,32);c.quadraticCurveTo(15,71,-40,39)
  paint(c,red,dark,2)
  for(const s of [-1,1]){
    c.save();c.translate(16,46);c.rotate(s*.53+turn*.35)
    c.beginPath();c.moveTo(-4,3);c.bezierCurveTo(-36,10,flap-5,27,flap-16,37)
    c.bezierCurveTo(flap+8,33,19,11,4,0)
    paint(c,grad(0,37,dark,silk,silk),dark,1.5);c.restore()
  }
  oval(c,16,46,12,11,grad(36,55,edge,silk,dark),dark)
  c.restore()
}

function shoal(c:C,t:number,w:number,h:number,area:number){
  // Different swimming frequencies and parallax depths keep schools from moving as a block.
  const magenta=[3,8,9,13,15,17].includes(area)
  const glow=magenta?'#ffbdee':'#99f9ff'
  for(let band=0;band<3;band++){
    const s=band===1?-1:1
    const u=((t*(.022+.003*band)+[.16,.79,.55][band])%1)*1.58-.28
    for(let i=0;i<7;i++){
      const x=s===1?u-i*.031:1-u+i*.031
      if(x<-.05||x>1.05)continue
      const phase=t*1.4+band*17+i*1.96
      const y=.24+.23*band+.042*sin(phase*.6)+.032*cos(i*5+band)
      const size=Math.min(w,h)*(.013+.005*cos(i*12.98+band*3))
      c.save();c.translate(w*x,h*y);c.scale(s*size,size)
      c.rotate(cos(phase*.6)*.19)
      c.globalAlpha=(.13+.42*Math.min(1,Math.abs(x-.5)*3.7))*(band===1?.6:.94)
      const wag=.76+.25*sin(phase*4)
      c.beginPath();c.moveTo(1,0);c.quadraticCurveTo(.42,-.47,-.7,0)
      c.lineTo(-.66-wag*.55,-.39);c.lineTo(-.69-wag*.38,0);c.lineTo(-.66-wag*.55,.41)
      c.lineTo(-.67,.09);c.quadraticCurveTo(.46,.59,1,0)
      paint(c,glow)
      oval(c,.56,-.04,.075,.075,'#04487e')
      c.restore()
    }
  }
}
function beam(){
  const strip=document.createElement('canvas')
  strip.width=160;strip.height=320
  const ctx=strip.getContext('2d')!
  for(let j=0;j<320;j++){
    const q=j/320,hw=22+q*58
    ctx.globalAlpha=.24*(1-q)**1.5
    ctx.fillStyle=color(ctx.createLinearGradient(80-hw,0,80+hw,0),['#aeffff00','#aeffff52','#edffff','#cbffff6c','#aeffff00'])
    ctx.fillRect(0,j,160,1)
  }
  return strip
}
function light(c:C,t:number,w:number,h:number,area:number,shaft:HTMLCanvasElement){
  const hue=['#acffff','#a1dfff','#fff6c5','#91fcff','#ffe1ab','#e2c1ff'][area%6]
  c.save()
  c.globalCompositeOperation='lighter'
  for(let j=0;j<9;j++){
    const x=w*(.1+.098*j+.044*sin(t*.27+j)), drift=(x-w/2)*.67
    const width=w*(.13+.065*cos(j*8+t*.25))
    c.save()
    c.globalAlpha=.4+.28*sin(j*3+t*.73)
    c.transform(1,0,drift/h,1,x,0)
    c.drawImage(shaft,-width*.5,0,width,h*.94)
    c.restore()
  }
  for(let j=0;j<18;j++){
    const x=w*(.5+.42*sin(j*7.77+t*.064)),y=h*(.015+.055*(1+sin(t*.65+j)))
    const width=w*(.031+.043*(1+cos(t*.82+j)))
    c.globalAlpha=.1+.09*sin(t*1.3+j)
    const lift=4*cos(t*.68+j)*h/400
    c.beginPath();c.moveTo(x-width,y)
    c.bezierCurveTo(x-width*.45,y+lift,x+width*.32,y-lift,x+width,y)
    c.bezierCurveTo(x+width*.25,y-lift-4,x-width*.38,y+lift-2,x-width,y)
    paint(c,hue)
  }
  for(let j=0;j<54;j++){
    const x=(.5+.49*sin(14.3*j)+.018*cos(t*.49+j))*w
    const y=(1-((t*(.008+.003*(j%5))+j*.1347)%1))*h
    const r=(1.4+.7*sin(t+j))*(.5+(j%4)*.25)
    c.globalAlpha=.19+.12*sin(t*2+j)
    oval(c,x,y,1.7*r,1.7*r,hue+'5a')
    oval(c,x,y,r*.65,r*.65,hue)
  }
  c.restore()
}
type Flight={node:HTMLElement;from:Point;to:Point;at:number;duration:number}
export function ocean(options:{motion:boolean;skin:number}){
  const canvas=document.createElement('canvas')
  document.getElementById('water')!.prepend(canvas)
  const c=canvas.getContext('2d')!
  const shaft=beam()
  let ray:C|undefined,flight:Flight|undefined,frame=0,last=-1,seaTime=0
  function resize(){
    const res=Math.min(1,1440/innerWidth,920/innerHeight)
    canvas.width=Math.ceil(innerWidth*res);canvas.height=Math.ceil(innerHeight*res)
  }
  resize()
  window.addEventListener('resize',resize)
  function animate(now:number){
    frame=0
    if(!options.motion||document.hidden)return
    frame=requestAnimationFrame(animate)
    if(!flight&&document.querySelector('dialog[open]'))return
    const t=now*.001
    if(now-last>=40){
      const area=Number(document.body.dataset.sea)||0
      const {width:w,height:h}=canvas
      c.clearRect(0,0,w,h)
      if(document.body.dataset.page!=='home'){
        light(c,t,w,h,area,shaft)
        shoal(c,t,w,h,area)
        seabed(c,t,w,h,area)
      }
      last=now
    }
    if(!ray?.canvas.isConnected){flight=undefined;return}
    let thrust=0,yaw=0,pitch=0
    if(flight){
      const {node,at,duration,from:[x,y],to:[u,v]}=flight
      const gate=u!==0||v!==0
      const k=Math.min(1,Math.max(0,(now-at)/duration))
      const p=gate?Math.min(1,k/.7):k
      const d=p*p*(3-2*p),dx=u-x,dy=v-y,len=hypot(dx,dy)||1
      const arc=sin(PI*d)*Math.min(36,len*.17)
      const tx=x+dx*d+dy*arc/len,ty=y+dy*d-Math.abs(dx)*arc/len
      thrust=sin(PI*p)
      yaw=thrust*dx/len
      pitch=thrust*dy/len
      const scale=gate?(k<.7?Math.min(1,(.7-k)*5):Math.sin((k-.7)*PI/.6)):1+.115*thrust
      node.style.translate=gate&&k>=.7?'0':tx+'px '+ty+'px'
      node.style.scale=String(scale)
      if(k>=1){node.style.removeProperty('translate');node.style.removeProperty('scale');flight=undefined}
    }
    if(flight||now-seaTime>27){manta(ray,t,thrust,yaw,pitch,options.skin);seaTime=now}
  }
  function refresh(){
    cancelAnimationFrame(frame)
    if(!options.motion){
      if(flight){
        flight.node.style.removeProperty('translate')
        flight.node.style.removeProperty('scale')
        flight=undefined
      }
      if(ray)manta(ray,0,0,0,0,options.skin)
    }
    if(options.motion&&!document.hidden)frame=requestAnimationFrame(animate)
  }
  document.addEventListener('visibilitychange',refresh)
  return {refresh,attach(node:HTMLCanvasElement){
    ray=node.getContext('2d')!
    flight=undefined
    manta(ray,options.motion?performance.now()*.001:0,0,0,0,options.skin)
  },launch(f:Flight){flight=f}}
}

export function swim(sea:ReturnType<typeof ocean>,node:HTMLElement,from:Point,to:Point){
  const [x,y]=from,[u,v]=to
  const dx=u-x,dy=v-y,len=hypot(dx,dy)||1
  const gate=u!==0||v!==0,duration=gate?575:Math.min(525,300+.48*len)
  node.style.translate=x+'px '+y+'px'
  sea.launch({node,from,to,at:performance.now(),duration})
  const ribbon=document.createElementNS('http://www.w3.org/2000/svg','svg')
  ribbon.setAttribute('class','curl')
  ribbon.style.left=node.style.left
  ribbon.style.top=node.style.top
  node.parentElement!.before(ribbon)
  const span=Math.min(node.offsetWidth*.26,len*.16)
  for(const side of [-1,1]){
    const path=document.createElementNS(ribbon.namespaceURI,'path')
    let route=''
    for(let i=0;i<=32;i++){
      const d=i/32,arc=sin(PI*d)*Math.min(36,len*.17)
      const off=side*span*(.48+.48*sin(PI*d)+.07*sin(4*PI*d))
      const a=x+dx*d+(arc+off)*dy/len,b=y+dy*d-(Math.abs(dx)*arc+dx*off)/len
      route+=(i?'L':'M')+a+' '+b
    }
    path.setAttribute('d',route)
    path.setAttribute('pathLength','100')
    ribbon.append(path)
    path.animate([{strokeDashoffset:39,opacity:0},{strokeDashoffset:27,opacity:.6,offset:.19},
      {strokeDashoffset:-33,opacity:.82,offset:.45},{strokeDashoffset:-61,opacity:.46,offset:.68},
      {strokeDashoffset:-100,opacity:0}],{duration:duration*(gate?.7:1)+205,fill:'both'}).onfinish=()=>ribbon.remove()
  }
  // Fan out two vortices behind the pectoral fins. The path uses the same arc as the swimmer.
  for(let i=0;i<14;i++){
    const p=(i+1)/16,d=p*p*(3-2*p),side=i%2?1:-1
    const arc=sin(PI*d)*Math.min(36,len*.17)
    const wake=document.createElement('i')
    const off=side*span*(.45+Math.random()*.55)
    const a=x+dx*d+(arc+off)*dy/len,b=y+dy*d-(Math.abs(dx)*arc+dx*off)/len
    wake.className='wake'
    wake.style.cssText='left:calc('+node.style.left+' + '+a+'px);top:calc('+node.style.top+' + '+b+'px);width:'+(3+Math.random()*6)+'px'
    node.parentElement!.before(wake)
    wake.animate([{opacity:0,scale:.1},{opacity:.85,scale:1,offset:.16},{opacity:0,scale:.42,translate:off*dy/len*2+'px '+(-24-off*dx/len*2)+'px'}],
      {duration:550+Math.random()*180,delay:duration*p*(gate?.7:1),fill:'both'}).onfinish=()=>wake.remove()
  }
  for(const [a,b,delay] of gate?[[u,v,duration*.56],[0,0,duration*.72]]:[[0,0,duration*.72]]){
    const ring=document.createElement('i')
    ring.className='foam'
    ring.style.cssText='left:calc('+node.style.left+' + '+a+'px);top:calc('+node.style.top+' + '+b+'px)'
    node.parentElement!.before(ring)
    ring.animate([{opacity:0,scale:.35},{opacity:.83,offset:.17},{opacity:0,scale:1.6}],{delay,duration:540,fill:'both'}).onfinish=()=>ring.remove()
  }
}
const clamp=(v:number)=>Math.max(0,Math.min(v,1))
export function spark(c:C,x:number,y:number,r:number,col:string){
  c.beginPath()
  c.moveTo(x,y-r)
  for(let k=0;k<4;k++){
    const a=k*PI/2
    c.quadraticCurveTo(x,y,x+r*cos(a),y+r*sin(a))
  }
  c.fillStyle=col;c.fill()
}
// Draw soft caustic ribbons near the seabed, then let distant sea life cross the margins.
export function seabed(c:C,t:number,w:number,h:number,area:number){
  c.save()
  c.globalCompositeOperation='lighter'
  for(let j=0;j<4;j++){
    c.beginPath()
    const y=h*(.865+.046*j)
    for(let i=-1;i<=18;i++){
      const x=(i+.4*sin(t*.6+i*7+j))*w/16
      const dy=sin(i*3+j*8+t*.8)*h*.012
      c.moveTo(x,y+dy)
      c.quadraticCurveTo(x+w*.026,y-h*.025,x+w*.08,y+dy)
      c.quadraticCurveTo(x+w*.026,y-h*.025+3+sin(t+i)*3,x,y+dy)
    }
    c.fillStyle='#7edaff19';c.fill()
  }
  c.restore()
  for(let i=0;i<(area===19?6:3);i++){
    const q=(.026*t+.342*i+.13*area)%1
    const left=i%2===0
    const x=(left?.093:.907)*w+.049*w*sin(q*6+i*2)
    const y=h*(1.17-1.37*q)+5*cos(2.4*t+i)
    const s=Math.min(w,h)*(.034+.012*sin(i*3.72+area*.21))
    c.save();c.translate(x,y);c.scale(s,s);c.rotate(.18*sin(t+i))
    const pulse=sin(2.4*t+i)
    c.globalAlpha=(area===19?.66:.28)*clamp(q*7)*clamp((1-q)*7)
    const ink=area%2?'#ffb5dd':'#8ff8ff'
    for(let j=-3;j<=3;j++){
      c.beginPath()
      const len=1.4+.4*cos(j*3.5)
      for(let k=0;k<=10;k++){
        const f=k/10
        c.lineTo(.19*j+f*.29*sin(t*2+i-5*f+j*.72),len*f-.12)
      }
      c.strokeStyle=ink;c.lineWidth=.038;c.stroke()
    }
    c.scale(1-.13*pulse,1+.13*pulse)
    c.beginPath();c.moveTo(-.86,0);c.bezierCurveTo(-.75,-1.52,.75,-1.52,.86,0)
    for(let j=0;j<4;j++)c.quadraticCurveTo(.645-.43*j,.25,.43-.43*j,0)
    const g=c.createLinearGradient(0,-1.16,0,.15)
    g.addColorStop(0,'#ffffff');g.addColorStop(.48,ink+'65');g.addColorStop(1,area%2?'#ff976c':'#52bdff')
    c.fillStyle=g;c.fill();c.lineWidth=.06;c.strokeStyle=ink;c.stroke()
    c.beginPath();c.ellipse(-.26,-.82,.18,.068,-.53,0,tau);c.fillStyle='#ffffff';c.fill()
    c.restore()
  }
  if(area>=18||area===15){
    for(let i=0;i<26;i++){
      const drift=(i*.73+t*(.027+.003*(i%5)))%1
      const x=w*((i%2?.82:.02)+.154*(.5+.5*sin(i*5.407))+.041*sin(t*.54+i))
      const y=h*drift
      c.save();c.translate(x,y);c.rotate(i+t*.8)
      c.globalAlpha=.42+.33*sin(t+i)
      if(area===21||area===15||area===23){
        c.scale(1,.65+.38*sin(t*1.8+i))
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-9,-8,5,-13,11,-8);c.quadraticCurveTo(9,-1,0,0)
        c.fillStyle=area===23?'#ffe671':'#ffb1cf';c.fill()
      }else spark(c,0,0,area===22?5:3.5,area===22?'#ecffff':'#ffe196')
      c.restore()
    }
  }
}

