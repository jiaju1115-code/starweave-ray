import {Reef,initial,cross,flip,type Level,type Point} from '../src/reef'
import {writeFileSync} from 'node:fs'

const dist=([x,y]:Point,[u,v]:Point)=>Math.hypot(x-u,y-v)
const demo:Level[]=[
  {points:[[40,293],[164,301],[91,52],[298,100]], stars:[[94,190],[267,190]],thorns:[],mirror:2,shells:0,twins:false,par:1},
  {points:[[48,300],[305,300],[55,56],[302,56]], stars:[[224,96],[111,224]],drift:[232,198],thorns:[],shells:0,twins:false,par:2},
  {points:[[46,300],[306,299],[57,53],[302,61],[181,37]],stars:[[118,203],[261,114]],gates:[2,3],thorns:[],shells:0,twins:false,par:2}
]
const pars=[
 [1,2,2,3,3,3,4,4,5,5],[2,2,2,3,3,4,4,5,5,6],[2,2,3,3,4,4,4,5,5,6],
 [2,3,3,4,4,4,5,5,6,6],[3,3,3,4,4,5,5,6,6,7],[3,3,4,4,5,5,6,6,7,8]
]
function design(k:number):Level{
  const area=Math.floor(k/10),j=k%10
  const mirror=[0,3,5].includes(area),drift=[1,3,4,5].includes(area),gates=[2,4,5].includes(area)
  const target=pars[area][j]
  let seed=517901+k*433
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=(n:number)=>Math.floor(rand()*n)
  for(let it=0;it<12000;it++){
    const n=target>=5?6+pick(2):5+pick(2)
    const phase=rand()*2*Math.PI
    const points:Point[]=Array.from({length:n},(_,i)=>{
      const a=phase+(i+.34*(rand()-.5))*2*Math.PI/n
      const r=(134+rand()*18)/Math.pow(Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),.75)
      return [Math.round(180+Math.cos(a)*r),Math.round(180+Math.sin(a)*r)]
    })
    if(it%3===0)[points[1],points[3]]=[points[3],points[1]]
    const count=Math.min(6,Math.max(2,target+(it%2),mirror&&drift?3:2))
    const blue=mirror?(1<<(count-1))|(count>=4?1<<(count-2):0):0
    const bad=j>=6&&it%4?1:0
    const pool:Point[]=[]
    for(let t=0;pool.length<count+Number(drift)+bad&&t<230;t++){
      const p:Point=[50+pick(261),50+pick(261)]
      if([...points,...pool].some(x=>dist(p,x)<56))continue
      if(drift&&pool.length===count&&dist(p,pool[0])>152)continue
      const q=blue&1<<pool.length?flip(p):p
      if(points.some((a,i)=>points.some((b,m)=>m>i&&Math.abs(cross(a,b,q))/dist(a,b)<(i===0&&m===1?24:4))))continue
      if(Math.abs(cross(points[0],points[1],p))/dist(points[0],points[1])<24)continue
      if(mirror&&Math.abs(p[0]-180)<12)continue
      pool.push(p)
    }
    if(pool.length<count+Number(drift)+bad)continue
    const stars=pool.slice(0,count)
    const shells=(j>=5||area>=3&&j>=2)?(target>=6?6:2):0
    const l:Level={points,stars,thorns:bad?pool.slice(-1):[],shells,twins:false,par:target}
    if(mirror)l.mirror=blue
    if(drift)l.drift=pool[count]
    if(gates)l.gates=[2,n-1]
    const reef=new Reef(l)
    const start=initial(l)
    if(points.filter((_,i)=>{const h=reef.cast(start,i);return h&&!h.blocked}).length<2)continue
    const path=reef.solve(start,target)
    if(!path||path.length!==target)continue
    let s=start,via=false,moved=false,reflected=false
    for(const i of path){
      const h=reef.cast(s,i)!
      via ||= h.next.via!==undefined && !!h.next.left
      moved ||= !!s.high&&!!(h.caught&1)
      if(mirror){
        const plain=new Reef({...l,mirror:0}).cast(s,i)!
        reflected ||= !!((h.caught|h.popped)&blue&~(plain.caught|plain.popped))
      }
      s=h.next
    }
    if((gates&&!via)||(drift&&!moved)||(mirror&&!reflected))continue
    if(new Set(path).size<Math.ceil(target*.5))continue
    return l
  }
  throw Error('No design for '+k)
}
const puzzles=Array.from({length:60},(_,i)=>{
  const l=i%10===0&&i<30?demo[i/10]:design(i)
  const path=new Reef(l).solve()
  if(!path||path.length!==l.par)throw Error('Check '+i+' '+path)
  if(i%10===0||i%10===9)console.log(i+1,path.join(','))
  return l
})
writeFileSync('starweave/src/tides.json',JSON.stringify(puzzles))
