import { Reef,initial,cross,inside,isCurrent,type Level,type Point } from '../src/reef'
import {writeFileSync} from 'node:fs'

let seed = 221248
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0) / 4294967296)
function dist(a:Point,b:Point) { return Math.hypot(a[0]-b[0],a[1]-b[1]) }
function simple(points:Point[],stars:Point[],thorns:Point[]=[],shells=0,twins=false):Level {
  const l={points,stars,thorns,shells,twins,par:0}
  l.par=new Reef(l).solve()!.length
  return l
}
const fixedLevels:Record<number,Level>={
  116:{"points":[[332,230],[224,326],[75,322],[29,146],[130,30],[309,79]],"stars":[[255,264],[154,308],[75,226],[247,126],[171,101],[78,109]],"thorns":[[192,175]],"shells":15,"twins":false,"par":8,"locks":16,"currents":36,"pulse":true},
  89:{"points":[[44,174],[143,39],[326,50],[327,210],[235,317],[51,297]],"stars":[[87,228],[102,138],[276,243],[295,121],[160,219],[186,135]],"thorns":[[267,170]],"shells":15,"twins":false,"par":8,"pulse":true},
  106:{"points":[[40,221],[45,37],[197,36],[317,129],[297,313],[162,314]],"stars":[[69,138],[125,58],[253,98],[283,214],[184,236],[227,305]],"thorns":[[121,180]],"shells":7,"twins":false,"par":7,"locks":24,"pulse":true},
  107:{"points":[[118,322],[39,198],[130,36],[289,36],[330,210],[246,316]],"stars":[[102,249],[92,125],[205,55],[292,138],[271,256],[230,149]],"thorns":[[115,192]],"shells":12,"twins":true,"par":8,"locks":16,"pulse":true},
  108:{"points":[[238,319],[85,324],[40,144],[114,31],[258,45],[327,221]],"stars":[[106,193],[171,294],[99,98],[241,136],[254,259],[172,131]],"thorns":[[190,231]],"shells":15,"twins":false,"par":8,"locks":16,"pulse":true},
  109:{"points":[[331,158],[31,260],[166,331],[312,327],[30,116],[124,30],[269,31]],"stars":[[288,103],[194,56],[90,87],[65,186],[116,271],[233,314],[304,235]],"thorns":[[175,160]],"shells":15,"twins":false,"locks":32,"pulse":true,"par":9},
  118:{"points":[[227,330],[53,33],[29,184],[77,328],[195,29],[328,80],[330,239]],"stars":[[156,307],[67,248],[77,127],[130,46],[240,88],[304,163],[262,267]],"thorns":[[162,168],[221,179]],"shells":28,"twins":true,"locks":32,"pulse":true,"par":9,"currents":36},
  119:{"points":[[30,133],[327,307],[176,331],[32,283],[331,165],[280,32],[121,30]],"stars":[[53,204],[112,293],[233,283],[314,230],[272,120],[197,56],[124,157],[93,98]],"thorns":[[192,198],[181,139]],"shells":92,"twins":true,"locks":32,"pulse":true,"par":10,"currents":6},

  0:simple([[57,287],[303,287],[180,49]],[[180,181]]),
  1:simple([[52,292],[302,299],[64,68],[297,56]],[[117,216],[232,133]]),
  2:simple([[171,309],[46,138],[292,82],[110,44],[315,264]],[[148,162],[198,209],[262,207]]),
  10:simple([[49,302],[304,305],[55,63],[305,50],[181,36]],[[132,227],[130,118]],[[240,219]]),
  20:simple([[48,287],[312,288],[180,46],[57,104],[312,115]],[[180,188]],[],1),
  30:simple([[42,279],[316,279],[316,81],[52,81],[180,33]],[[121,193],[237,193]],[],0,true),
  60:{points:[[48,300],[312,300],[84,54],[296,64]],stars:[[221,132],[120,218]],thorns:[],shells:0,twins:false,par:2,locks:1},
  70:{points:[[51,296],[308,296],[54,56],[302,54]],stars:[[109,215],[159,112]],thorns:[],shells:0,twins:false,par:2,currents:4},
  80:{points:[[38,289],[318,296],[47,52],[300,54]],stars:[[119,210],[239,117]],thorns:[[243,199]],shells:0,twins:false,par:2,pulse:true}
}
function build(k:number,par:number,more:boolean):Level {
  const chapter=Math.floor(k/10), stage=k%10
  const voyage=chapter>=6
  const key=chapter===6||chapter===9||chapter===11||chapter===10&&stage>=6
  const tide=chapter===7||chapter===9||chapter===11||chapter===10&&stage<6
  const pulse=chapter===8||chapter>=10
  const hazard=voyage?(pulse||stage>=5):chapter===1||chapter===5||((chapter===2||chapter===3||chapter===4)&&stage>=5)
  const twins=voyage?(stage>=4 && stage%3===1 || chapter===11&&stage>=7):chapter>=3
  const shield=voyage?(stage>=3&&stage%3!==1||chapter===11&&stage>=8):chapter===2||chapter>=4
  const shells=pulse&&par>=7 ? (twins?12:par>=8?15:7) : shield?((!voyage&&stage>=4?3:1)<<(twins?2:0)):0
  const n=pulse&&par>=9?7:pulse&&par>=7?6:voyage&&par>=7 ? 7+stage%2 : 4+Math.min(5,Math.ceil(par*.66)+(more?1:0))
  const minStars=(twins?2:0)+(shells?32-Math.clz32(shells)-(twins?2:0):0)+(key?2:0)
  const num=Math.min(voyage&&par>=7&&par<9?Math.max(6,minStars):7,Math.max(minStars,twins&&shield?4:twins?3:2,par+(chapter===0?1:0)+(more?1:0)))
  const bad=pulse&&par>=7 ? 1 : hazard ? (chapter===5 || stage>=7 ? 2 : 1):0
  for(let attempt=0;attempt<(voyage?16000:6000);attempt++){
    const points: Point[]=[],stars:Point[]=[],thorns:Point[]=[]
    const angle=2*Math.PI*rnd()
    for(let j=0;j<n;j++) {
      const a=angle+(j+.32*(rnd()-.5))*2*Math.PI/n
      const offset=voyage && par<7 && stage%2===1 && j%3===2 ? 33 : 0
      const r=(134+22*rnd()-offset)/Math.pow(Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),.78)
      points.push([Math.round(180+Math.cos(a)*r),Math.round(180+Math.sin(a)*r)])
    }
    const idx=pulse&&par>=7?1:rnd()<.4?1:Math.floor(rnd()*(n-3))+2
    ;[points[1],points[idx]]=[points[idx],points[1]]
    let tried=0
    while(stars.length+thorns.length<num+bad && tried++<400) {
      const p:Point=[Math.round(52+rnd()*256),Math.round(52+rnd()*256)]
      if(pulse&&par>=7&&stars.length<num&&tried<=num&&attempt%3!==0){
        const a=points[stars.length],b=points[stars.length+1]??points[0]
        for(const dim of [0,1] as const)p[dim]=Math.round((a[dim]+b[dim])*.43+25.2+rnd()*14-7)
      }
      if(points.some(q=>dist(p,q)<56) || [...stars,...thorns].some(q=>dist(p,q)<(shells?55:48)))continue
      if(twins && stars.length===1 && dist(p,stars[0])>145)continue
      if(points.some((a,i)=>points.some((b,j)=>j>i&&Math.abs(cross(a,b,p))/dist(a,b)<(n>7?3:5))))continue
      if(stars.length<num)stars.push(p)
      else thorns.push(p)
    }
    if(stars.length<num||thorns.length<bad)continue
    // Keep the opening thread clear of icons at both portrait and landscape sizes.
    if(voyage&&[...stars,...thorns].some(p=>Math.abs(cross(points[0],points[1],p))/dist(points[0],points[1])<25))continue
    if(twins && [...stars.slice(2),...thorns].some(p=>Math.abs(cross(stars[0],stars[1],p))/dist(stars[0],stars[1])<23 && Math.max(dist(p,stars[0]),dist(p,stars[1]))<dist(stars[0],stars[1])))continue
    const l:Level={points,stars,thorns,shells,twins,par}
    if(key)l.locks=(1<<(num-2)) | (stage>=6 && num>minStars ? 1<<(num-3) : 0)
    if(tide)l.currents=(1<<2) | (stage>=3 ? 1<<(n-1):0)
    if(pulse)l.pulse=true
    if(stars.some(p=>!points.some(a=>points.some(b=>points.some(c=>inside(a,b,c,p))))))continue
    const reef=new Reef(l), start=initial(l)
    const opts=points.map((_,j)=>reef.cast(start,j)).filter(o=>o&&!o.blocked)
    if(opts.length<2 || (!opts.some(o=>o!.caught||o!.popped)&&par<5))continue
    const route=reef.solve(start,par)
    if(route?.length!==par) continue
    if(par>3 && new Set(route).size<Math.ceil(par*(voyage ? .5 : .6))) continue
    // Require each new feature to affect the route shown by the hint system.
    if(tide&&!route.some(i=>isCurrent(l,i)))continue
    if(pulse) {
      const fixed=new Reef({...l,pulse:false})
      let node=start
      let slept=false
      for (const i of route) {
        if(node.asleep && fixed.cast({...node,asleep:false},i)!.blocked)slept=true
        node=reef.cast(node,i)!.next
      }
      if(!slept)continue
    }
    if(hazard && !points.some((_,j)=>reef.cast(start,j)?.blocked) && chapter===1 && stage<5)continue
    return l
  }
  throw Error('no puzzle '+k+' par '+par)
}
const pars=[
  [1,2,2,2,3,3,3,4,4,5],
  [3,2,3,3,4,4,4,5,5,6],
  [2,3,3,4,4,4,5,5,6,6],
  [1,2,3,3,4,4,5,5,5,6],
  [3,4,4,4,5,5,5,6,6,7],
  [4,4,5,5,6,6,6,7,7,8]
]
const story=pars.flatMap((line,i)=>line.map((p,j)=>fixedLevels[10*i+j]||build(10*i+j,p,j%3===0)))
const daily=Array.from({length:96},(_,i)=>build([17,24,28,34,39,46,53,58][i%8],3+Math.floor(rnd()*3),true))
// Start a fresh seed after the original campaign and daily bank to preserve 1.0 saves.
const voyage=[
  [2,3,4,4,5,5,6,6,7,8],
  [2,3,3,4,5,5,6,6,7,8],
  [2,3,4,4,5,6,6,6,7,8],
  [4,4,5,5,6,6,7,7,8,9],
  [4,5,5,6,6,7,7,8,8,9],
  [5,5,6,6,7,7,8,8,9,10]
]
for (const line of voyage) for(const par of line){
  const k=story.length
  seed=902173+k*71
  const l=fixedLevels[k]||build(k,par,k%4===3)
  const route=new Reef(l).solve()
  if(route?.length!==par)throw Error('Unexpected route '+k+' '+route)
  story.push(l)
  if(story.length%10===0)console.log('Created through',story.length)
}
writeFileSync('starweave/src/levels.json',JSON.stringify({story,daily}))
console.log('Levels',story.length,daily.length,'tutorials',Object.values(fixedLevels).map(l=>new Reef(l).solve()))
