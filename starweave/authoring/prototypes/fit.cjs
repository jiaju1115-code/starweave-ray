require('node:fs').mkdirSync('./.local/experiments', {recursive:true})
const b=require('../../src/levels.json');
const {Reef,initial,isCurrent,cross}=require('../../src/reef.ts');
function d(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
function assess(l){
 const reef=new Reef(l),path=reef.solve()
 if(path?.length!==l.par)return false
 if(l.currents&&!path.some(i=>isCurrent(l,i)))return false
 if(l.pulse){let s=initial(l),t=false;for(const i of path){if(reef.cast({...s,asleep:false},i).blocked)t=true;s=reef.cast(s,i).next}if(!t)return false}
 return true
}
for(let n=60;n<120;n++){
 const l=b.story[n], [a,z]=l.points, m=p=>Math.abs(cross(a,z,p))/d(a,z)
 const get=()=>[...l.thorns,...l.stars]
 const check=()=>get().filter(p=>m(p)<25)
 const bad=check()
 if(!bad.length)continue
 const changes=[]
 for(const old of bad){
 const babies=[]
 for(let x=45;x<=315;x+=3)for(let y=45;y<=315;y+=3){
  const p=[x,y]
  if(m(p)<25||d(p,old)>63||l.points.some(q=>d(p,q)<56)||get().some(q=>q!==old&&d(p,q)<54))continue
  if(l.twins&&old!==l.stars[0]&&old!==l.stars[1]&&Math.abs(cross(l.stars[0],l.stars[1],p))/d(l.stars[0],l.stars[1])<27&&Math.max(d(p,l.stars[0]),d(p,l.stars[1]))<d(l.stars[0],l.stars[1]))continue
  let least=360,changes=0
  l.points.forEach((v,i)=>l.points.slice(i+1).forEach(w=>{least=Math.min(least,Math.abs(cross(v,w,p))/d(v,w));if(Math.sign(cross(v,w,p))!==Math.sign(cross(v,w,old)))changes++}))
  if(least<5)continue
  if(!l.points.some((v,i)=>cross(v,l.points[(i+1)%l.points.length],p)))continue
  babies.push({p,c:d(p,old)-Math.min(15,least)+changes*25})
 }
 const arr=l.thorns.includes(old)?l.thorns:l.stars,idx=arr.indexOf(old)
 for(const {p} of babies.sort((q,r)=>q.c-r.c)){
  arr[idx]=p
  if(assess(l)){changes.push([old,p]);break}
  arr[idx]=old
 }
 }
 console.log(n,check().length?'FAIL':'ok',JSON.stringify(changes))
}
require('fs').writeFileSync('./.local/experiments/fitted.json',JSON.stringify(b))
