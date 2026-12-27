require('node:fs').mkdirSync('./.local/experiments', {recursive:true})
const {Reef,initial,isCurrent}=require('../../src/reef.ts')
const fs=require('node:fs')
const orig=require('./118.json')
let seed=985
const random=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
for(let t=0;t<50000;t++){
  const l=JSON.parse(JSON.stringify(orig)), rot=([x,y])=>[360-y,360-x]
  l.par=10
  for(const k of ['points','stars','thorns'])l[k]=l[k].map(rot)
  l.currents=(1<<Math.floor(random()*7))|(1<<Math.floor(random()*7));const k=Math.floor(random()*7);[l.points[1],l.points[k]]=[l.points[k],l.points[1]]
  l.shells=92
  const pick=[Math.round(random()*250+55),Math.round(random()*250+55)]
  if([...l.points,...l.stars,...l.thorns].some(([x,y])=>Math.hypot(pick[0]-x,pick[1]-y)<56))continue
  l.stars.splice(6,0,pick)
  if(t%2){[l.stars[6],l.stars[7]]=[l.stars[7],l.stars[6]]}
  if(t%3===1){l.locks=96;l.shells=28}
  const reef=new Reef(l)
  const path=reef.solve(initial(l),10)
  if(path?.length===10&&path.some(i=>isCurrent(l,i))){
    console.log(l,path)
    fs.writeFileSync('./.local/experiments/119.json',JSON.stringify(l));break
  }
}
