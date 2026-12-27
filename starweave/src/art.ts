declare const GAME_MEDIA:Record<string,string>
export const media=GAME_MEDIA
export const picture=(name:string,cls='')=>'<img draggable="false" alt="" class="'+cls+'" data-art="'+name+'">'
export function paint(root:ParentNode) {
  for(const img of root.querySelectorAll<HTMLImageElement>('img[data-art]:not([src])')) img.src=media[img.dataset.art!]
}
const symbols:Record<string,string>={
  play:'<path fill="currentColor" d="M6 4 Q6 2 8 3 L21 11 Q22 12 21 13 L8 21 Q6 22 6 20Z"/>',
  pause:'<path stroke-width="5" d="M7 5V19 M17 5V19"/>',
  back:'<path d="M11 4L3 12L11 20 M4 12H21"/>',
  next:'<path d="M9 4 L17 12L9 20"/>',
  prev:'<path d="M15 4 L7 12L15 20"/>',
  close:'<path d="M5 5L19 19 M19 5L5 19"/>',
  gear:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M9.5 0h5l.8 3.2 2.5 1.2 3.2-.8 2.4 4.3-2.4 2.3v3.6l2.4 2.3-2.4 4.3-3.2-.8-2.5 1.2-.8 3.2h-5l-.8-3.2-2.5-1.2-3.2.8-2.4-4.3L3 13.8v-3.6L.6 7.9 3 3.6l3.2.8 2.5-1.2ZM12 7.6a4.4 4.4 0 1 0 .01 8.8 4.4 4.4 0 1 0 -.01-8.8Z"/>',
  undo:'<path d="M9 3L2.5 9.5 9 16M3 9.5H14Q21 9.5 21 15Q21 21 13 21"/>',
  again:'<path d="M3 10a9 9 0 1 1 1.4 7 M3 4v6h6"/>',
  tip:'<path d="M9 16C9 13 5 13 5 8a7 7 0 1 1 14 0c0 5-4 5-4 8Z M10 20h4 M11 23h2"/>',
  lock:'<path d="M7 11V8a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor" stroke="none"/>',
  full:'<path d="M3 9V3H9 M15 3H21V9 M3 15V21H9 M21 15V21H15"/>',
  home:'<path d="M2 11L12 2 22 11M5 9V21H10V15H14V21H19V9"/>',
  check:'<path d="M3 12L9 18L21 6"/>',
  book:'<path d="M12 6Q7 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q17 2 12 6V21"/>'
}
export const icon=(id:string)=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round">'+symbols[id]+'</svg>'

export function sound(p:{audio:boolean;music:boolean}) {
  const track=new Audio(media.tide)
  track.loop=true
  track.volume=.34
  const clips: Record<string, HTMLAudioElement[]>={}
  for(const id of ['pop','chime','finish'])clips[id]=[new Audio(media[id]),new Audio(media[id])]
  let active=false
  function sync(){
    if(!active||!p.music||document.hidden) track.pause()
    else if(track.paused)void track.play().catch(()=>{})
    if(!p.audio||document.hidden) for(const pair of Object.values(clips)) pair.forEach(clip=>clip.pause())
  }
  function activate(){active=true;sync()}
  document.addEventListener('pointerdown',activate,true)
  document.addEventListener('keydown',activate,true)
  document.addEventListener('visibilitychange',sync)
  function play(id='pop',rate=1) {
    if (!p.audio||document.hidden) return
    const pair=clips[id]
    const clip=pair.shift()!
    pair.push(clip)
    clip.volume=id==='finish'?.46:id==='chime'?.36:.23
    clip.currentTime=0
    clip.preservesPitch=false
    clip.playbackRate=rate
    void clip.play().catch(()=>{})
  }
  return {sync,play}
}

// Decorative bubbles and short-lived rewards never participate in hit testing.
export function effects(p:{motion:boolean}) {
  const water=document.getElementById('water')!
  const motes=document.getElementById('motes')!
  for(let i=0;i<34;i++){
    const bubble=document.createElement('i')
    bubble.style.cssText='left:'+Math.random()*99+'%;width:'+(3+Math.random()**3*15)+'px;animation-duration:'+(11+Math.random()*18)+'s;animation-delay:-'+Math.random()*32+'s'
    water.append(bubble)
  }
  for(let i=0;i<18;i++){
    const glint=document.createElement('b')
    const x=2+Math.random()*28
    glint.style.cssText='left:'+(i%2?x:100-x)+'%;top:'+Math.random()*95+'%;width:'+(6+Math.random()*12)+'px;animation-delay:-'+Math.random()*9+'s'
    water.append(glint)
  }
  function burst(x:number,y:number,qty=14,color='#ffde5d') {
    if(!p.motion)return
    for(let i=0;i<qty;i++) {
      const dot=document.createElement('i')
      const a=Math.random()*Math.PI*2,r=25+Math.random()*(qty>20?170:72)
      dot.style.cssText='left:'+x+'px;top:'+y+'px;width:'+(4+Math.random()*10)+'px;background:'+(i%3===0?'#fff':color)
      motes.append(dot)
      const dx=Math.cos(a)*r,dy=Math.sin(a)*r
      dot.animate([{transform:'scale(.3)',opacity:0},{opacity:1,offset:.12},{transform:'translate('+dx+'px,'+dy+'px) rotate(125deg) scale(.55)',opacity:0}],{duration:(qty>20?1000:520)+260*Math.random(),easing:'ease-out'}).onfinish=()=>dot.remove()
    }
  }
  return burst
}
