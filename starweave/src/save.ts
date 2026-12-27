import {Reef,initial,chapters,finished, type Level, type State, type Point} from './reef'
import {skins} from './skins'
import banks from './levels.json'
import shoals from './tides.json'
import song from './song.json'
export const extra=[...shoals,...song] as Level[]
export const levels = banks.story as Level[]
const slot = 'starweave.1'
export const int=(n:unknown, max:number,min=0):n is number=>typeof n==='number' && Number.isInteger(n) && n>=min && n<=max
export function today(d = new Date()) {
  return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)
}
export function challenge(day:number):Level {
  const count=banks.daily.length
  const l=banks.daily[((day*31)%count+count)%count] as Level
  const angle=Math.floor(day/count)%8
  const twist=([x,y]:Point):Point=>{
    if(angle&1)x=360-x
    if(angle&2)y=360-y
    return angle&4 ? [y,x] : [x,y]
  }
  return {...l,points:l.points.map(twist),stars:l.stars.map(twist),thorns:l.thorns.map(twist)}
}
export function replay(l:Level,path:unknown) {
  const history:State[]=[initial(l)]
  const reef=new Reef(l)
  if(Array.isArray(path)&&path.length<l.par+2) for(const node of path) {
    const net=reef.cast(history[history.length-1],node)
    if (!net || net.blocked || finished(l,net.next)) break
    history.push(net.next)
  }
  return history
}
export type Progress = {
  skin:number,
  tideBest:number[], tideRoutes:number[][],
  best:number[], index:number, route:number[], day:number, dailyBest:number, dailyRoute:number[],
  music:boolean, audio:boolean, motion:boolean, net:number
}
export function collection(p:Pick<Progress,'best'|'tideBest'>){
  const sum=(bank:Level[],moves:number[])=>moves.reduce((n,v,i)=>n+(v?bank[i].par+3-v:0),0)
  return sum(levels,p.best)+sum(extra,p.tideBest)
}
export function unlocked(p:Progress){
  const i=p.best.findIndex(n=>!n)
  return i<0?levels.length-1:i
}
export function clean(raw:Partial<Progress> | null,day:number):Progress {
  const best=levels.map((l,i)=>{
    const n=raw?.best?.[i]
    return int(n,l.par+2,l.par)?n:0
  })
  const gap=best.indexOf(0)
  if(gap!==-1)best.fill(0,gap)
  const max=gap<0?levels.length-1:gap
  const finishedFirstTrip=raw?.best?.length===60 && gap===60 && !raw.route?.length
  const index=!finishedFirstTrip && int(raw?.index,max)?raw.index:max
  const same=raw?.day===day, daily=challenge(day)
  const net=raw?.net===chapters.length&&best.every((n,i)=>n===levels[i].par)
    ?chapters.length:int(raw?.net,chapters.length-1)&&(!raw.net||best[raw.net*10-1])?raw.net:0
  const path=(l:Level,r:unknown)=>Array.isArray(r)&&r.length?replay(l,r).slice(1).map(s=>s.via??s.b):[]
  const tideBest=extra.map((l,i)=>{
    const n=raw?.tideBest?.[i]
    return int(n,l.par+2,l.par)?n:0
  })
  const tideRoutes=extra.map((l,i)=>path(l,raw?.tideRoutes?.[i]))
  const skin=int(raw?.skin,skins.length-1)&&skins[raw.skin].cost<=collection({best,tideBest})?raw.skin:0
  return {best,tideBest,tideRoutes,skin,index,route:path(levels[index],raw?.route),day,
    dailyBest:same&&int(raw?.dailyBest,daily.par+2,daily.par)?raw.dailyBest:0,
    dailyRoute:same?path(daily,raw?.dailyRoute):[],music:raw?.music!==false,
    audio:raw?.audio!==false,motion:raw?.motion!==false,net}
}
export function read():Progress {
  try {return clean(JSON.parse(localStorage.getItem(slot)||'null'),today())}
  catch { return clean(null,today()) }
}
export function write(save:Progress) {
  try {localStorage.setItem(slot,JSON.stringify(save));return true}
  catch {return false}
}

// Optional fixed-width tide section permits gaps between solved puzzles.
export function exportRecords(p:Progress) {
  const digits=p.best.map((n,i)=>n?String(levels[i].par+3-n):'').join('')
  const tide=p.tideBest.slice(0,p.tideBest.slice(60).some(Boolean)?120:60).map((n,i)=>n?String(extra[i].par+3-n):'0').join('')
  return 'SW1-'+(digits.match(/.{1,10}/g)?.join('-')||'')+(p.tideBest.some(Boolean)?'/T'+tide:'')
}
export function mergeRecords(p:Progress,code:string) {
  const [digits,tide,...rest]=code.toUpperCase().replace(/[\s-]/g,'').split('/T')
  if(rest.length||tide!==undefined&&(!/^[0123]+$/.test(tide)||![60,extra.length].includes(tide.length)))return false
  if(!/^SW1[123]*$/.test(digits)||digits.length>levels.length+3||(digits==='SW1'&&!tide?.match(/[123]/)))return false
  if(tide)for(const [i,d] of [...tide].entries()){
    const n=extra[i].par+3-Number(d)
    if(d!=='0'&&(!p.tideBest[i]||n<p.tideBest[i]))p.tideBest[i]=n
  }
  const before=unlocked(p)
  for(const [i,d] of [...digits.slice(3)].entries()) {
    const n=levels[i].par+3-Number(d)
    if(!p.best[i]||n<p.best[i])p.best[i]=n
  }
  if(unlocked(p)>before){p.index=unlocked(p);p.route=[]}
  return true
}
