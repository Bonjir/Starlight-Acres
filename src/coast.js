import * as T from 'three'
import {R,TAU,rng,group,add,peb,cyl,bake} from './geo'

export const shellSpots=[[4.9,0],[1.5,3.1],[-3.95,1.92],[-3.95,-1.92],[1.5,-3.1]]

// The surface and its small props use the same arc-length coordinates as frame().
function bend(g){
  const mesh=bake(g),p=mesh.geometry.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),r=R+p.getY(i),arc=Math.hypot(x,z)
    const scale=arc?r*Math.sin(arc/R)/arc:1
    p.setXYZ(i,x*scale,r*Math.cos(arc/R)-R,z*scale)
  }
  mesh.geometry.computeVertexNormals()
  return group().add(mesh)
}

// Continuous rows share edges across the water, foam and sand.
function strip(g,rows){
  const pos=[],col=[],tri=[],n=rows[0].length,c=new T.Color()
  rows.forEach((row,i)=>row.forEach(([x,y,z,color],j)=>{
    pos.push(x,y,z)
    c.set(color)
    col.push(c.r,c.g,c.b)
    if(i&&j){
      const k=i*n+j
      tri.push(k-n-1,k-1,k,k-n-1,k,k-n)
    }
  }))
  const geo=new T.BufferGeometry()
  geo.setIndex(tri)
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geo.computeVertexNormals()
  add(g,geo,0xffffff)
}

function ripple(g,x,z,len,rot,white){
  const a=group(g,x,.073,z)
  a.rotation.y=rot
  peb(a,white?0xfffdf1:0x84ebe9,0,0,0,len,.012,.027)
  if(white)peb(a,0xb3f6ec,len*.68,0,.083,.061,.01,.018)
}

function stone(g,x,z,r,i){
  const a=peb(g,[0x748c96,0x9bb2ad,0xbec4b6,0xd6d6bc][i%4],x,.037,z,r,r*.73,r*.92)
  a.rotation.set(.25,i*1.86,.29)
}

function reeds(g,x,z,seed){
  const a=group(g,x,.025,z)
  const rnd=rng(seed)
  for(let j=0;j<7;j++){
    const b=group(a)
    b.rotation.y=j*TAU/7
    const h=.12+rnd()*.19
    peb(b,j%2?0x62b652:0x9bce48,.11,h*.65,0,.056,h,.04).rotation.z=-.35-rnd()*.55
  }
  for(const s of [-1,1]){
    const h=.35+rnd()*.36
    const b=group(a,.07*s,0,s*.058)
    b.rotation.z=-.18*s
    cyl(b,0x6d9f3a,0,h/2,0,.012,.018,h,5)
    peb(b,0xa55b28,0,h,0,.049,.131,.049,1)
  }
}

function lily(g,x,z,r,bloom){
  const a=group(g,x,.072,z)
  a.rotation.y=x*3
  add(a,new T.CylinderGeometry(r*.982,r,.031,13,1,false,.22,5.76),bloom?0x54ad53:0x91ca4e)
  if(!bloom)return
  for(let i=0;i<7;i++){
    const b=group(a)
    b.rotation.y=TAU*i/7
    peb(b,i%2?0xffacc2:0xffdfdb,.072,.087,0,.055,.116,.047).rotation.z=-.98
  }
  peb(a,0xffc33a,0,.131,0,.073,.057,.073,1)
}

