import * as T from 'three'
import {v,q,rng,TAU,add,group,bake,peb,box,cyl,pad} from './geo'
export const crops=[
 {id:'carrot',name:'胡萝卜',buy:4,sell:14,},
 {id:'turnip',name:'白萝卜',buy:7,sell:23,},
 {id:'pumpkin',name:'南瓜',buy:12,sell:38,},
 {id:'strawberry',name:'草莓',buy:15,sell:47},
 {id:'starfruit',name:'星星果',buy:22,sell:78}
]
const palette=[
 [0x3d9b67,0x5abf5d,0x82cf56,0xb0de62],
 [0x238473,0x32a777,0x5aba63,0x89cf68],
 [0xe56157,0xff8475,0xffa889,0xffc0a1],
 [0xb7a12f,0xefba3f,0xffd656,0xffe774]
]
export function tree(type){
 const g=group(),c=palette[type%4],rand=rng(type+982)
 cyl(g,0x99573c,0,.65,0,.18,.27,1.39)
 for(let i=0;i<4;i++){
   const r=group(g)
   r.rotation.y=i*1.57
   peb(r,0x955739,.16,.06,0,.28,.18,.14)
   cyl(r,0x965439,.21,1.05,0,.085,.115,.79,6).rotation.z=-.8
 }
 if(type===4||type===5){
   for(let i=0;i<3;i++){
     const t=cyl(g,c[i],0,1.47+i*.62,0,.16-i*.06,1.02-i*.17,1.42,9)
     t.rotateY(i*.33)
     for(let j=0;j<5;j++){
       const a=(j+i*.4)*TAU/5,s=group(g)
       s.rotation.y=a
       peb(s,c[i+1],.56-i*.12,1.15+i*.62,0,.23,.38,.35).rotation.z=.5
     }
   }
 }else{
   peb(g,c[0],0,1.7,0,1.13,1,1.01,1)
   for(let i=0;i<7;i++){
     const a=i*TAU/7,x=.64*Math.cos(a),z=.61*Math.sin(a),b=1.57+rand()*.39
     peb(g,c[i%2?1:2],x,b,z,.72,.69+rand()*.26,.68,1).rotation.z=i*.25
     if(type===0&&i%3!==0){
       peb(g,0xff5940,x*1.99,b-.17,z*1.98,.156,.17,.156,1)
       peb(g,0x48902c,x*1.99+.04,b+.01,z*1.98,.095,.045,.068).rotation.z=.6
     }else if(type===2 || i%3===0)peb(g,c[3],x*1.78,b+.3,z*1.76,.17,.12,.14)
   }
   peb(g,c[2],.02,2.43,-.04,1.0,.83,.92,1)
   peb(g,c[3],-.29,2.66,.16,.62,.62,.7,1)
 }
 return bake(g)
}
export function rock(){
 const g=group()
 for(const [i,x,z,s] of [[0,-.1,0,.69],[1,.4,.15,.4],[2,-.37,.35,.31],[1,.12,-.5,.27]]){
   let m=peb(g,[0x83939d,0xa3adb6,0xbac3c3][i],x,s*.23,z,s,s*.93,s*.83)
   m.rotation.set(i*.6,.4+i,.17)
 }
 peb(g,0xd4d6cd,-.26,.72,.08,.17,.052,.11)
 return bake(g)
}
function leaf(g,c,x,y,z,h,w,angle,tilt){
 const a=group(g,x,y,z)
 a.rotation.y=angle
 const b=group(a)
 b.rotation.z=tilt
 peb(b,c,0,h*.46,0,w,h*.65,w*.5)
}
function daisy(g,c,x,y,z,r){
 const a=group(g,x,y,z)
 a.rotation.x=.56
 for(let k=0;k<5;k++) {
   const b=group(a)
   b.rotation.y=k*TAU/5
   peb(b,c,0,0,r*.63,r*.53,r*.39,r*.58)
 }
 peb(a,0xffb82f,0,r*.25,0,r*.56,r*.48,r*.56)
}
export function wild(type){
 const g=group(),rnd=rng(type*823+298)
 if(type===4){
   for(const [x,z,h] of [[-.14,.1,.19],[.11,-.01,.32]]){
     cyl(g,0xffedc5,x,h*.5,z,h*.21,h*.31,h)
     cyl(g,0xf65837,x,h*.91,z,h*.25,h*.72,h*.51)
     peb(g,0xfff4ce,x,h*1.15,z,h*.31,h*.09,h*.31)
   }
 }else if(type===5){
   for(let i=0;i<5;i++)peb(g,[0x4cab66,0x65c05b,0x97d341][i%3],rnd()*.66-.33,rnd()*.31,rnd()*.42-.2,.27,.36,.31,1)
 }else{
   for(let i=0;i<5;i++){
     const x=rnd()*.44-.22,z=rnd()*.34-.17
     leaf(g,[0x4aa758,0x8bc641,0x63b754][i%3],x,-.015,z,.12+rnd()*.15,.057,i*1.2,.2+rnd()*.83)
     if(type&&i<3){
       let h=.15+rnd()*.18
       cyl(g,0x52a153,x,h*.5,z,.016,.015,h,4)
       daisy(g,[0,0xfff8dc,0xffbe26,0xff8090][type],x,h,z,.067+rnd()*.038)
     }
   }
 }
 return bake(g,false)
}
export function ground(type,seed){
 const g=group(),rnd=rng(seed*2926+1),raw=type===0,wet=type===2
 const base=raw?0xc68c52:wet?0x684029:0x995230
 const top=raw?0xe2af69:wet?0x885139:0xbf7143
 pad(g,base,.057,1.305,1.305,.192,.138)
 pad(g,top,.079,1.263,1.262,.054,.12)
 if(!raw){
   for(let t=-1;t<2;t++){
     const y=.099+rnd()*.008
     peb(g,wet?0x935a3f:0xd5884d,t*.365,y,0,.176,.068,.592,1)
   }
 }else{
   for(const s of [-1,1]){
     leaf(g,0x8ac747,s*.397,.082,s*.32,.16,.065,.3,.41)
     leaf(g,0x63ac47,s*.397,.08,s*.32,.14,.055,2,.87)
   }
 }
 for(let i=0;i<14;i++){
   let size=rnd()*.042+.027
   peb(g,i%2===0?base:wet?0xb37a4e:0xf1ac66,rnd()*1.08-.54,raw?.109:.131,rnd()*1.08-.54,size,size*.62,size*.86)
 }
 if(type===3){
   for(let i=-1;i<2;i++)peb(g,0xffda94,i*.318,.179,.016,.077,.045,.057)
 }
 return bake(g,false)
}
export function plant(k,stage){
 const g=group()
 let h=.01
 const adult=stage===3
 if(stage>=2){
   if(k===0){
     h=adult?.39:.233
     cyl(g,0xf4731e,0,h*.37,0,h*.82,h*.36,h*.96,10)
     peb(g,0xff8b14,0,h*.81,0,h*.84,h*.38,h*.84,1)
     box(g,0xffb638,-.048,h*.77,h*.787,.138,.023,.018)
   }else if(k===1){
     h=adult?.461:.29
     peb(g,0xfff7d4,0,h*.37,0,h*.94,h*.82,h*.94,1)
     peb(g,0xc376c9,0,h*.86,0,h*.78,h*.39,h*.78,1)
   }else if(k===3){
     h=adult?.49:.32
     cyl(g,0xf74455,0,h*.5,0,h*.81,h*.31,h,9)
     peb(g,0xff5161,0,h*.93,0,h*.84,h*.41,h*.84,1)
     for(let j=0;j<17;j++)peb(g,0xffde75,Math.sin(j*2.4)*h*(.54+(j%3)*.118),h*(.425+(j%3)*.242),Math.cos(j*2.4)*h*(.54+(j%3)*.118),h*.077,h*.103,h*.077)
   }else if(k===4){
     h=adult?.69:.42
     const star=new T.Shape()
     for(let i=0;i<10;i++){
       const a=i*TAU/10,r=h*(i%2?.359:.622)
       star[i?"lineTo":"moveTo"](Math.sin(a)*r,Math.cos(a)*r)
     }
     star.closePath()
     const o=add(g,new T.ExtrudeGeometry(star,{depth:.19,bevelSegments:2,bevelSize:.04,bevelThickness:.057}),0xffc920,0,h*.55,-.103)
     o.rotation.x=-.29
   }else{
     h=adult?.65:.36
     for(let i=0;i<9;i++){
       const a=group(g);a.rotation.y=TAU*i/9
       peb(a,i%2===0?0xff9720:0xff7b12,h*.376,h*.478,0,h*.487,h*.563,h*.371,1)
     }
     cyl(g,0x779436,0,h*1.087,0,h*.08,h*.143,h*.27).rotation.z=-.3
   }
 }
 const size=[.23,.395,.445,.6][stage],leaves=[2,4,6,7][stage]
 for(let i=0;i<leaves;i++){
   const a=TAU*i/leaves+.32
   const c=[0x65ba27,0x3aab45,0x96da2f,0x388838][i%4]
   const y=k===2&&stage>=2?.017:h+.02
   leaf(g,c,0,y,0,k===2&&stage>=2?.62:size*(.82+(i%2)*.23),size*(k===0?.225:.328),a,k===2&&stage>=2?1.27:i%2?.54:1.0)
 }
 if(k===2&&stage>=2)leaf(g,0x74b643,0,h*1.05,0,h*.55,h*.22,.4,1.18)
 if(stage===1&&k!==0)daisy(g,0xffdd43,.1,.26,.085,.093)
 return bake(g)
}
export function lake(){
 const g=group()
 function patch(color,s,y){
   const points=[0,y,0],tri=[]
   for(let j=0;j<=24;j++){
     const a=j*TAU/24,b=s*(1+.09*Math.cos(a*3)+.058*Math.sin(a*5)),x=Math.cos(a)*b*1.57,z=Math.sin(a)*b*1.15
     points.push(x,y-(x*x+z*z)/26,z)
     if(j)tri.push(0,j+1,j)
   }
   const geo=new T.BufferGeometry();geo.setIndex(tri);geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.computeVertexNormals();add(g,geo,color)
 }
 patch(0xd4b16b,1.12,.024)
 patch(0xffdb82,1.05,.05)
 patch(0x52e5cc,1,.075)
 patch(0x32bacc,.87,.093)
 patch(0x339ed0,.64,.107)
 const rnd=rng(62)
 for(let i=0;i<14;i++){
   const x=rnd()*2.2-1.1,z=rnd()*1.07-.56
   peb(g,i%2?0xa1f9ee:0x67dce4,x,.11-(x*x+z*z)/26,z,rnd()*.12+.053,.012,.021)
 }
 for(let i=0;i<9;i++){
   const a=i*.41+.12,x=Math.cos(a)*1.59,z=Math.sin(a)*1.145,s=rnd()*.21+.081
   peb(g,i%2?0x92a5a3:0xbac3b7,x,0,z,s,s*.87,s)
 }
 for(const [x,z] of [[-.69,-.39],[-.47,-.13],[.78,.24]]){
   cyl(g,0x85c836,x,.115,z,.225,.22,.027)
   if(x<-.5 || x>.5)daisy(g,0xff9cbb,x,.189,z,.144)
 }
 for(let i=0;i<6;i++){
   const x=.427+rnd()*.572,z=-.84,h=.23+rnd()*.6
   cyl(g,0x73ae33,x,h*.5,z,.026,.025,h,5)
   cyl(g,0xa6622a,x,h,z,.048,.058,.218,6)
 }
 return bake(g,false)
}



