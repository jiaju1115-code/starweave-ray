export type Point = [number, number]
export type Level = {
  points: Point[]
  stars: Point[]
  thorns: Point[]
  shells: number
  twins: boolean
  // If a lock mask exists, the final star is its key.
  locks?: number
  currents?: number
  pulse?: boolean
  mirror?: number  // Cyan stars can only be collected by the reflected triangle.
  drift?: Point    // Alternate position of star zero after odd-numbered casts.
  gates?: [number,number]
  notes?:number // first N stars play in order, at most one per cast
  lamps?:number // every pass toggles the corresponding lanterns
  dock?:number  // last landing must be at this node
  par: number
}
export type State = { a: number; b: number; left: number; shells: number; asleep: boolean; high?: boolean; via?:number }
export const flip=([x,y]:Point):Point=>[360-x,y]
export const starAt=(l:Level,s:State,i:number)=>!i&&s.high&&l.drift?l.drift:l.stars[i]
export type Net = { next: State; caught: number; popped: number; blocked: number; single: boolean; dimmed?: number }
export const finished=(l:Level,s:State)=>!s.left&&(l.dock===undefined||s.b===l.dock)
export const nextNote=(l:Level,s:State)=>{
  const left=s.left&((1<<(l.notes??0))-1)
  return left&-left
}
export const initial = (l: Level): State => ({ a: 0, b: 1, left: (1 << l.stars.length) - 1, shells: l.shells, asleep:false })
export const hasKey = (l:Level,s:State) => !!l.locks && !!(s.left & (1 << (l.stars.length-1)))
export const isCurrent = (l:Level,i:number) => !!((l.currents ?? 0) & (1<<i))
export const cross = (a: Point, b: Point, c: Point) => (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])
export function inside(a: Point, b: Point, c: Point, p: Point) {
  const sign = Math.sign(cross(a,b,c))
  return sign !== 0 && sign * cross(a,b,p) >= 0 && sign * cross(b,c,p) >= 0 && sign * cross(c,a,p) >= 0
}
export function count(n: number) {
  let i = 0
  for (; n; n &= n-1) i++
  return i
}

// The three vertices define the net. Only its last edge survives the cast.
// Cache triangle contents, independent of which stars are still in the sea.
export class Reef {
  private table: { stars: number; high:number; thorns: number }[] = []
  constructor(readonly level: Level) {
    const {points, stars, thorns} = level
    for (const a of points) for (const b of points) for (const c of points) {
      const mask = (items: Point[]) => items.reduce((v,p,i) => inside(a,b,c,p) ? v | (1<<i) : v, 0)
      const blue=level.mirror??0
      const visible=(mask(stars)&~blue)|(blue?mask(stars.map(flip))&blue:0)
      const high=level.drift?(visible&~1)|Number(inside(a,b,c,level.drift)):visible
      this.table.push({stars:visible,high,thorns:mask(thorns)})
    }
  }
  cast(s: State, i: number): Net | null {
    const n = this.level.points.length
    if (!Number.isInteger(i) || i < 0 || i >= n || i === s.a || i === s.b) return null
    const hit = this.table[(s.a*n+s.b)*n+i]
    // The lock opens AFTER the cast that collects the key, even if both lie inside.
    const covered=s.high?hit.high:hit.stars
    const dimmed=covered&(this.level.lamps??0)&~s.left
    let stars = covered & s.left & ~(hasKey(this.level,s) ? this.level.locks! : 0)
    if(this.level.notes)stars&=~((1<<this.level.notes)-1)|nextNote(this.level,s)
    const single = this.level.twins && (stars & 3) !== 3 && !!(stars & 3)
    if (single) stars &= ~3
    const popped = stars & s.shells, caught = stars & ~s.shells
    if (!s.asleep && hit.thorns) return { next:s, caught:0, popped:0, blocked:hit.thorns, single:false }
    const a=isCurrent(this.level,i)?s.a:s.b
    const asleep=!!this.level.pulse && !s.asleep
    const next:State={a,b:i,left:(s.left & ~caught)|dimmed,shells:s.shells & ~popped,asleep}
    if(this.level.drift)next.high=!s.high
    const pair=this.level.gates
    if(pair?.includes(i)){
      const exit=pair[i===pair[0]?1:0]
      if(exit!==a){next.b=exit;next.via=i}
    }
    return {next,caught,popped,blocked:0,single,dimmed}
  }

