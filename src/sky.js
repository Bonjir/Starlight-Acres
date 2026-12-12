import * as T from 'three'
import {rng,v,TAU,lerp,clamp} from './geo'
const stars=[],rand=rng(986),sky=document.querySelector('#sky'),c=sky.getContext('2d')
for(let i=0;i<390;i++)stars.push([rand(),rand(),.53+rand()*1.15,rand()*TAU])
const stops=[
 [0,'#20204c','#323e7b','#835999'],[5,'#242350','#574987','#ec8c86'],
 [6,'#7067b5','#f8978b','#ffe3ae'],[7,'#589cdb','#88d6ef','#fff3d4'],
 [8,'#4189d8','#79cef1','#e5f6ec'],[12,'#427ddd','#71c8f5','#d9f9f4'],
 [16,'#4786da','#84c7f6','#fdf5db'],[17.5,'#8975ca','#ef9faa','#ffe0a7'],
 [18.6,'#52408f','#b665a2','#ffaf79'],[20,'#252059','#464784','#9775b0'],
 [24,'#20204c','#323e7b','#835999']
]
const rgb=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t).getStyle()
function ball(x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()
}
function glow(x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
 ball(x,y,r,g)
}
function planet(x,y,r,large,light){
 c.save()
 c.translate(x,y);c.rotate(large?-.32:.32)
 const ring=(a,b,w,color)=>{
   c.lineWidth=r*w;c.strokeStyle=color
   c.beginPath();c.ellipse(0,0,r*1.71,r*.355,0,a,b);c.stroke()
 }
 if(large){
   ring(Math.PI,TAU,.215,'#ffda9d')
   ring(Math.PI,TAU,.076,'#fff1c4')
 }
 const cols=large?['#fff0ad','#f6a664','#e9857a','#b65c8f']:['#f5c6dd','#ba95e7','#9f85de','#7577cd']
 const g=c.createLinearGradient(0,-r,0,r)
 cols.forEach((k,i)=>g.addColorStop(i/3,k))
 ball(0,0,r,g)
 c.save();c.clip()
 for(const [z,width,col] of [[-.61,.119,'#fff4c0aa'],[-.37,.075,'#ffebe790'],[-.23,.18,'#fff4c26e'],[.06,.06,'#ffedef64'],[.18,.18,'#f4e7cf69'],[.54,.084,'#fff9da88']]){
   c.beginPath();c.strokeStyle=col;c.lineWidth=r*width
   c.moveTo(-r,z*r);c.quadraticCurveTo(0,(z+.34)*r,r,z*r);c.stroke()
 }
 const h=c.createRadialGradient(-.47*r,-.63*r,0,0,0,r)
 h.addColorStop(0,'#fffddb9e');h.addColorStop(.56,'#fff2d71c');h.addColorStop(.9,'#ffc0f000');h.addColorStop(1,'#f5dbff59')
 ball(0,0,r,h);ball(0,0,r,'rgba(132,195,255,'+light*.17+')')
 c.restore()
 if(large){ring(0,Math.PI,.211,'#ffe1ac');ring(0,Math.PI,.085,'#fff5d1')}
 c.restore()
}
function cloud(x,y,w){
 c.save();c.translate(x,y);c.scale(w,w*.61)
 const grad=c.createLinearGradient(0,-.5,0,.36)
 grad.addColorStop(0,'#fffef0');grad.addColorStop(.72,'#f1fafd');grad.addColorStop(1,'#d2effb')
 c.fillStyle=grad
 c.beginPath()
 c.moveTo(-1,0);c.bezierCurveTo(-.98,-.24,-.77,-.31,-.64,-.24)
 c.bezierCurveTo(-.55,-.7,-.13,-.76,.04,-.38)
 c.bezierCurveTo(.16,-.55,.49,-.54,.56,-.2)
 c.bezierCurveTo(.87,-.25,.93,-.09,1,.04)
 c.bezierCurveTo(.82,.15,-.65,.26,-1,0)
 c.fill();c.restore()
}
let last=-1,prev=-1
export function drawSky(t,hour,day,yaw,force=false){
 const w=innerWidth,h=innerHeight,unit=Math.min(w,h),dp=Math.min(1.4,devicePixelRatio)
 if(!force&&t-last<.048&&Math.abs(hour-prev)<.08)return
 last=t;prev=hour
 if(sky.width!==Math.round(w*dp)||sky.height!==Math.round(h*dp)){
   sky.width=Math.round(w*dp);sky.height=Math.round(h*dp)
 }
 c.setTransform(dp,0,0,dp,0,0)
 const f=hour%24,i=stops.findIndex(k=>k[0]>f),s=stops[i-1],e=stops[i],a=(f-s[0])/(e[0]-s[0])
 const g=c.createLinearGradient(0,0,0,h*.84)
 ;[0,.54,1].forEach((k,j)=>g.addColorStop(k,rgb(s[j+1],e[j+1],a)))
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let j=0;j<stars.length;j++){
   const [u,y,r,ph]=stars[j],x=((u+.02*Math.sin(yaw)+2)%1)*w,b=y*h
   if(j%6&&day>.96)continue
   c.globalAlpha=(.67+.32*Math.sin(t*1.7+ph))*(1-day*(j%6?.92:.23))
   if(j%6===0){
     c.beginPath();c.moveTo(x,b-r*4)
     c.quadraticCurveTo(x+r*.42,b-r*.48,x+r*3,b)
     c.quadraticCurveTo(x+r*.42,b+r*.48,x,b+r*4)
     c.quadraticCurveTo(x-r*.42,b+r*.48,x-r*3,b)
     c.quadraticCurveTo(x-r*.42,b-r*.48,x,b-r*4)
     c.fillStyle=j%5?'#ffffff':'#fff4b9';c.fill()
   }else ball(x,b,r*.78,'#f4f4ff')
 }
 c.globalAlpha=1
 const phase=(hour-6)*TAU/24,sun=Math.sin(phase)>0,ang=sun?phase:phase+Math.PI
 const x=w*(.5-.461*Math.cos(ang)),y=h*(.56-.49*Math.sin(ang))
 glow(x,y,unit*.212,sun?'#fff2aeb0':'#d4faff81')
 ball(x,y,unit*.052,sun?'#fff7c4':'#f6fcff')
 if(!sun){
   for(let j=0;j<5;j++)ball(x+Math.cos(j*4)*unit*.03,y+Math.sin(j*4)*unit*.03,unit*(.004+.001*j),'#d1e2fd')
 }
 const px=w*.72+Math.sin(.052*t+yaw)*unit*.036,py=h*.151+Math.sin(.28*t)*unit*.007
 planet(px,py,.06*unit,true,day)
 planet(w*.049+.025*unit*Math.sin(.061*t+yaw),h*.491,.031*unit,false,day)
 for(let j=0;j<4;j++){
   const a=(t*.008+j*.283)%1,xx=(a*1.3-.15)*w,b=(.145+j*.135-a*.086)*h
   const l=c.createLinearGradient(xx-.07*unit,b+.023*unit,xx,b)
   l.addColorStop(0,'#ffffff00');l.addColorStop(1,'#fffff7ba')
   c.beginPath();c.moveTo(xx-.07*unit,b+.023*unit);c.lineTo(xx,b);c.strokeStyle=l;c.lineWidth=1.3;c.stroke()
   ball(xx,b,2,'#ffffe2')
 }
 c.globalAlpha=.12+day*.72
 for(const [a,b,d] of [[.008,.425,.14],[.226,.233,.078],[.903,.374,.106],[.962,.306,.035],[.066,.63,.22],[.874,.592,.17],[.67,.795,.21],[.38,.85,.17]]){
   cloud((a+Math.sin(t*.034+a*55)*.033)*w,b*h,d*unit)
 }
 c.globalAlpha=1
}

