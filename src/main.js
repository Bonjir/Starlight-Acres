import * as T from 'three'
import * as W from './world'
import {S,save,saved,restored,key,recipes,level,openShop,newDay,plotAction,price,farm} from './state'
import {crops} from './garden'
import {q,v,frame,axis,R,dist,X,Y,Z,TAU,stand,clamp,lerp} from './geo'
import {sound,unlock} from './audio'
import {setup,$,show,paused,update,flash,prompt,mute,hideTip,tools,toolNames} from './ui'
const {frameP:F,playerPos:pos,canvas}=W
let t=0,last=performance.now(),keys=new Set(),motion=0,actTime=-1,actTool='',lock=null
let aim=null,auto=null,stick=null,pointer=null,planType='',orientation=0,ghostFrame=null,ok=false,planDir=null
let lastSave=-5,stepTime=0,music=4,jump=0,vy=0,clickTool=false,clockDirty=true
const actionOf=o=>o.kind==='plot'?plotAction(o.field,o.field.plots[o.i]):o.kind
const cap=o=>o.kind==='cabin'?3.23:o.kind==='cottage'||o.kind==='market'?2.88:o.kind==='plot'&&o.field.giant?3.4:o.kind==='plot'?2.14:2.32
const workable=o=>['plot','cabin','market','bear','cottage','axe','pick','shell'].includes(o.kind)&&o.m?.visible
function persist(){
 S.pose=F.toArray();save();lastSave=t
}
function stop(){
 keys.clear();auto=pointer=stick=null
 $('joy').firstChild.style.transform=''
}
function cancel(){
 planType='';if(S.tool>4)S.tool=0;clickTool=false
 planDir=null;W.preview(null);lock=auto=null
}
function choose(i,selected=false){
 const again=S.tool===i
 cancel()
 if(i===6){show('build');return}
 if(i===5){plan('fence');return}
 if(i===1&&again&&!selected){show('seed');return}
 S.tool=i;clickTool=true
 if(i===1&&!S.seeds[S.seed]){show('seed');return}
 sound('choose')
 persist();update();target()
}
function go(k){
 stop();cancel();hideTip()
 if(k==='shop')F.copy(openShop()?frame(3.77,-2.23):frame(8.21,-5.4))
 else F.copy(W.places[+k][2])
 S.facing=-.34;S.yaw=0;S.tilt=50;S.zoom=1.15
 S.tool=0;vy=jump=0;W.initCamera();clockDirty=true;persist();target();update()
 sound('choose');flash(k==='shop'?(openShop()?'松果杂货铺':'栗栗的小屋'):W.places[+k][0])
}
function dawn(sleep=false){
 const changes=newDay()
 if(sleep){S.hour=7.5;S.energy=100}
 W.refreshWorld()
 clockDirty=true;lock=null
 persist();target();update()
 if(changes.giants){flash('田里长出了巨型作物！');sound('giant')}
 else{
   sound(sleep?'sleep':'bird')
   flash('第 '+S.day+' 天 · '+(changes.grown?changes.grown+' 株作物长大了':sleep?'力气已恢复':'早安，小星球'))
 }
}
function rest(){stop();cancel();dawn(true)}
function viewBasis(){return F.clone().multiply(q().setFromAxisAngle(Y,S.yaw))}
function plan(type){
 cancel();hideTip();planType=type;S.tool=type==='fence'?5:6
 orientation=0;sound('choose');update()
}
function rotate(){if(planType){orientation+=TAU/12;sound('choose')}}
function buildTarget(){
 let type=planType,r=recipes[type][3]
 const base=viewBasis()
 ghostFrame=frame(0,-Math.max(1.66,r+.93),base)
 if(planDir){
   ghostFrame=q().setFromUnitVectors(pos(),planDir).multiply(base)
 }
 ok=(!planDir||dist(pos(),planDir)<=5.8)&&W.fits(ghostFrame,r,true)&&dist(pos(),axis(ghostFrame))>r+.33
 W.preview(type,ghostFrame,orientation,ok)
}
function build(){
 buildTarget()
 const type=planType,[name,w,s]=recipes[type]
 if(!ok){flash(planDir&&dist(pos(),planDir)>5.8?'离这里太远了，走近一点吧':'这里放不下，换一块空地吧',true);return}
 if(w>S.wood||s>S.stone){flash('需要 '+[w?'木头 × '+w:'',s?'石头 × '+s:''].filter(Boolean).join('、'),true);return}
 if(S.energy<price.build){flash('力气不足，按 Z 睡一觉吧',true);return}
 const b={type,angle:orientation,pose:ghostFrame.toArray()}
 S.built.push(b);W.addBuild(b);W.keepClear()
 S.wood-=w;S.stone-=s;S.energy-=price.build
 strike('build',ghostFrame)
 flash('已放置'+name);cancel();persist()
}
function remove(){
 let found,range=4.2
 for(let o of W.objects)if(o.build&&dist(o.dir,pos())<range){found=o;range=dist(o.dir,pos())}
 if(!found){flash('走到自建物旁再回收吧',true);return}
 const [name,w,s]=recipes[found.kind]
 W.removeBuild(found);W.keepClear();S.wood+=w;S.stone+=s
 flash('已回收'+name+'，材料返还背包');sound('build');cancel();persist()
}
function what(o){
 const k=actionOf(o)
 if(o.kind==='plot'){
   const p=o.field.plots[o.i],name=crops[p.crop]?.name
   return ({hoe:'锄地',seed:'播种 · '+crops[S.seed].name,water:'浇水 · '+name+' '+(p.stage+1)+'/4',harvest:'收获'+name,giant:'收获巨型'+name,growing:name+' '+(p.stage+1)+'/4 · 已浇水'})[k]
 }
 return ({cabin:'睡到明早',bear:'和栗栗聊聊',market:openShop()?'松果杂货铺':'查看营业时间',cottage:'栗栗的小屋',axe:'砍树',pick:'敲石头',shell:'拾贝壳'})[k]
}
function target(){
 aim=null
 let score=Infinity
 const here=pos(),front=Z.clone().applyQuaternion(q().setFromAxisAngle(Y,S.facing)).applyQuaternion(F)
 if(planType){
   buildTarget()
   W.select(null,t)
   const [name,w,s]=recipes[planType]
   prompt((ok?'放置':planDir&&dist(pos(),planDir)>5.8?'走近一点':'换个位置')+' · '+name,true);return
 }
 for(const o of W.objects){
   if(!workable(o)||o.dir.distanceToSquared(here)>.116)continue
   const d=dist(here,o.dir)
   if(d>cap(o))continue
   const k=actionOf(o)
   let priority=d-front.dot(o.dir)*R*.195
   if(o.kind==='plot'&&k==='growing')priority+=1.6
   if(o.kind==='bear')priority-=.6
   if(k==='giant')priority-=1.3
   if(k===tools[S.tool])priority-=clickTool?1.66:.53
   if(lock===o&&k!=='growing')priority-=3
   if(auto?.obj===o)priority-=6
   if(priority<score){aim=o;score=priority}
 }
 W.select(aim,t)
 if(auto&&auto.obj)prompt('前往 · '+what(auto.obj),false,true)
 else if(aim)prompt(what(aim),false,actionOf(aim)==='growing')
 else prompt('')
}
function face(dir,instant=false,dt=.05){
 const local=dir.clone().applyQuaternion(F.clone().invert())
 if(local.x*local.x+local.z*local.z<1e-10)return
 const angle=Math.atan2(local.x,local.z)-S.facing
 S.facing+=Math.atan2(Math.sin(angle),Math.cos(angle))*(instant?1:1-Math.exp(-dt*22))
 S.facing%=TAU
}
function strike(k,f){
 actTool=k==='giant'?'harvest':k;actTime=t
 W.burst(f,k);sound(k==='shell'?'harvest':k)
}
function doAction(o){
 if(paused()||!o||!workable(o)||dist(pos(),o.dir)>cap(o)+.01)return
 const k=actionOf(o)
 if(k==='market'||k==='bear'||k==='cottage'||k==='cabin'){
   if(k==='cabin')show('sleep')
   else if(k==='market'&&!openShop())flash('营业时间 07:00 – 19:00 · 栗栗回家了')
   else if(k==='cottage'&&openShop())flash('栗栗现在在杂货铺')
   else show('shop',openShop()?0:2)
   return
 }
 if(k==='growing'){flash('浇过水了，明早再来看它吧');return}
 if(S.energy<price[k]){flash('力气不足，按 Z 睡觉恢复',true);return}
 if(k==='seed'&&!S.seeds[S.seed]){show('seed');return}
 face(o.dir,true);hideTip()
 clickTool=false
 if(o.kind==='plot'){
   const msg=farm(o.field,o.i)
   if(msg)flash(msg)
   else if(k==='water'&&S.day===1)flash('浇好啦！按 Z 睡到明早，记得再浇水')
   W.refreshFields()
   lock=k==='seed'||k==='hoe'?o:null
   if(lock)S.tool=k==='hoe'?1:2
   else S.tool=0
 }else{
   S.energy-=price[k]
   const [n,count,name]=k==='axe'?['wood',4,'木头']:k==='pick'?['stone',3,'石头']:['shell',1,'贝壳']
   S[n]+=count;S.used[o.id]=S.day+2;o.m.visible=false
   flash(name+' +'+count);S.tool=k==='axe'?3:k==='pick'?4:0;lock=null
 }
 strike(k,o.f);persist();target();update()
}
function act(){
 if(paused())return
 if(planType){build();return}
 auto=null;target()
 if(aim)doAction(aim)
 else flash('靠近目标，或直接点击它')
}
function tap(x,y,touch=false){
 if(paused())return
 const hit=W.ray(x,y,!!planType)
 if(!hit)return
 if(planType){
   const confirmed=!touch||(planDir&&dist(planDir,hit.dir)<.26)
   planDir=hit.dir
   if(confirmed)build()
   else {buildTarget();flash('点「放置」或再点同一处确认')}
   return
 }
 const o=hit.obj
 if(o&&workable(o)){
   if(dist(pos(),o.dir)<=cap(o)){auto=null;doAction(o)}
   else auto={dir:o.dir,obj:o,life:7}
 }else auto={dir:hit.dir,life:7}
}
function blockers(here){
 return W.objects.filter(o=>o.m?.visible&&o.dir.distanceToSquared(here)<.185&&['axe','market','cabin','cottage','pick','fence','bench','lamp','bear'].includes(o.kind))
}
function allowed(step,old,near){
 for(let o of near){
   let d=step.distanceTo(o.dir)*R
   if(o.kind==='fence'||o.kind==='bench'){
     const inv=o.m.quaternion.clone().invert(),local=step.clone().sub(o.dir).applyQuaternion(inv).multiplyScalar(R)
     if(jump>.71||Math.abs(local.x)>1||Math.abs(local.z)>(o.kind==='fence'?.32:.53))continue
     const was=old.clone().sub(o.dir).applyQuaternion(inv).multiplyScalar(R)
     const z=o.kind==='fence'?.32:.53
     const depth=p=>Math.min(1-Math.abs(p.x),z-Math.abs(p.z))
     if(depth(was)>=depth(local))continue
     return false
   }
   if(d>=old.distanceTo(o.dir)*R-.0001)continue
   const bound=({axe:.49,market:1.32,cabin:1.78,cottage:1.35,pick:.64,lamp:.31,bear:.54})[o.kind]
   if(d<bound&&!(jump>.62&&o.kind==='pick'))return false
 }
 return true
}
function move(dt){
 let x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))+(stick?.x||0)
 let z=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))+(stick?.z||0)
 const here=pos(),cam=viewBasis()
 let vec=v(x,0,z).applyQuaternion(cam),run=keys.has('ShiftLeft')||keys.has('ShiftRight')
 if(vec.length()>.09){auto=lock=null;planDir=null}
 else if(auto){
   const d=dist(here,auto.dir)
   if((auto.obj&&d<=cap(auto.obj)-.13)||d<.11||auto.life<=0){
     const next=auto.obj
     auto=null
     if(next&&d>cap(next))flash('路被挡住了，换个方向试试')
     else if(next)doAction(next)
   }else{
     if(auto.obj&&d<cap(auto.obj)&&auto.stuck){const next=auto.obj;auto=null;doAction(next)}
     else{
       vec=auto.dir.clone().projectOnPlane(here).normalize()
       auto.life-=dt
     }
   }
 }
 const mag=vec.length()
 let walking=false
 if(mag>.09&&dt>0&&!paused()){
   vec.normalize()
   const length=(run?5.65:3.52)*dt*Math.min(1,mag)
   const near=blockers(here)
   const options=auto?(auto.side?[0,.45,.94,1.36,1.58,1.92,2.26,2.57,2.84,3.14].map(a=>a*auto.side):
     [0,.45,-.45,.94,-.94,1.36,-1.36,1.58,-1.58,1.94,-1.94,2.3,-2.3,2.63,-2.63,2.9,-2.9,3.14]):
     [0,.45,-.45,.94,-.94,1.36,-1.36]
   for(const angle of options){
     const direction=vec.clone().applyAxisAngle(here,angle)
     const delta=q().setFromAxisAngle(here.clone().cross(direction).normalize(),length/R)
     const next=here.clone().applyQuaternion(delta)
     if(!allowed(next,here,near))continue
     if(auto)auto.side=Math.sign(angle)
     F.premultiply(delta).normalize()
     face(direction,false,dt);walking=true
     if(t-stepTime>(run?.205:.302)&&jump<.01){sound('step');stepTime=t}
     break
   }
   if(!walking&&auto)auto.stuck=true
 }
 motion=lerp(motion,walking?1:0,1-Math.exp(-dt*15))
 if(jump>0||vy>0){vy-=12.7*dt;jump=Math.max(0,jump+vy*dt);if(!jump)vy=0}
}
function keydown(e){
 unlock()
 if(e.ctrlKey||e.metaKey||e.altKey)return
 const code=e.code
 if(code==='Space'||code==='Enter'||code.startsWith('Arrow'))e.preventDefault()
 if(e.repeat)return
 if(paused()){
   if(code==='Enter'&&paused()==='sleep'){show('',0,true);rest()}
   if(code==='Escape'||code==='KeyB'&&paused()==='bag'||code==='KeyM'&&paused()==='map')show('',0,true)
   return
 }
 keys.add(code)
 if(code==='Escape'){if(planType)cancel();else show('menu')}
 if(code==='KeyB')show('bag')
 if(code==='KeyH')go(0)
 if(code==='KeyM')show('map')
 if(code==='KeyV')mute()
 if(code==='KeyZ')show('sleep')
 if(code==='KeyE'||code==='Enter')act()
 if(code==='KeyR')rotate()
 if(code==='Space'&&jump<.01){vy=4.81;sound('choose')}
 if(code==='KeyQ')S.yaw+=TAU/8
 if(code==='KeyC')S.yaw-=TAU/8
 if(code.startsWith('Digit')&&+code[5]>=1&&+code[5]<=7)choose(+code[5]-1)
}
addEventListener('keydown',keydown)
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{stop();persist()})
addEventListener('pagehide',persist)
document.addEventListener('visibilitychange',()=>{stop();persist();last=performance.now()})
addEventListener('pointerdown',e=>{unlock();if(e.target.closest('button'))e.target.closest('button').blur()},{capture:true})
canvas.addEventListener('pointerdown',e=>{
 if(paused())return
 if(e.button===2&&planType){cancel();return}
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,drag:false}
 canvas.setPointerCapture(e.pointerId)
})
canvas.addEventListener('contextmenu',e=>e.preventDefault())
canvas.addEventListener('pointermove',e=>{
 if(paused())return
 if(!pointer){
   if(planType&&e.pointerType==='mouse')planDir=W.ray(e.clientX,e.clientY,true)?.dir
   return
 }
 if(pointer.id!==e.pointerId)return
 let p=pointer
 if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>5)p.drag=true
 if(p.drag){
   S.yaw-=(e.clientX-p.lx)*.0061
   S.tilt=clamp(S.tilt+(e.clientY-p.ly)*.137,23,77)
   planDir=null;auto=null
 }
 p.lx=e.clientX;p.ly=e.clientY
})
canvas.addEventListener('pointerup',e=>{
 if(pointer?.id!==e.pointerId)return
 if(!pointer.drag)tap(e.clientX,e.clientY,e.pointerType==='touch')
 pointer=null
})
canvas.addEventListener('pointercancel',()=>pointer=null)
canvas.addEventListener('wheel',e=>{
 if(paused())return
 S.zoom=clamp(S.zoom*Math.exp(clamp(e.deltaY,-160,160)*.00115),.62,4.4)
 e.preventDefault()
},{passive:false})
const joy=$('joy')
function joyMove(e){
 const r=joy.getBoundingClientRect(),x=(e.clientX-r.left-r.width*.5)/(r.width*.37),z=(e.clientY-r.top-r.height*.5)/(r.height*.37)
 const k=Math.max(1,Math.hypot(x,z));stick={x:x/k,z:z/k}
 joy.firstChild.style.transform='translate('+stick.x*28+'px,'+stick.z*28+'px)'
}
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);joyMove(e)}
joy.onpointermove=e=>{if(stick)joyMove(e)}
joy.onpointerup=joy.onpointercancel=()=>{stick=null;joy.firstChild.style.transform=''}
function resize(){W.resize();W.follow(0,true);clockDirty=true}
addEventListener('resize',resize)
function tick(dt){
 t+=dt
 const was=openShop()
 S.hour+=24*dt/S.duration
 if(S.hour>=30){S.hour-=24;dawn()}
 if(was!==openShop())W.refreshWorld()
 if(t>music){sound(S.hour>=6&&S.hour<19?'bird':'cricket');music=t+10+Math.random()*11}
 for(let step=dt;step>0;step-=.033)move(Math.min(step,.033))
 W.follow(dt)
 W.placeHero(t,motion,clamp((t-actTime)/.49,0,1),actTool,jump,dt)
 target();update()
 W.render(t,dt,clockDirty)
 clockDirty=false
 if(t-lastSave>2.5)persist()
}
function loop(now){
 const dt=Math.max(0,Math.min(.5,(now-last)/1000));last=now
 if(!document.hidden&&!paused())tick(dt)
 else if(clockDirty)W.render(t,0,true)
 requestAnimationFrame(loop)
}
setup({stop,go,choose,rest,act,cancel,plan,rotate,remove,resize})
if(S.tool>4)S.tool=0
tick(0)
if(!saved)flash('本地存储不可用，当前进度仅在本页保留')
$('loading').hidden=true
last=performance.now();requestAnimationFrame(loop)
if(__TEST__)window.game={W,S,key,persist,tick,move,rest,go,doAction,act,tap,choose,show,paused,plan,rotate,remove,newDay,aim:()=>aim,keys,set:(f)=>F.copy(f),frame,axis,ghost:()=>({ghostFrame,ok}),get:()=>({aim:aim?.kind,auto:auto?.obj?.kind,jump,t})}





