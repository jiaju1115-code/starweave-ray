import {test} from 'node:test'
import assert from 'node:assert/strict'
import {extra,levels,replay,clean,exportRecords,mergeRecords,collection} from '../src/save'
import {tideNames} from '../src/tides'
import {Reef,initial,finished,type Point,type Level} from '../src/reef'

// Independent rules in coordinate space. Each star has 0, 1 or 2 hits left.
const area=([a,b]:Point,[c,d]:Point,[x,y]:Point)=>Math.abs(a*(d-y)+c*(y-b)+x*(b-d))
function shortest(l:Level){
  const seen=new Set<string>(), queue=[{a:0,b:1,steps:0,hp:l.stars.map((_,j)=>1+((l.shells>>j)&1))}]
  for(let k=0;k<queue.length;k++){
    const {a,b,steps,hp}=queue[k]
    const turn=l.drift?steps%2:0
    const id=[a,b,turn,...hp].join('/')
    if(seen.has(id))continue
    seen.add(id)
    const A=l.points[a],B=l.points[b]
    for(const [i,C] of l.points.entries()){
      if(i===a||i===b)continue
      const value=area(A,B,C)
      const hit=(p:Point)=>value>0&&area(A,B,p)+area(A,C,p)+area(B,C,p)===value
      if(l.thorns.some(hit))continue
      const after=hp.map((n,j)=>{
        const p=turn&&j===0?l.drift!:l.stars[j]
        if(j<(l.notes??0)&&hp.slice(0,j).some(Boolean))return n
        if((l.lamps??0)&1<<j)return hit(p)?1-n:n
        return n&&hit((l.mirror??0)&1<<j?[360-p[0],p[1]]:p)?n-1:n
      })
      if(!after.some(Boolean)&&(l.dock===undefined||i===l.dock))return steps+1
      const gate=l.gates?.find(v=>v!==i)
      const end=gate!==undefined&&gate!==b&&l.gates?.includes(i)?gate:i
      queue.push({a:b,b:end,steps:steps+1,hp:after})
    }
  }
  return Infinity
}
test('奇潮 60 关独立最短解、镜像专属收集、移动目标与穿门续玩',()=>{
  assert.equal(extra.length,120)
  assert.equal(new Set(tideNames).size,120)
  assert.equal(new Set(extra.map(l=>JSON.stringify(l.points))).size,120)
  for(const [index,l] of extra.slice(0,60).entries()){
    assert.equal(shortest(l),l.par,'独立求解 '+index)
    const reef=new Reef(l),path=reef.solve()!
    assert.equal(path.length,l.par)
    let s=initial(l),teleported=false,drifted=false,reflected=false
    for(const [j,i] of path.entries()){
      const net=reef.cast(s,i)!
      assert.ok(!net.blocked)
      if(l.mirror){
        const ordinary=new Reef({...l,mirror:0}).cast(s,i)!
        reflected ||= !!((net.popped|net.caught)&l.mirror&~(ordinary.popped|ordinary.caught))
      }
      drifted ||= !!s.high&&!!(net.caught&1)
      teleported ||= net.next.b!==i&&!!net.next.left
      if(j<path.length-1)assert.deepEqual(replay(l,path.slice(0,j+1))[j+1],net.next)
      s=net.next
    }
    assert.equal(s.left,0)
    assert.equal(teleported,!!l.gates)
    assert.equal(drifted,!!l.drift)
    assert.equal(reflected,!!l.mirror)
  }
})
test('奇潮可任意选关，传送存入口，旧版备份与稀疏新备份可合并',()=>{
  const p=clean({tideRoutes:extra.map((_,i)=>i===20?[2]:[])},5)
  assert.equal(replay(extra[20],p.tideRoutes[20])[1].b,3)
  p.tideBest[55]=extra[55].par
  const dest=clean(null,5)
  assert.ok(mergeRecords(dest,exportRecords(p)))
  assert.deepEqual(dest.tideBest,p.tideBest)
  assert.ok(mergeRecords(dest,'SW1-333'))
  assert.equal(dest.index,3)
  assert.equal(dest.tideBest[55],p.tideBest[55])
  assert.ok(!mergeRecords(dest,'SW1-333/T09'))
  const max=clean({best:levels.map(l=>l.par),tideBest:extra.map(l=>l.par)},5)
  assert.ok(exportRecords(max).length<=320)
  assert.ok(mergeRecords(dest,exportRecords(max)))
  assert.deepEqual(dest.best,max.best)
  assert.deepEqual(dest.tideBest,max.tideBest)
})
test('星歌六十关独立最短解，逐步核对编号、灯火、归港和续玩',()=>{
  let switches=0,returnTrips=0
  for(const [k,l] of extra.slice(60).entries()){
    assert.equal(shortest(l),l.par,'星歌 '+(k+1))
    const r=new Reef(l),path=r.solve()!
    assert.equal(path.length,l.par)
    let s=initial(l)
    for(const [j,i] of path.entries()){
      assert.ok(!finished(l,s))
      if(!s.left)returnTrips++
      const h=r.cast(s,i)!
      const mask=(1<<(l.notes??0))-1,need=s.left&mask
      if(h.caught&mask)assert.equal(h.caught&mask,need&-need)
      if(h.dimmed)switches++
      if(j<path.length-1)assert.deepEqual(replay(l,path.slice(0,j+1))[j+1],h.next)
      s=h.next
    }
    assert.ok(finished(l,s))
  }
  assert.ok(switches>=8&&returnTrips>0)
})
test('皮肤按最高成绩解锁，拒绝越级装备，旧备份和全满星可往返',()=>{
  assert.equal(clean({skin:1,best:[1]},1).skin,1)
  assert.equal(clean({skin:1,best:[2],dailyBest:1},1).skin,0)
  const p=clean({skin:8},1)
  assert.equal(p.skin,0)
  assert.ok(mergeRecords(p,'SW1-/T'+'3'.repeat(60)))
  assert.equal(collection(p),180)
  assert.equal(p.tideBest[60],0)
  assert.ok(mergeRecords(p,'SW1-'+'3'.repeat(120)+'/T'+'3'.repeat(120)))
  p.skin=8
  assert.equal(collection(p),720)
  assert.equal(clean(p,1).skin,8)
  assert.ok(mergeRecords(p,'SW1-11'))
  assert.equal(collection(p),720)
})
