require('node:fs').mkdirSync('./.local/experiments', {recursive:true})
const {Reef,initial,isCurrent}=require('../../src/reef.ts')
const fs=require('node:fs')
let seed=340
const r=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
function sample(k){
 const goal=k===119?10:9
 const n=7
 let hist={}
 for(let t=0;t<16000;t++){
  const pts=Array.from({length:n},(_,j)=>{const a=(j+r()*.15)*Math.PI*2/n+(k-110)*.15
    const rad=151/Math.pow(Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),.9)
    return [Math.round(180+rad*Math.cos(a)),Math.round(180+rad*Math.sin(a))]
  })
  let stars=pts.map((p,j)=>{const m=.405+r()*.052;return p.map((x,i)=>Math.round(180+(x+pts[(j+1)%n][i]-360)*m))})
  if(k===109)stars.reverse()
  if(r()<.5){const x=1+Math.floor(r()*6);[pts[1],pts[x]]=[pts[x],pts[1]]}
  const thorns=[[168,118],[164,226]];stars.splice(6,0,[236,180])
  const l={points:pts,stars,thorns,shells:k===109?15:92,twins:k!==109,locks:32,pulse:true,par:goal}
  if(k!==109)l.currents=4|(1<<(3+Math.floor(r()*4)))|(1<<Math.floor(r()*7))
  if([...pts,...stars,...thorns].some((p,i,a)=>a.some((q,j)=>i>j&&Math.hypot(p[0]-q[0],p[1]-q[1])<56)))continue
  const reef=new Reef(l)
  const route=reef.solve(initial(l),goal)
  hist[route?.length]=(hist[route?.length]||0)+1
  if(route?.length!==goal|| l.currents&&!route.some(i=>isCurrent(l,i)))continue
  let state=initial(l),slept=false
  for(const i of route){if(state.asleep&&reef.cast({...state,asleep:false},i).blocked)slept=true;state=reef.cast(state,i).next}
  if(!slept)continue
  console.log(k,JSON.stringify(l),route)
  fs.writeFileSync('./.local/experiments/'+k+'.json',JSON.stringify(l));return
 }
 console.log(k,hist)
}
for(const k of [119])sample(k)
