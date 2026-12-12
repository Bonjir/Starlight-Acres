import * as T from 'three'
import {q,v,rng,TAU,X,Y,Z,R,axis,frame,stand,group,bake,batch,dist,add,box,peb,cyl,shade,globe,clamp,lerp} from './geo'
import {tree,rock,wild,ground,plant,crops,lake} from './garden'
import * as house from './village'
import {river,beach,shell,shellSpots} from './coast'
import {S,recipes,openShop,plotAction} from './state'
import {farmer,bear} from './actors'
import {drawSky,pipeline} from './sky'
export const canvas=document.querySelector('#play'), scene=new T.Scene()
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
// The authored diorama uses a local coordinate system, the world-space radius is 30 m.
const meter=30/R, world=group(scene)
world.scale.setScalar(meter)
export const camera=new T.PerspectiveCamera(25,1,.6,412)
const post=pipeline(renderer,scene,camera)
const surface=globe()
world.add(surface)
const sunlight=new T.DirectionalLight(0xffefc9,2.22)
sunlight.castShadow=true
sunlight.shadow.mapSize.set(1536,1536)
Object.assign(sunlight.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:2,far:130})
sunlight.shadow.camera.updateProjectionMatrix()
sunlight.shadow.bias=-.00029;sunlight.shadow.normalBias=.048
const hemi=new T.HemisphereLight(0xfff7ed,0xf7c499,1.83)
const rim=new T.DirectionalLight(0xfffbc8,.43)
world.add(sunlight,sunlight.target,hemi,rim,rim.target)
export const frameP=q().fromArray(S.pose),camFrame=q(),hero=farmer(),npc=bear()
if(Math.abs(frameP.lengthSq()-1)>1e-12)frameP.normalize()
for(const model of [hero,npc]){
 model.traverse(o=>{if(o.isMesh)o.castShadow=true})
 model.add(shade(.61))
 world.add(model)
}
hero.scale.setScalar(1.2)
const rand=rng(62367)
export const objects=[],plots=[],assets={},lights=[],occluders=[]
const beachQ=frame(15,-1),riverQ=frame(-12.7,4.9)
export const places=[
 ['家园','cabin',q()],['果园','sprout',frame(0,15.7)],['松木林','wood',frame(-11.1,-8.6)],
 ['岩石坡','stone',frame(8.4,10.1)],['贝壳湾','shell',frame(1.45,4.48,beachQ)],['萤火溪','water',frame(.14,3.36,riverQ)],
 ['南极田','seed',frame(0,-Math.PI*R)],['月牙田','carrot',frame(-17.7,0)]]
