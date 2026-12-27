import {test} from 'node:test'
import assert from 'node:assert/strict'
import { Reef, initial, inside, names, type Point, type Level } from '../src/reef'
import {challenge,levels,clean,replay,today,unlocked,mergeRecords,exportRecords} from '../src/save'
import data from '../src/levels.json'

// Separate area test and iterative deepening on tuples, independent of the game's mask cache.
function verify(l:Level) {
  const {points,stars,thorns,twins}=l
  const area=(a:Point,b:Point,c:Point)=>Math.abs(a[0]*(b[1]-c[1])+b[0]*(c[1]-a[1])+c[0]*(a[1]-b[1]))
  const moves=points.map(a=>points.map(b=>points.map(c=>{
    const tot=area(a,b,c)
    const hit=(p:Point)=>!!tot&&area(p,b,c)+area(a,p,c)+area(a,b,p)===tot
    const hits=stars.map(hit)
    if(twins&&hits[0]!==hits[1])hits[0]=hits[1]=false
    return {blocked:thorns.some(hit),hits}
  })))
  const lives=stars.map((_,i)=>1+((l.shells>>>i)&1))
  const cache=new Map<string,number>()
  function better(a:number,b:number,v:number[],steps:number):boolean{
    if(!v.some(Boolean))return true
    const sleep=l.pulse && (l.par-1-steps)%2===1
    const id=[a,b,...v,Number(sleep)].join('.')
    if(!steps || (cache.get(id)??-1)>=steps)return false
    cache.set(id,steps)
    return moves[a][b].some(({hits,blocked},i)=>{
      if(i===a||i===b||blocked&&!sleep)return false
      const next=(l.currents??0)&(1<<i)?a:b
      return better(next,i,v.map((n,j)=>hits[j]&&n&&!(v[v.length-1]&&((l.locks??0)&1<<j))?n-1:n),steps-1)
    })
  }
  assert.equal(better(0,1,lives,l.par-1),false)
  const reef=new Reef(l)
  const path=reef.solve()
  assert.ok(path)
  assert.equal(path.length,l.par)
  let s=initial(l)
  let crossed=false,turned=false
  for(const [step,i] of path.entries()) {
    const {hits,blocked}=moves[s.a][s.b][i]
    assert.equal(s.asleep,!!l.pulse && step%2===1)
    assert.ok(!blocked||s.asleep)
    crossed ||= blocked
    const locks=lives[lives.length-1]?l.locks??0:0
    hits.forEach((hit,j)=>{if(hit&&lives[j]&&!(locks&1<<j))lives[j]--})
    const net=reef.cast(s,i)!
    assert.ok(!net.blocked)
    const current=!!((l.currents??0)&1<<i)
    turned ||=current
    assert.equal(net.next.a,current?s.a:s.b)
    assert.equal(net.next.b,i)
    s=net.next
    lives.forEach((n,j)=>{
      assert.equal((s.left>>j)&1,Number(n>0))
      assert.equal((s.shells>>j)&1,Number(n===2))
    })
  }
  assert.equal(s.left,0)
  assert.equal(!!l.pulse,crossed)
  assert.equal(!!l.currents,turned)
  assert.equal(lives.some(Boolean),false)
  assert.ok(replay(l,path).length===l.par)
}
test('边界两种绕向都有效，退化网不收星',()=>{
  const a:Point=[0,0], b:Point=[10,10],c:Point=[20,0]
  for(const p of [[5,5],[10,0],[10,2]] as Point[]){
    assert.ok(inside(a,b,c,p))
    assert.ok(inside(a,c,b,p))
  }
  assert.ok(!inside(a,a,b,[5,5]))
  assert.ok(!inside(a,b,c,[10,11]))
})
test('海胆拦网，不移动、不扣步，忽略无效输入',()=>{
  const reef=new Reef(levels[10]),s=initial(reef.level)
  const blocked=reef.level.points.map((_,i)=>reef.cast(s,i)).find(v=>v?.blocked)
  assert.ok(blocked)
  assert.equal(blocked.next,s)
  for(const i of [-1,0,1,2.5,20,NaN])assert.equal(reef.cast(s,i),null)
})
test('泡泡要两次，单独的双星不能收走',()=>{
  const a=new Reef(levels[20]),b=new Reef(levels[30])
  assert.ok(a.cast(initial(a.level),2)?.popped)
  assert.equal(a.cast(initial(a.level),2)?.caught,0)
  assert.ok(b.cast(initial(b.level),2)?.single)
  assert.equal(b.cast(initial(b.level),2)?.caught,0)
  assert.equal(b.cast(initial(b.level),4)?.caught,3)
})
test('120 关与 96 张每日底图分别核验最短解、回放和几何间距',()=>{
  assert.equal(levels.length,120)
  assert.equal(names.length,120)
  assert.equal(data.daily.length,96)
  for(const l of levels.slice(60)){
    const [[x,y],[u,v]]=l.points
    for(const [a,b] of [...l.stars,...l.thorns]){
      const gap=Math.abs((a-x)*(v-y)-(b-y)*(u-x))/Math.hypot(u-x,v-y)
      assert.ok(gap>=25,'New level has an obscured starting edge')
    }
  }
  const all=[...levels,...data.daily as Level[]]
  assert.equal(new Set(all.map(l=>JSON.stringify(l.points))).size,all.length)
  for (const l of all) {
    assert.ok(l.stars.length<=8&&l.points.length<=10)
    assert.equal((l.locks??0)&(l.shells|(l.twins?3:0)|(1<<(l.stars.length-1))),0)
    verify(l)
    for(const [i,p] of l.points.entries()){
      assert.ok(p.every(v=>v>=22&&v<=338))
      for(const q of l.points.slice(i+1))assert.ok(Math.hypot(q[0]-p[0],q[1]-p[1])>54)
    }
  }
})
test('每日轮换覆盖 768 种布局，午夜更新，主线独立',()=>{
  const day=today(new Date(2026,3,5,23,59))
  assert.equal(today(new Date(2026,3,6,0,1)),day+1)
  const seen=new Set<string>()
  for(let i=0;i<768;i++){
    const l=challenge(day+i)
    seen.add(JSON.stringify(l.points))
    assert.equal(new Reef(l).solve()!.length,l.par)
  }
  assert.equal(seen.size,768)
  const p=clean({day,best:[1],index:1,route:[2],dailyBest:challenge(day).par},day+1)
  assert.equal(p.dailyBest,0)
  assert.deepEqual(p.route,[2])
  assert.equal(unlocked(p),1)
})
test('损坏存档无法解锁后续关，续玩只复原合法移动',()=>{
  const p=clean({best:[1,-2,2],index:12,route:[2,2,42],net:5},82)
  assert.equal(unlocked(p),1)
  assert.equal(p.index,1)
  assert.deepEqual(p.route,[2])
  assert.equal(p.net,0)
  assert.equal(clean(null,4).best.length,120)
})
test('跨设备合并主线成绩，保留较高星级与当日记录',()=>{
  const src=clean({best:levels.map((l,i)=>l.par+i%3)},42)
  const dst=clean({best:[1,2,2],day:42,dailyBest:challenge(42).par},42)
  assert.ok(!mergeRecords(dst,'SW1-3392'))
  assert.ok(mergeRecords(dst,exportRecords(src)))
  assert.equal(dst.dailyBest,challenge(42).par)
  assert.equal(dst.best[1],2)
  assert.deepEqual(dst.best.slice(3),src.best.slice(3))
  assert.equal(unlocked(dst),119)
})
test('星钥匙下一网生效，回潮珠留住旧角，海胆只在有效移动后切换',()=>{
  const gate={...levels[60],stars:[[160,205],[120,218]] as Point[]}
  const first=new Reef(gate).cast(initial(gate),2)!
  assert.equal(first.caught,2)
  assert.equal(first.next.left,1)
  const whirl=new Reef(levels[70])
  assert.equal(whirl.cast(initial(whirl.level),2)!.next.a,0)
  const day=new Reef(levels[80]),s=initial(day.level)
  assert.ok(day.cast(s,3)!.blocked)
  assert.deepEqual(day.cast(s,3)!.next,s)
  const night=day.cast(s,2)!.next
  assert.ok(night.asleep)
  assert.equal(day.cast(night,3)!.next.left,0)
  assert.deepEqual(replay(day.level,[2])[1],night)
})
test('1.0 全通存档与旧备份衔接到第 61 关，拒绝超长记录',()=>{
  const best=levels.slice(0,60).map(l=>l.par)
  const save=clean({best,index:59,net:5},123)
  assert.equal(save.index,60)
  assert.equal(save.net,5)
  assert.equal(save.best[60],0)
  const other=clean(null,123)
  assert.ok(mergeRecords(other,exportRecords(save)))
  assert.deepEqual(other.best,save.best)
  assert.equal(other.index,60)
  assert.ok(!mergeRecords(other,'SW1-'+'3'.repeat(121)))
})
test('虹光星网仅在 120 关全三星时可用',()=>{
  const best=levels.map(l=>l.par)
  assert.equal(clean({best,net:12},123).net,12)
  best[89]++
  assert.equal(clean({best,net:12},123).net,0)
  assert.equal(clean({best,net:11},123).net,11)
})
