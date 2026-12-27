export const skins=[
  {name:'晴海初遇',cost:0,sea:0,base:'#1bbef0',deep:'#073780',edge:'#b3ffff',silk:'#ff392c',dark:'#ac0c22',wake:'#b7ffff'},
  {name:'桃花来信',cost:3,sea:21,base:'#ff93b9',deep:'#ad2079',edge:'#fff5dc',silk:'#35eec5',dark:'#00778e',wake:'#ffbfdf'},
  {name:'青柠汽水',cost:18,sea:7,base:'#85ec64',deep:'#008a88',edge:'#fbffbf',silk:'#ffae1f',dark:'#d65b12',wake:'#c9ff7f'},
  {name:'见习船长',cost:48,sea:20,base:'#3280ba',deep:'#101641',edge:'#affbff',silk:'#ff4b39',dark:'#8a1023',wake:'#ffe194'},
  {name:'月牙晚安',cost:108,sea:13,base:'#c39cff',deep:'#4e219c',edge:'#ffdefc',silk:'#ffbaeb',dark:'#8a41ca',wake:'#f2cbff'},
  {name:'锦鲤灯市',cost:216,sea:6,base:'#ff8259',deep:'#cc1726',edge:'#fff2c3',silk:'#ffd14b',dark:'#b93708',wake:'#ffa884'},
  {name:'冰海精灵',cost:360,sea:22,base:'#9beaff',deep:'#304fc7',edge:'#ffffff',silk:'#726aff',dark:'#153298',wake:'#bafcff'},
  {name:'星轨旅人',cost:540,sea:17,base:'#6055cf',deep:'#130e52',edge:'#f5baff',silk:'#33dacc',dark:'#29399e',wake:'#e9abff'},
  {name:'金羽朝阳',cost:720,sea:23,base:'#ffbf27',deep:'#d6122a',edge:'#fffbc0',silk:'#f8411b',dark:'#9c1027',wake:'#ffde70'}
]
type C=CanvasRenderingContext2D
const {PI,cos,sin}=Math
function path(c:C,d:string,fill:string|CanvasGradient,line='#fff8c6',weight=1.6){
  const shape=new Path2D(d)
  c.fillStyle=fill;c.fill(shape)
  c.strokeStyle=line;c.lineWidth=weight;c.stroke(shape)
}
function dot(c:C,x:number,y:number,r:number,col:string){
  c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=col;c.fill()
}
function flower(c:C){
  for(let i=0;i<5;i++){
    c.rotate(PI*.4)
    path(c,'M0 2Q-17 -11 -5 -18L0 -15L5 -18Q17 -11 0 2','#ffe6f5','#fffafc')
    dot(c,0,-7,3,'#ff85ad')
  }
  dot(c,0,0,6,'#ffba20');dot(c,-1,-1,2.5,'#fff6aa')
}
function ice(c:C){
  for(let i=0;i<6;i++){
    c.rotate(PI/3)
    path(c,'M0 0V-18M-6 -14L0 -8L6 -14','transparent','#efffff',2.6)
  }
  dot(c,0,0,4,'#80ffff')
}
export function mark(c:C,id:number,t:number,x:number,y:number){
  c.save();c.translate(x,y);c.rotate(.09*sin(t*2))
  if(id===1)flower(c)
  if(id===2){
    dot(c,0,0,16,'#fffced');dot(c,0,0,14,'#fed73e')
    for(let i=0;i<8;i++){c.rotate(PI/4);path(c,'M0 0V-13','transparent','#fffaca',2)}
  }
  if(id===3){
    path(c,'M0 -10V14M-8 -6H8M-13 4Q0 23 13 4M-13 9L-13 3L-8 6M13 9L13 3L8 6','transparent','#ffdc71',3)
    dot(c,0,-12,5,'#ffdc71');dot(c,0,-12,2.6,'#144272')
  }
  if(id===4)path(c,'M8 -15C-10 -7 -4 11 13 9C-2 30 -29 -8 8 -15','#fff294')
  if(id===5){
    path(c,'M-13 -10Q-10 -24 4 -12Q21 -4 12 0Q11 13 -4 12Q-10 1 -13 -10','#fff4d2','#fff6d6')
    dot(c,1,-6,7,'#ff4127');dot(c,23,-13,4,'#ffcc43')
  }
  if(id===6)ice(c)
  if(id===7){
    path(c,'M-16 0L-6 -10L10 4L24 -12','transparent','#ffcdff')
    for(const [x,y] of [[-16,0],[-6,-10],[10,4],[24,-12]]){dot(c,x,y,6,'#ffadf960');dot(c,x,y,3.4,'#fffdf5')}
  }
  if(id===8){
    for(let i=0;i<3;i++){
      path(c,'M-24 5Q0 0 34 -20Q16 6 -24 5','#ffe259','#fffbb2')
      c.rotate(.28)
    }
    dot(c,5,-2,6,'#ba1025');dot(c,5,-4,2.3,'#fff9bb')
  }
  c.restore()
}
export function crest(c:C,id:number,t:number){
  c.save();c.translate(0,-51)
  const g=c.createLinearGradient(0,-40,0,4)
  g.addColorStop(0,'#ffffd0');g.addColorStop(.54,'#ffce30');g.addColorStop(1,'#d94b12')
  if(id===1){c.translate(36,0);c.scale(1.24,1.24);flower(c)}
  if(id===2){
    c.rotate(.12*sin(3*t))
    path(c,'M0 3Q-24 3 -27 -26Q0 -26 0 3M0 3Q-2 -32 32 -35Q31 -4 0 3','#66d731','#eeffae',2)
    path(c,'M-17 -18L0 3L20 -24','transparent','#268557',2)
  }
  if(id===3){
    c.rotate(.13)
    path(c,'M-34 -4C-78 -51 74 -51 34 -4L25 3H-25Z','#fffaf0','#153163',2.5)
    path(c,'M-32 -8Q0 -14 32 -8L29 2Q0 17 -29 2Z','#122247','#ffcb4c',2)
    dot(c,0,-20,10,'#0b3e69');mark(c,3,t,0,-18)
  }
  if(id===4){
    path(c,'M-35 0Q-9 -62 56 -23Q40 -20 33 -6Q-2 -12 -35 0','#a57bff','#ddd5ff',2.5)
    path(c,'M-36 1Q0 -16 35 -2L32 7Q0 -2 -32 10Z','#ffdef8','#fffbfd',2)
    dot(c,55,-20+3*sin(3*t),10,'#fff3b4')
  }
  if(id===5){
    for(const s of [-1,1]){
      c.save();c.scale(s,1)
      path(c,'M4 2Q19 -32 46 -25Q35 -3 4 7',g)
      path(c,'M5 4Q42 0 48 -11Q43 8 5 8','#ee2527')
      c.restore()
    }
    dot(c,0,-5,13,'#ffe47e');dot(c,0,-5,9,'#fa3621');dot(c,-3,-8,3.5,'#fff6d9')
  }
  if(id===6||id===8){
    path(c,'M-37 -28L-18 -15L0 -46L18 -15L37 -28L29 2Q0 10 -29 2Z',id===6?'#90f4ff':g,'#fffdea',2.6)
    path(c,'M0 -30L10 -12L0 2L-10 -12Z',id===6?'#6867ff':'#cf1c2b')
    for(const x of [-37,37])dot(c,x,-28,4,'#ffffeb')
    if(id===8)for(const side of [-1,1]){
      c.save();c.scale(side,1)
      path(c,'M21 2Q40 -23 54 -44Q58 -16 21 2',g)
      path(c,'M27 6Q41 -11 63 -14Q51 5 27 6',g)
      c.restore()
    }
  }
  if(id===7){
    c.translate(0,-22+4*sin(t*2));c.rotate(-.2)
    c.beginPath();c.ellipse(0,0,50,12,0,0,PI*2);c.lineWidth=3;c.strokeStyle='#ffe89c';c.stroke()
    dot(c,50*cos(t*1.7),12*sin(t*1.7),7,'#fff4a8')
    dot(c,0,0,16,'#ffe6ff');dot(c,-2,1,14,'#976bfc');dot(c,-6,-4,5,'#f8fcff')
  }
  c.restore()
}