const fieldFrames=[places[0][2],places[1][2],places[6][2],places[7][2]]
export const playerPos=()=>axis(frameP)
const make=(kind,f,r,m,angle=0,h=0)=>{
 const o={kind,f:f.clone(),dir:axis(f),r,m,angle}
 if(m){
   stand(m,f,h,angle)
   m.userData.hit=o
   world.add(m)
 }
 objects.push(o)
 return o
}
function on(o){
 if(!o.m)return true
 return o.m.visible
}
export function fits(f,r,building=false){
 const dir=axis(f)
 if(objects.some(o=>o.r>0&&(!o.id||on(o))&&dir.distanceToSquared(o.dir)<((o.r+r)/R)**2))return false
 if(building&&places.some(p=>dist(axis(p[2]),dir)<r+.58))return false
 return true
}
function blob(o,r,d=r){
 const a=shade(r,d)
 a.position.y=.022
 o.add(a)
}
for(const kind of [...Object.keys(recipes),'cottage','market'])assets[kind]=bake(house[kind]())
const aura=(()=>{
 const el=document.createElement('canvas');el.width=el.height=64
 const ctx=el.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'#fffdccff');g.addColorStop(.19,'#fff8a4bf');g.addColorStop(.53,'#ffcc4e48');g.addColorStop(1,'#ffcb5800')
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
 return new T.CanvasTexture(el)
})()
const glowMat=new T.SpriteMaterial({map:aura,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
const litMat=new T.MeshBasicMaterial({color:0xffec96})
function attachLamp(m){
 const ball=new T.Mesh(new T.SphereGeometry(.221,10,7),litMat)
 ball.position.y=1.7;m.add(ball)
 const s=new T.Sprite(glowMat);s.position.y=1.7;s.scale.setScalar(1.88)
 m.add(s);lights.push({ball,s,m})
}
const windows={cabin:null,cottage:null}
const windowMat=new T.MeshBasicMaterial({color:0xffb148,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
for(const k of Object.keys(windows)){
 const data=assets[k].geometry.attributes,pts=[],tone=new T.Color()
 for(let i=0;i<data.position.count;i++){
   const a=tone.fromBufferAttribute(data.color,i).getHex()
   if([0xffad47,0xffdf77,0xffdc69,0xffcd61,0xffd651].includes(a))pts.push(data.position.getX(i),data.position.getY(i),data.position.getZ(i))
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 windows[k]=new T.Mesh(geo,windowMat)
}
function building(type,f,angle=0,custom=null){
 const m=assets[type].clone(),r=recipes[type]?.[3]||({market:1.83,cottage:1.66})[type]
 const o=make(type,f,r,m,angle)
 if(type==='lamp')attachLamp(m)
 if(['market','cabin','cottage'].includes(type)){
   blob(m,r*1.09,r*.92)
   if(type!=='market'){
     m.add(windows[type].clone())
     const w=type==='cabin'?3.37:2.36
     const base=group(m)
     box(base,0xb17853,0,-.155,0,w,.35,w*.77)
     base.children[0].receiveShadow=true
   }
   occluders.push(o)
 }
 if(custom)o.build=custom
 return o
}
export const home=building('cabin',frame(-4.96,-4.56),.57)
export const store=building('market',frame(3.96,-4.67),-.44)
export const neighbor=building('cottage',frame(8.67,-7.58),-.68)
const npcStore=frame(3.19,-3.22),npcHouse=frame(7.78,-6.19)
const bearTarget=make('bear',npcStore,.54,npc)
make('landing',frame(3.77,-2.23),.48,null)
make('landing',frame(8.21,-5.4),.48,null)
const yard=make('yard',npcHouse,.55,null)
function npcMove(){
 const f=openShop()?npcStore:npcHouse
 stand(npc,f,.012,openShop()?-.48:-.63)
 bearTarget.f.copy(f);bearTarget.dir.copy(axis(f))
 yard.dir.copy(axis(openShop()?npcHouse:npcStore))
}
npcMove()
for(const [x,z,a] of [[-2,-5.86,0],[-.535,-5.86,0],[.93,-5.86,0],[-5.44,-1.95,.48],[-6.76,-1.24,.48],[5.43,-2.55,-.39],[6.82,-1.98,-.39]])building('fence',frame(x,z),a)
building('lamp',frame(-2.96,-2.16),.3)
building('lamp',frame(5.41,-2.61),-.41)
make('lake',frame(4.65,.06),1.87,stand(lake(),q()),-.35)
make('river',riverQ,5.74,bake(river(),false))
make('beach',beachQ,6.25,bake(beach(),false))
const plants=crops.map((_,k)=>[0,1,2,3].map(s=>plant(k,s)))
const tiles=[0,1,2,3].map(t=>[0,1,2].map(j=>ground(t,j)))
for(let j=0;j<fieldFrames.length;j++){
 const f=fieldFrames[j]
 for(let i=0;i<9;i++){
   const x=(i%3-1)*1.423-.69,z=(Math.floor(i/3)-1)*1.423-3.12
   const p=make('plot',frame(x,z,f),.937,group())
   Object.assign(p,{field:S.fields[j],i,j})
   plots.push(p)
 }
}
export function refreshFields(){
 for(const o of plots){
   const f=o.field,p=f.plots[o.i],m=o.m
   const key=[p.soil,p.wet,p.crop,p.stage,f.giant].join()
   if(key===o.key)continue
   o.key=key;m.clear()
   m.add(tiles[p.wet?2:!p.soil?0:p.crop<0||p.stage?1:3][o.i%3].clone())
   if(p.crop>=0&&(!f.giant||o.i===4)){
     const plant=plants[p.crop][p.stage].clone()
     plant.rotation.y=(o.i*7)%1.3-.65
     plant.position.y=.153
     if(f.giant)plant.scale.setScalar(3.45)
     const sh=shade(f.giant?1.87:.21+p.stage*.107)
     sh.position.y=.178
     m.add(plant,sh)
   }
 }
}
refreshFields()
const trees=[0,1,2,3,4,5].map(tree),stone=rock(),seashell=bake(shell())
let uid=0
function resource(kind,f,s,type=0){
 const m=(kind==='axe'?trees[type]:kind==='pick'?stone:seashell).clone()
 m.scale.setScalar(s)
 const o=make(kind,f,(kind==='axe'?.83:kind==='pick'?.71:.32)*s,m,rand()*TAU,kind==='shell'?.056:0)
 o.id='r'+(++uid)
 if(kind==='axe')occluders.push(o)
 blob(m,kind==='axe'?1.18:kind==='pick'?.95:.33)
 return o
}
for(let [x,z] of shellSpots)resource('shell',frame(x,z,beachQ),1.15)
for(let [x,z,s,k] of [[-7.43,-3.83,1.15,1],[-7.58,-6.81,.94,4],[-6.72,-8.8,1,5],[-3.68,-7.94,.84,0],[-1.94,-8.13,.78,4],[.31,-9.16,.55,1],[2.23,-8.08,.81,5],[5.96,-6.89,1.03,2],[7.16,-4.6,1.1,0],[7.62,-.66,.92,4],[-5.49,.63,1.14,0],[-7,2.48,.81,5],[6.34,2.86,1.07,1],[-3.63,4.3,.74,2],[4.18,5.78,.88,4]])resource('axe',frame(x,z),s,k)
for(let [x,z,s] of [[-3.41,.84,.98],[2.41,1.1,.74],[-5.68,-1.02,.7],[6.48,-1.43,.68],[-2.29,-6.98,.75]])resource('pick',frame(x,z),s)
for(let i=0;i<145;i++){
 const k=i<24?i%2===0:i%3!==0
 const f=i<24?frame(rand()*6-3,-.8-rand()*4,places[k?2:3][2]):frame(0,Math.acos(rand()*2-1)*R,q().setFromAxisAngle(Y,rand()*TAU))
 if(dist(axis(f),Y)<9.7||!fits(f,.94)||places.some(p=>dist(axis(f),axis(p[2]))<2.12))continue
 resource(k?'axe':'pick',f,.76+rand()*.4,Math.floor(rand()*6))
}
export function refreshWorld(){
 npcMove();refreshFields()
 for(const o of objects)if(o.id){
   o.m.visible=!(S.used[o.id]>S.day)&&!objects.some(b=>b.build&&dist(o.dir,b.dir)<o.r+b.r)
 }
}
export function addBuild(b){building(b.type,q().fromArray(b.pose),b.angle,b)}
S.built.forEach(addBuild)
refreshWorld()
// Pebble path, wildflower islands and a few quieter areas near the crops.
const decor=group()
for(const [x,z,s] of [[-3.98,-2.81,.42],[-3.88,-2.16,.38],[-3.65,-1.61,.44],[-3.19,-1.05,.33],[-2.7,-.53,.48],[-2.05,-.22,.32],[-1.51,.14,.42],[-.87,.36,.3],[-.26,.47,.42],[.52,.33,.35],[1.19,.06,.48],[1.63,-.45,.36],[1.98,-.97,.39],[2.34,-1.57,.46],[2.77,-2.09,.33],[3.34,-2.48,.36]]){
 const a=stand(group(decor),frame(x,z),.012,rand()*1.44-.72)
 peb(a,rand()<.46?0xf3d092:0xf5da9e,0,.002,0,s,.057,s*.7,1)
 peb(a,0xe4bd7b,-.27,.007,.21,s*.24,.054,s*.26)
}
world.add(bake(decor,false))
const flowerSets=[[],[],[],[],[],[]]
function flower(f,k,s){
 const o=stand(group(),f,0,rand()*TAU)
 o.scale.setScalar(s)
 flowerSets[k].push(o)
}
for(let i=0;i<1600;i++){
 const f=i<527?frame(rand()*18-9,rand()*14-10):frame(0,Math.acos(rand()*2-1)*R,q().setFromAxisAngle(Y,rand()*TAU))
 if(!fits(f,.05)||dist(axis(f),Y)<1.05)continue
 const n=rand()
 const k=n<.72?0:n<.955?1+Math.floor(rand()*3):n<.971?4:5
 flower(f,k,.5+rand()*.72)
}
for(const [x,z,k] of [[-4.88,-1.36,5],[-4.72,-.88,2],[-4.9,.02,1],[-2.66,-2.22,3],[-2.81,.5,1],[-2.45,1.28,2],[1.76,-2.79,1],[2.84,-.59,3],[2.15,.58,1],[1.58,1.3,2],[-3.13,-5.62,5],[3.25,-6.42,5],[-1.47,1.59,3],[1.31,2.12,4],[-.38,2.25,5]]){
 flower(frame(x,z),k,1.18)
}
const decorBatches=flowerSets.map((a,i)=>batch(world,wild(i),a))
function keepClear(){
 const empty=new T.Matrix4().makeScale(0,0,0)
 const occupied=objects.filter(o=>o.build)
 flowerSets.forEach((set,i)=>{
   set.forEach((p,j)=>{
     const hidden=occupied.some(o=>o.m.position.distanceTo(p.position)<o.r+.135)
     decorBatches[i].setMatrixAt(j,hidden?empty:p.matrix)
   })
   decorBatches[i].instanceMatrix.needsUpdate=true
 })
}
keepClear()
export {keepClear}
const cursor=group(world),markMat=new T.MeshBasicMaterial({color:0xfffecc,depthTest:true,transparent:true})
for(let i=0;i<4;i++){
 const g=group(cursor)
 g.rotation.y=i*TAU/4
 for(let j=0;j<2;j++){
   const o=box(g,0xfff4b4,.69-j*.16,0,.53+j*.16,j?.38:.065,.076,j?.066:.38)
   o.material=markMat;o.renderOrder=4
 }
}
const ring=new T.Mesh(new T.RingGeometry(.83,.921,36),markMat)
ring.rotateX(-Math.PI/2);ring.renderOrder=4
const circle=group(world);circle.add(ring)
export function select(o,t){
 const plot=o?.kind==='plot'
 cursor.visible=plot;circle.visible=!!o&&!plot
 if(!o)return
 const height=.238+Math.sin(t*4)*.026
 if(plot){
   stand(cursor,o.field.giant?plots[o.j*9+4].f:o.f,height)
   cursor.scale.setScalar(o.field.giant?3:1)
 }else{
   stand(circle,o.f,.079)
   circle.scale.setScalar(clamp(o.r,.55,2))
 }
}
let ghost
const ghostPaint=new T.MeshBasicMaterial({transparent:true,opacity:.68,depthWrite:false})
export function preview(type,f,angle,valid){
 if(ghost)ghost.visible=false
 if(!type)return
 if(ghost?.geometry!==assets[type].geometry){
   if(ghost)world.remove(ghost)
   ghost=new T.Mesh(assets[type].geometry,ghostPaint);world.add(ghost)
 }
 ghost.visible=true
 ghostPaint.color.set(valid?0xb0fff0:0xff6b59)
 stand(ghost,f,.049,angle)
}
const clickray=new T.Raycaster()
export function ray(x,y,justGround=false){
 clickray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera)
 const arr=justGround?[surface]:[surface,...objects.filter(o=>o.m?.visible&&!['river','beach','lake','road'].includes(o.kind)).map(o=>o.m)]
 const hits=clickray.intersectObjects(arr,true)
 const hit=hits.find(h=>h.object.visible&&h.object.isMesh&&!h.object.material.transparent)
 if(!hit)return null
 let m=hit.object
 while(m&&!m.userData.hit)m=m.parent
 const faded=hit.object===surface&&hits.find(h=>h.distance<=hit.distance&&h.object.userData.hit?.faded)?.object
 return {dir:hit.point.normalize(),obj:(m||faded)?.userData.hit}
}
const puffs=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xfff5df,transparent:true,opacity:.58,depthWrite:false}),6)
const halo=new T.PointLight(0xffbc4e,0,14,1.6)
world.add(puffs,halo)
const puff=new T.Object3D(),foam=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial(),55)
world.add(foam)
const specks=[],sparks=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xfffb9d,transparent:true,opacity:.8}),58)
world.add(sparks)
for(let i=0;i<58;i++)specks.push([rand()*17-8.5,rand()*11-8,rand()*TAU])
let particles=[]
export function burst(f,tool){
 let color=({hoe:0xe0a064,water:0x56e4ff,axe:0x9bd24c,pick:0xc1ddee,seed:0xbdfa60})[tool]||0xffdb57
 for(let i=0;i<15;i++){
   const ang=TAU*rand(),vel=rand()*2.27
   particles.push({f,life:.44+rand()*.36,t:0,dx:Math.cos(ang)*vel,dz:Math.sin(ang)*vel,dy:1.54+rand()*2.1,c:new T.Color(i%4?color:0xfffada)})
 }
}
function effects(t,dt,day){
 for(let j=0;j<6;j++){
   const k=(j/6+t*.28)%1
   puff.position.set(-.82+Math.sin(k*5)*.146+k*.67,3.52+k*1.62,-.47)
   puff.position.applyQuaternion(home.m.quaternion).add(home.m.position)
   puff.scale.setScalar(.185*Math.sin(Math.PI*k)**.61)
   puff.rotation.y=j+t*.45;puff.updateMatrix();puffs.setMatrixAt(j,puff.matrix)
 }
 puffs.instanceMatrix.needsUpdate=true;puffs.frustumCulled=false
 for(const {s,ball} of lights)s.visible=ball.visible=day<.65
 windowMat.opacity=.86*(1-day)
 glowMat.opacity=Math.max(0,1-day*1.55)
 const nearest=lights.reduce((a,b)=>a.m.position.distanceToSquared(hero.position)<b.m.position.distanceToSquared(hero.position)?a:b)
 halo.position.copy(nearest.m.position).multiplyScalar(1+1.57/R)
 halo.intensity=25*glowMat.opacity
 let n=0
 particles=particles.filter(a=>a.life>a.t)
 for(const p of particles.slice(-55)){
   p.t+=dt
   puff.position.set(p.dx*p.t,.26+p.dy*p.t-5*p.t*p.t+R,p.dz*p.t).applyQuaternion(p.f)
   puff.scale.setScalar(.082*Math.max(0,1-p.t/p.life))
   puff.rotation.x=p.t*5;puff.updateMatrix()
   foam.setMatrixAt(n,puff.matrix);foam.setColorAt(n++,p.c)
 }
 foam.count=n;foam.frustumCulled=false
 foam.instanceMatrix.needsUpdate=true
 if(n)foam.instanceColor.needsUpdate=true
 sparks.frustumCulled=false
 const loc=frameP
 for(let i=0;i<specks.length;i++){
   const [x,z,k]=specks[i],w=Math.sin(t*1.25+k)
   const x1=x+Math.sin(t*.75+k)*.38,z1=z+Math.cos(t*.45+k)*.51
   puff.position.set(x1,Math.sqrt(Math.max(1,R*R-x1*x1-z1*z1))+.75+.46*w,z1).applyQuaternion(loc)
   puff.scale.setScalar((.029+Math.sin(t*2.25+k*2)*.012)*(1-day*.68));puff.updateMatrix()
   sparks.setMatrixAt(i,puff.matrix)
 }
 sparks.instanceMatrix.needsUpdate=true
}
export function resize(){
 camera.aspect=innerWidth/innerHeight
 post.resize(innerWidth,innerHeight,S.quality)
}
resize()
let zoom=S.zoom,tilt=S.tilt
export function follow(dt,snap=false){
 const desired=frameP.clone().multiply(q().setFromAxisAngle(Y,S.yaw))
 if(snap){camFrame.copy(desired);tilt=S.tilt;zoom=S.zoom}
 else{
   camFrame.slerp(desired,1-Math.exp(-dt*11))
   zoom=lerp(zoom,S.zoom,1-Math.exp(-dt*12));tilt=lerp(tilt,S.tilt,1-Math.exp(-dt*12))
 }
 const pitch=tilt*Math.PI/180
 const D=19.7*zoom
 const span=8.73*Math.max(1,Math.min(1.52,1.46/camera.aspect))
 camera.fov=2*Math.atan(span/(2*19.7))*180/Math.PI
 camera.updateProjectionMatrix()
 const back=Z.clone().applyQuaternion(camFrame),up=axis(camFrame)
 camera.position.copy(up).multiplyScalar(R+D*Math.sin(pitch)).addScaledVector(back,D*Math.cos(pitch)).multiplyScalar(meter)
 const orbit=T.MathUtils.smoothstep(zoom,1.32,3.96)
 const look=lerp(pitch-Math.atan((camera.aspect<1?.136:.18)*span/19.7),Math.atan2(R+D*Math.sin(pitch),D*Math.cos(pitch))+.009,orbit)
 camera.quaternion.copy(camFrame).multiply(q().setFromAxisAngle(X,-look))
 camera.updateMatrixWorld()
}
export function project(pos){
 const u=pos.clone().multiplyScalar(meter).project(camera)
 return [(u.x*.5+.5)*innerWidth,(.5-u.y*.5)*innerHeight]
}
export function render(t,dt,force=false){
 const angle=(S.hour-6)*TAU/24
 const day=T.MathUtils.smoothstep(Math.sin(angle),-.34,.29)
 drawSky(t,S.hour,day,S.yaw,force)
 const up=axis(camFrame),start=up.clone().multiplyScalar(R)
 const height=.63*Math.max(0,Math.sin(angle))+.51
 const dir=v(-Math.cos(angle)*.86-.19,height,.62).normalize().applyQuaternion(camFrame)
 hemi.position.copy(up)
 sunlight.target.position.copy(start)
 sunlight.position.copy(start).addScaledVector(dir,26)
 sunlight.shadow.camera.up.copy(up)
 rim.position.copy(start).add(v(2,4,-8).applyQuaternion(camFrame))
 rim.target.position.copy(start)
 const dusk=(1-Math.min(Math.abs(Math.sin(angle))*2,1))*day
 sunlight.intensity=.54+day*1.62
 sunlight.color.set(0xa2bcff).lerp(new T.Color(0xfff0ce),day).lerp(new T.Color(0xff985b),dusk)
 hemi.color.set(0x779bf2).lerp(new T.Color(0xfff9ef),day).lerp(new T.Color(0xffc9bc),dusk)
 hemi.groundColor.set(0x685699).lerp(new T.Color(0xffdeb8),day)
 hemi.intensity=1.34+day*.33
 rim.intensity=.35+day*.12
 rim.color.set(0x77afff).lerp(new T.Color(0xfffdc9),day)
 npc.userData.animate(t)
 effects(t,dt,day)
 const viewDir=camera.position.clone().multiplyScalar(1/meter).sub(hero.position).normalize()
 for(const o of occluders){
   const d=o.m.position.clone().sub(hero.position)
   if(o.id&&!o.m.visible)continue
   const between=d.dot(viewDir)
   let near=false
   if(d.length()<5.2&&between>-.5){
     const top=d.addScaledVector(o.dir,o.kind==='axe'?o.m.scale.x*2.28:1.74)
     near=top.dot(viewDir)>.22&&top.cross(viewDir).length()<o.r*.96+.81
   }
   if(near!==!!o.faded){
     if(windows[o.kind])o.m.children.forEach(c=>{if(c.material===windowMat)c.visible=!near})
     if(!o.clear)o.clear=o.m.material
     if(!o.fade){o.fade=o.m.material.clone();o.fade.transparent=true;o.fade.opacity=.18;o.fade.depthWrite=false}
     o.m.material=near?o.fade:o.clear;o.faded=near
   }
 }
 post.render()
}
let groundHeight=.016
export function placeHero(t,spd,act,tool,jump=0,dt=0){
 const pos=axis(frameP)
 let y=.016
 for(const p of plots)if(pos.distanceToSquared(p.dir)<.008)y=.153
 groundHeight=dt?lerp(groundHeight,y,1-Math.exp(-dt*24)):y
 stand(hero,frameP,groundHeight+jump,S.facing)
 hero.children.find(o=>o.material?.transparent&&o.material?.map)?.position.setY(-jump/hero.scale.x)
 hero.userData.animate(t,spd,act,tool)
}
export function initCamera(){
 placeHero(0,0,0,'');follow(0,true)
}
initCamera()

export function removeBuild(o){
 S.built.splice(S.built.indexOf(o.build),1)
 world.remove(o.m)
 for(const list of [occluders,objects,lights]){
   const i=list.findIndex(t=>t===o||t.m===o.m);if(i>=0)list.splice(i,1)
 }
 refreshWorld()
}






