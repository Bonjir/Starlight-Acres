import * as T from 'three'
export const R=10.8, X=new T.Vector3(1,0,0), Y=new T.Vector3(0,1,0), Z=new T.Vector3(0,0,1), TAU=Math.PI*2
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const q=()=>new T.Quaternion()
export const lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp
export function rng(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
// Local frames carry their tangent basis through both poles.
export function frame(x,z,base=q()){
 const arc=Math.hypot(x,z)
 return arc===0?base.clone():base.clone().multiply(q().setFromAxisAngle(v(z/arc,0,-x/arc),arc/R))
}
export const axis=f=>Y.clone().applyQuaternion(f)
export const dist=(u,w)=>u.angleTo(w)*R
export function stand(o,f,h=0,rot=0){
 o.quaternion.copy(f)
 o.position.copy(axis(f)).multiplyScalar(R+h)
 if(rot)o.rotateY(rot)
 return o
}
export function group(g,x=0,y=0,z=0){
 const o=new T.Group()
 o.position.set(x,y,z)
 if(g)g.add(o)
 return o
}
const mat=new Map()
export function add(g,shape,c,x=0,y=0,z=0){
 if(!mat.has(c)) mat.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}))
 const o=new T.Mesh(shape,mat.get(c));g.add(o);o.position.set(x,y,z);return o
}
const shapes=[0,1,2].map(i=>new T.IcosahedronGeometry(1,i)),cube=new T.BoxGeometry(1,1,1)
export function peb(g,c,x,y,z,r,h=r,d=r,l=0){
 const o=add(g,shapes[l],c,x,y,z);o.scale.set(r,h,d);return o
}
export function box(g,c,x,y,z,w,h,d){
 const o=add(g,cube,c,x,y,z);o.scale.set(w,h,d);return o
}
export function cyl(g,c,x,y,z,r,b,h,n=8){
 return add(g,new T.CylinderGeometry(r,b,h,n),c,x,y,z)
}
const flat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
// Bake opaque low-poly models into a single vertex-colored mesh per reusable asset.
export function bake(g,cast=true,receive=true){
 g.updateMatrixWorld(true)
 const p=[],col=[],tmp=v(),m=new T.Matrix4(),inv=g.matrixWorld.clone().invert()
 g.traverse(o=>{
   if(!o.isMesh)return
   m.multiplyMatrices(inv,o.matrixWorld)
   const geo=o.geometry,att=geo.attributes.position,cl=geo.attributes.color,index=geo.index,c=o.material.color
   for(let i=0,n=index?index.count:att.count;i<n;i++){
     const j=index?index.getX(i):i
     tmp.fromBufferAttribute(att,j).applyMatrix4(m)
     p.push(tmp.x,tmp.y,tmp.z)
     if(cl)col.push(cl.getX(j)*c.r,cl.getY(j)*c.g,cl.getZ(j)*c.b)
     else col.push(c.r,c.g,c.b)
   }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geo.computeVertexNormals()
 const o=new T.Mesh(geo,flat)
 o.castShadow=cast;o.receiveShadow=receive;return o
}
// Instances are culled in groups by the renderer.
export function batch(scene,asset,poses){
 if(!poses.length)return
 const obj=new T.InstancedMesh(asset.geometry,asset.material,poses.length)
 obj.castShadow=asset.castShadow
 obj.receiveShadow=asset.receiveShadow
 poses.forEach((o,i)=>{o.updateMatrix();obj.setMatrixAt(i,o.matrix)})
 scene.add(obj)
 return obj
}
export function globe(){
 const g=new T.IcosahedronGeometry(R,15),ps=g.attributes.position,arr=[]
 const rand=rng(193),color=new T.Color(),p=v()
 for(let i=0;i<ps.count;i+=3){
   p.fromBufferAttribute(ps,i)
   const k=.5+.25*Math.sin(p.x*.95+p.y*.4)+.25*Math.sin(p.z*1.25+p.y*.5)
   color.set(0x79c96b).lerp(new T.Color(0xb1da66),k*.89+rand()*.11).multiplyScalar(.948+rand()*.078)
   for(let j=0;j<3;j++)arr.push(color.r,color.g,color.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(arr,3))
 const o=new T.Mesh(g,flat);o.receiveShadow=true;return o
}
export function pad(g,c,y,w,d,h=.1,r=.14){
 const x=w/2,z=d/2
 const s=new T.Shape()
 s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.quadraticCurveTo(x,-z,x,-z+r)
 s.lineTo(x,z-r);s.quadraticCurveTo(x,z,x-r,z)
 s.lineTo(-x+r,z);s.quadraticCurveTo(-x,z,-x,z-r)
 s.lineTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z)
 const o=add(g,new T.ExtrudeGeometry(s,{depth:h,bevelThickness:.023,bevelSize:.023,bevelSegments:1,curveSegments:3}),c,0,y-h,0)
 o.rotation.x=-Math.PI/2
 return o
}
export const softMat=(()=>{
 const cv=document.createElement('canvas');cv.width=cv.height=64
 const ctx=cv.getContext('2d'),a=ctx.createRadialGradient(32,32,0,32,32,32)
 a.addColorStop(0,'rgba(0,0,0,.64)');a.addColorStop(.58,'rgba(0,0,0,.44)');a.addColorStop(1,'rgba(0,0,0,0)')
 ctx.fillStyle=a;ctx.fillRect(0,0,64,64)
 return new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,opacity:.58,color:0x443432})
})()
const plane=new T.PlaneGeometry(2,2,8,8)
export function shade(r,d=r){
 const s=new T.Mesh(plane,softMat)
 s.scale.set(r,d,1);s.rotation.x=-Math.PI/2
 return s
}