// Two small separable blur passes. Bloom stays in linear space and only affects highlights.
export function pipeline(renderer,scene,camera){
 const target=new T.WebGLRenderTarget(1,1,{samples:4,colorSpace:T.SRGBColorSpace})
 const tmp=new T.WebGLRenderTarget(1,1,{depthBuffer:false}),out=tmp.clone()
 const ortho=new T.OrthographicCamera(-1,1,1,-1,0,2),quad=new T.Mesh(new T.PlaneGeometry(2,2))
 quad.frustumCulled=false
 const make=fragmentShader=>new T.ShaderMaterial({
   vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:'varying vec2 coord;uniform sampler2D src;uniform vec2 offset;uniform sampler2D glow;'+fragmentShader,
   uniforms:{src:{value:null},offset:{value:new T.Vector2()},glow:{value:null}},depthTest:false,depthWrite:false})
 const blur=make(`vec3 f(float x){
   vec3 c=texture2D(src,coord+offset*x).rgb;
   return offset.x!=0.?c*smoothstep(.53,.95,dot(c,vec3(.28,.61,.11))):c;
 }
 void main(){gl_FragColor=vec4(f(0.)*.228+(f(1.38)+f(-1.38))*.316+(f(3.23)+f(-3.23))*.07,1.);}`)
 const combine=make(`void main(){
   vec4 color=texture2D(src,coord);
   vec3 b=texture2D(glow,coord).rgb;
   float a=color.a;
   vec3 base=color.rgb/max(.001,a);
   base=mix(vec3(dot(base,vec3(.25,.62,.13))),base,1.07);
   vec3 lit=base+b*.144;
   gl_FragColor=vec4(lit,a);
   #include <colorspace_fragment>
   gl_FragColor.rgb*=a;
 }`)
 const ctx=renderer.getContext()
 const gpu=ctx.getExtension('WEBGL_debug_renderer_info')
 const sw=gpu&&/swiftshader|llvmpipe|software/i.test(ctx.getParameter(gpu.UNMASKED_RENDERER_WEBGL))
 let fast=false
 return {
   resize(w,h,quality){
     fast=quality==='low'||(sw&&quality!=='high')
     const ratio=Math.min(devicePixelRatio,fast?1:1.7,Math.sqrt((fast?1.15e6:3.5e6)/w/h))
     renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
     target.samples=fast?0:4;target.setSize(Math.floor(w*ratio),Math.floor(h*ratio))
     tmp.setSize(Math.ceil(w/4),Math.ceil(h/4));out.setSize(tmp.width,tmp.height)
   },
   render(){
     if(fast){renderer.render(scene,camera);return}
     renderer.setRenderTarget(target);renderer.render(scene,camera)
     quad.material=blur
     blur.uniforms.src.value=target.texture;blur.uniforms.offset.value.set(1/tmp.width,0)
     renderer.setRenderTarget(tmp);renderer.render(quad,ortho)
     blur.uniforms.src.value=tmp.texture;blur.uniforms.offset.value.set(0,1/tmp.height)
     renderer.setRenderTarget(out);renderer.render(quad,ortho)
     quad.material=combine;combine.uniforms.src.value=target.texture;combine.uniforms.glow.value=out.texture
     renderer.setRenderTarget(null);renderer.render(quad,ortho)
   }
 }
}


