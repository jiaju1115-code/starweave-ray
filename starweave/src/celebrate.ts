import {manta,spark} from './motion'
import {skins} from './skins'

const {PI,sin,cos,exp}=Math
const tau=PI*2
const clamp=(v:number)=>Math.max(0,Math.min(v,1))
const live=new WeakMap<HTMLCanvasElement,number>()
export function celebrate(view:HTMLCanvasElement,options:{skin:number,motion:boolean},stars:number,finale:boolean){
  cancelAnimationFrame(live.get(view)??0)
  const c=view.getContext('2d')!
  const sprite=document.createElement('canvas')
  sprite.width=320;sprite.height=286
  const start=performance.now(),color=skins[options.skin].wake
  const swatches=['#fffcbf',color,'#ffdd57','#fff','#80ffff']
  const halo=c.createRadialGradient(380,150,0,380,150,185)
  halo.addColorStop(0,color+'cd');halo.addColorStop(1,color+'00')
  function draw(now:number){
    if(!view.isConnected||!view.closest('dialog[open]'))return
    const t=options.motion?Math.max(0,(now-start)/1000):2.2
    c.clearRect(0,0,760,310)
    c.fillStyle=halo;c.fillRect(0,0,760,310)
    c.save()
    c.translate(380,145);c.rotate(t*.13)
    for(let j=0;j<22;j++){
      c.rotate(tau/22);c.beginPath();c.moveTo(0,0)
      c.lineTo(-16,340);c.lineTo(16,340)
      c.fillStyle=j%2?'#fffdd711':'#c8ffff1c';c.fill()
    }
    c.restore()
    const p=clamp(t/.85)
    const y=147+222*(1-p)**3-48*sin(p*PI)+5*sin(3.7*t)
    const x=380-133*(1-p)**2+7*sin(t*2)
    for(let j=0;j<3;j++){
      const q=(t*.7+j/3)%1
      c.beginPath();c.ellipse(380,262,55+206*q,6+25*q,0,0,tau)
      c.lineWidth=3*(1-q);c.strokeStyle=color;c.globalAlpha=.68*(1-q);c.stroke()
    }
    c.globalAlpha=1
    for(let i=0;i<42;i++){
      const a=i*2.4+t*.15
      const d=115+(i*143)%225
      spark(c,380+d*cos(a),152+.54*d*sin(a),3+5*(.5+.5*sin(i+t*3)),swatches[i%5])
    }
    const bursts=stars+(finale?4:1)
    for(let k=0;k<bursts;k++){
      const q=t-.13-k*.16
      if(q<0||q>1.34)continue
      const cx=380+(k%2?1:-1)*(138+(k*83)%125)
      const cy=87+(k*73)%110
      c.globalAlpha=clamp((1.32-q)*1.5)
      for(let i=0;i<26;i++){
        const r=(1-exp(-3*q))*(52+(i*73)%82),a=i*2.4
        const sx=cx+cos(a)*r,sy=cy+sin(a)*r+68*q*q
        c.beginPath();c.moveTo(sx,sy)
        c.lineTo(sx-18*cos(a)*(1-q*.72),sy-18*sin(a)*(1-q*.72)-q*4)
        c.lineWidth=2;c.strokeStyle=swatches[i%5];c.stroke()
        spark(c,sx,sy,6*(1-q*.5),swatches[(i+k)%5])
      }
    }
    c.globalAlpha=1
    manta(sprite.getContext('2d')!,t+1.05,.65*sin(p*PI),.48*sin(4*t)*exp(-t),0,options.skin)
    c.save();c.translate(x,y)
    const scale=.94+.1*sin(PI*p)
    c.scale(scale,scale);c.rotate(.27*sin(p*tau)*(1-p))
    c.drawImage(sprite,-160,-139);c.restore()
    if(options.motion)live.set(view,requestAnimationFrame(draw))
  }
  draw(start)
}



