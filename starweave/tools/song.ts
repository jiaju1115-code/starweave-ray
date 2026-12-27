import {Reef,initial,cross,type Point,type Level} from '../src/reef'
import {writeFileSync} from 'node:fs'

const pars=[
  [2,3,3,4,4,5,5,6,6,7],
  [2,2,3,3,4,4,4,5,5,6],
  [2,3,3,4,4,4,5,5,6,7],
  [3,3,4,4,5,5,6,6,7,8],
  [3,4,4,5,5,5,6,6,7,8],
  [4,4,5,5,6,6,7,8,9,10]
]
const intro:Level[]=[
  {points:[[48,296],[308,296],[55,55],[300,59]],stars:[[117,209],[227,129]],shells:0,twins:false,thorns:[],par:2,notes:2},
  {points:[[53,51],[60,305],[188,119],[310,262],[263,40]],stars:[[129,105],[103,209],[205,215]],shells:0,twins:false,thorns:[],par:2,lamps:7},
  {points:[[303,78],[284,308],[50,232],[85,57],[183,30]],stars:[[165,207]],shells:0,twins:false,thorns:[],par:2,dock:3}
]
const distance=([x,y]:Point,[a,b]:Point)=>Math.hypot(x-a,y-b)
function make(k:number):Level{
  const area=Math.floor(k/10), j=k%10,par=pars[area][j]
  if(j===0&&area<3)return intro[area]
  let seed=712659+k*301
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=(n:number)=>Math.floor(n*random())
  for(let t=0;t<6500;t++){
    const n=5+pick(2)+(par>5?1:0)
    const notes=[0,3,5].includes(area)?Math.min(area===0?5:4,Math.max(2,par-pick(3))):0
    const lights=[1,3,4,5].includes(area)?Math.min(7-notes,Math.max(2,par-pick(3)+(notes?-1:1))):0
    const lamps=((1<<lights)-1)<<notes
    const total=Math.min(7,notes+lights+(area===2?Math.max(2,par-1):par>3?pick(3):0))
    const thorns=j>=5&&t%3!==1?1:0
    const angle=random()*Math.PI
    const points:Point[]=Array.from({length:n},(_,i)=>{
      const a=angle+Math.PI*2*(i+.28*random())/n
      const r=(136+13*random())/Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a)))**.78
      return [Math.round(180+Math.cos(a)*r),Math.round(180+Math.sin(a)*r)]
    })
    if(j%3===2)[points[1],points[3]]=[points[3],points[1]]
    const items:Point[]=[]
    for(let a=0;a<260&&items.length<total+thorns;a++){
      const p:Point=[50+pick(261),50+pick(261)]
      if([...points,...items].some(q=>distance(q,p)<58))continue
      if(points.some((u,i)=>points.some((v,m)=>m>i&&Math.abs(cross(u,v,p))/distance(u,v)<(i===0&&m===1?25:4))))continue
      items.push(p)
    }
    if(items.length!==total+thorns)continue
    const l:Level={points,stars:items.slice(0,total),thorns:items.slice(total),twins:false,shells:0,par}
    if(notes)l.notes=notes
    if(lamps)l.lamps=lamps
    if([2,4,5].includes(area))l.dock=2+pick(n-2)
    if(total>lights+notes&&j>4)l.shells=1<<(total-1)
    const reef=new Reef(l),start=initial(l)
    const path=reef.solve(start,par)
    if(!path||path.length!==par||new Set(path).size<Math.ceil(par/2))continue
    if(notes&&new Reef({...l,notes:0}).solve(start,par-1)===null&&j>=4)continue
    if(l.dock!==undefined&&j%2===1&&!new Reef({...l,dock:undefined}).solve(start,par-1))continue
    let s=start,conflict=false,dim=false
    for(const i of path){
      conflict ||= points.some((_,m)=>!!reef.cast(s,m)?.dimmed)
      const hit=reef.cast(s,i)!
      dim ||= !!hit.dimmed
      s=hit.next
    }
    if(lamps&&(!conflict||(j===6||j===9)&&!dim))continue
    if(points.filter((_,i)=>{const hit=reef.cast(start,i);return !!hit&&!hit.blocked}).length<2)continue
    return l
  }
  throw Error('No stage '+k)
}
const stages=Array.from({length:60},(_,i)=>{
  const l=make(i),path=new Reef(l).solve()
  if(path?.length!==l.par)throw Error('Wrong length '+i)
  if(i%10===9||i%10===0)console.log(i+1,path.join(','))
  return l
})
writeFileSync('starweave/src/song.json',JSON.stringify(stages))