export function river(){
  const g=group(),rnd=rng(348),rows=[]
  const flow=x=>.67*Math.sin(.98*x+.3)+.135*Math.sin(1.72*x-.23)
  const width=x=>.848+.074*Math.sin(2.7*x-.36)+.073*Math.cos(x*1.45)
  const bank=[
    [0,.057,0x2dadd1],[.3,.056,0x38bed5],[.57,.053,0x53d7d7],
    [.73,.054,0x85e9db],[.782,.06,0xc6f4d8],[.813,.061,0xffdf92],
    [.91,.067,0xf5cc79],[.969,.05,0xcea15a],[1,-.035,0xac974f]
  ]
  for(let i=-33;i<=33;i++){
    const cap=Math.max(0,Math.abs(i)-25)*Math.PI/16
    const row=[]
    for(let j=1-bank.length;j<bank.length;j++){
      const [t,h,c]=bank[Math.abs(j)],s=Math.sign(j)
      const x=Math.sign(i)*(Math.min(25,Math.abs(i))+5*Math.sin(cap)*t)/6
      const z=flow(x)+s*width(x)*t*Math.cos(cap)*(1+.044*Math.sin(6*x+s)+.029*Math.cos(9*x-2*s))
      row.push([x,h,z,new T.Color(c).multiplyScalar(.972+rnd()*.057)])
    }
    rows.push(row)
  }
  // The river's transverse parameter points in the opposite direction to a polar radius.
  strip(g,rows.map(row=>row.reverse()))
  for(let i=0;i<29;i++){
    const x=rnd()*8.9-4.45
    ripple(g,x,flow(x)+(rnd()-.5)*width(x),.065+rnd()*.141,
      -Math.atan(.657*Math.cos(.98*x+.3)+.232*Math.cos(1.72*x-.23)),i%3===0)
  }
  for(const [x,s] of [[-4.54,1],[-3.5,-1],[-1.86,1],[-.95,-1],[1.82,1],[2.83,-1],[4.4,1]]){
    const z=flow(x)+s*.9*width(x)
    reeds(g,x,z,Math.floor((6+x)*78))
    for(let j=0;j<4;j++)stone(g,x+(rnd()-.5)*.6,z+(rnd()-.5)*.31,.051+rnd()*.116,j)
  }
  for(const [x,s] of [[-4.68,-1],[-2.5,1],[1.04,-1],[3.56,1],[4.55,-1]]){
    const z=flow(x)+s*.89*width(x)
    stone(g,x,z,.26,1)
    stone(g,x+.2,z-.139,.142,2)
    stone(g,x-.22,z+.071,.108,0)
  }
  for(let i=-2;i<=2;i++){
    const x=.17-i*.117
    const rock=peb(g,i%2?0x9aada7:0xb2bdb7,x,.082,flow(.17)+i*.25,.252,.117,.178,1)
    rock.rotation.y=-.53
  }
  for(const [x,s] of [[-3.15,1],[-1.48,-1],[2.63,1],[3.92,-1]]){
    const z=flow(x)+s*.256
    lily(g,x,z,.221,x< -2||x>3||x===2.63)
    lily(g,x-.286,z-.179*s,.122,false)
  }
  return bend(g)
}

function starfish(g,x,z,size){
  const a=group(g,x,.079,z)
  a.rotation.y=x
  for(let j=0;j<5;j++){
    const b=group(a)
    b.rotation.y=j*TAU/5
    peb(b,0xf7814a,size*.415,0,0,size*.67,.046,size*.253)
    peb(b,0xffcb74,size*.58,.035,0,.022,.018,.022)
  }
  peb(a,0xffad5c,0,.021,0,size*.42,.058,size*.42)
}

function shore(a){
  return .62+.032*Math.sin(3*a+.27)+.019*Math.cos(5*a)+.013*Math.sin(9*a)
}