  // Breadth first search includes empty casts, which may be needed for positioning.
  solve(start: State = initial(this.level), limit = Infinity): number[] | null {
    if (finished(this.level,start)) return []
    const key = (s: State) => (((s.left*256+s.shells)*16+s.a)*16+s.b)*4+Number(s.asleep)*2+Number(!!s.high)
    const seen = new Set([key(start)])
    const q = [{state:start,path:[] as number[]}]
    for (let i=0; i<q.length; i++) {
      const {state,path} = q[i]
      if (path.length >= limit) break
      for (let t=0; t<this.level.points.length; t++) {
        const hit = this.cast(state,t)
        if (!hit || hit.blocked) continue
        if (finished(this.level,hit.next)) return [...path,t]
        const id = key(hit.next)
        if (seen.has(id)) continue
        seen.add(id)
        q.push({state:hit.next,path:[...path,t]})
      }
    }
    return null
  }
}

export const chapters = [
  ['晴沙湾','三颗珍珠织成一张网','晨光'],
  ['海胆礁','避开紫色海胆','珊瑚'],
  ['泡泡泉','泡泡里的星要网两次','薄荷'],
  ['双子屿','粉线相连的两颗星要一起网住','樱霞'],
  ['琉璃渊','先破泡泡，再收双星','冰晶'],
  ['极光海','避开海胆，带回所有星星','极光'],
  ['灯火港','先收星钥匙，下一网才能收锁星','灯火'],
  ['翠藻林','点回潮珠，亮线会留住原来的珍珠','翡翠'],
  ['酣梦谷','海胆每步睡醒交替，睡着时可入网','月白'],
  ['风铃庭','用回潮珠换线，绕到钥匙旁','绯红'],
  ['鲸歌城','趁海胆睡着，穿过它身边','海蓝'],
  ['星落天池','找准时机，点亮最后的星门','星芒']
]
export const names = [
  '第一张网','乘着水流','一网两星','左右摇摆','沿岸漫游','回旋浪','迎风转弯','浅海花园','潮水来信','星光初绽',
  '别碰尖刺','险礁','从旁绕过','海草迷宫','沉船背后','借道','深蓝转角','避风港','礁石间隙','小心尾巴',
  '轻轻戳破','再来一次','两层浪','气泡花园','泉眼','起起落落','蓝色漩涡','泡沫列车','梦的碎片','云下之海',
  '形影不离','相向而行','有你有我','双生珊瑚','约定','合奏曲','隔海相望','交错航线','环抱','彼此照亮',
  '坠落的月','镜中双影','流光口袋','水晶宫','沉入梦里','白鲸之路','玻璃花房','水母舞会','月光长廊','黎明以前',
  '北方来客','远海微光','繁星入梦','无声烟火','折返潮','星河旅行','逐光而行','海天相接','最后的浪','织成星海',
  '港口的钥匙','小小锁匠','桥下拾光','檐下风灯','金鱼引路','水巷人家','双锁连环','花灯会','泊船夜话','万家灯火',
  '回潮初现','原地转身','青藤绕指','叶间隙','水草秋千','翡翠丝带','小海马','逆流而上','旋转花园','林中回响',
  '嘘，睡着了','一枕浪花','空网入梦','合眼时分','月牙摇篮','星夜漫步','软绵绵','梦的出口','安眠曲','天光微亮',
  '穿过风铃','丝线牵铃','叮当作响','绸缎之舞','游鱼捎信','檐角落花','金色回廊','晚霞的锁','潮声和弦','暮钟三响',
  '远方的鲸歌','白浪翻飞','潜入古城','高塔之影','双星归巢','翅下微光','藏在潮里','深海和鸣','守夜人','鲸落花开',
  '天池倒影','金环初升','流星小径','小小星云','绕过月亮','长夜将尽','星门的锁','万里归航','日月同辉','星海之约'
]