export function beach(){
  const g=group(),rnd=rng(8502),rows=[]
  for(let i=0;i<=88;i++){
    const a=i*TAU/88,c=Math.cos(a),s=Math.sin(a)
    const edge=.973+.017*Math.cos(7*a-.4)+.015*Math.sin(4*a)+.007*Math.cos(15*a)
    const w=shore(a),foam=w+.012+.006*Math.sin(19*a)+.004*Math.cos(32*a)
    const swell=.014*Math.cos(8*a)+.007*Math.sin(13*a)
    rows.push([
      [0,.054,0x317bc6],[.114,.054,0x348acb],[.23+swell,.054,0x339bda],
      [.334+swell,.054,0x2caddb],[w*.683,.054,0x33bddc],[w*.797+swell,.054,0x3ed2db],
      [w*.88,.054,0x61e1dc],[w*.955,.056,0x94ede0],[w-.007,.058,0xa7efdb],
      [w,.063,0xcbfff0],[foam,.066,0xfffefa],[foam+.006,.058,0xffefce],
      [foam+.023,.051,0xf1c478],[.743,.053,0xffda8d],[.81,.054,0xffe29b],
      [.87,.054,0xffe3a1],[edge-.026,.05,0xf6cf79],[edge,-.039,0xcd9e50]
    ].map(([r,h,t])=>[6*c*r,h,4*s*r,new T.Color(t).multiplyScalar(.978+rnd()*.045)]))
  }
  strip(g,rows)
  for(let i=0;i<36;i++){
    const a=rnd()*TAU,r=Math.sqrt(rnd())*.481
    ripple(g,6*Math.cos(a)*r,4*Math.sin(a)*r,.094+rnd()*.211,.09+rnd()*.21,i%3===0)
  }
  for(let i=0;i<20;i++){
    const a=i*.314+rnd()*.163
    const start=shore(a)-.04-rnd()*.036
    const arc=.04+rnd()*.137
    const wave=[]
    for(let j=0;j<=6;j++){
      const t=a+j*arc/6
      const r=start+.007*Math.sin(j*1.4)
      const b=.0006+.004*Math.sin(j*Math.PI/6)
      wave.push([r-b,r+b].map(f=>[6*Math.cos(t)*f,.073,4*Math.sin(t)*f,0xe8fff8]))
    }
    strip(g,wave)
  }
  for(let i=0;i<80;i++){
    const a=rnd()*TAU,r=.74+rnd()*.189,x=6*r*Math.cos(a),z=4*r*Math.sin(a)
    if(shellSpots.some(([u,w])=>Math.hypot(u-x,w-z)<.421))continue
    const s=.037+rnd()*.052
    peb(g,[0xffedbd,0xeab058,0xfff3cc,0xf8c16a][i%4],x,.055,z,s,.014+rnd()*.03,s*.76)
  }
  for(const [x,z] of [[-5.37,-.49],[-2.17,3.41],[3.86,-2.74],[5.21,.97]]){
    stone(g,x,z,.272,1)
    stone(g,x+.231,z+.034,.178,2)
    stone(g,x-.098,z+.219,.133,3)
  }
  starfish(g,-1.24,-3.02,.237)
  starfish(g,3.49,2.19,.192)
  return bend(g)
}

export function shell(){
  const g=group(),rows=[]
  for(let i=0;i<=18;i++){
    const angle=(i-9)*.132,rib=i%2
    const rim=1+rib*.071
    const row=[
      [.08,.047,0xee735d],[.28,.106,0xffb58c],[.65,.126,0xff9fa3],
      [.91,.083,0xff8289],[rim,.042,0xffdfb3],[rim,.006,0xf7817a]
    ].map(([r,h,c],j)=>{
      const x=.254*Math.sin(angle)*r,z=.151-.344*Math.cos(angle)*r
      const y=h*(.53+.47*Math.cos(angle))+(j>0&&j<5?rib*.021:0)
      return [x,y,z,new T.Color(c).multiplyScalar(rib?1.08:.845)]
    })
    const base=row.map(([x,y,z])=>[x,.001,z,0xe77775])
    if(i===0)rows.push(base)
    rows.push(row)
    if(i===18)rows.push(base)
  }
  strip(g,rows)
  strip(g,rows.slice(1,-1).map(row=>[row[row.length-1],[0,.001,.151,0xea7786]]))
  for(const s of [-1,1]){
    peb(g,0xf47d76,s*.084,.043,.133,.101,.05,.061).rotation.y=-s*.29
  }
  peb(g,0xffd5ae,0,.067,.152,.069,.065,.057,1)
  return g
}
