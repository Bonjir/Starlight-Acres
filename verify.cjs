const {chromium}=require('playwright-core'),assert=require('assert/strict')
const path=require('path'),{pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 const page=await browser.newPage({viewport:{width:1170,height:755}})
 const errors=[]
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){console.log(m.type(),m.text().slice(0,1000));if(m.type()==='error')errors.push(m.text())}})
 page.on('pageerror',e=>{errors.push(String(e));console.log('ERR',e)})
 page.setDefaultTimeout(6000)
 const file=pathToFileURL(path.resolve('test.html')).href
 await page.goto(file)
 const ev=f=>page.evaluate(f),snap=name=>page.screenshot({path:name+'.png'})
 const reload=async()=>{await page.reload();await page.locator('#loading').waitFor({state:'hidden'})}
 const k=x=>page.keyboard.press(x),click=x=>page.locator(x).click()
 await k('b');await click('[data-a="seed:3"]')
 assert.equal(await ev(()=>game.S.seed),3)
 await k('b');await k('b');assert.equal(await ev(()=>game.paused()),'')
 await k('Escape');await click('[data-a="settings"]');await click('[data-a="duration:120"]')
 assert.equal(await ev(()=>game.S.duration),120)
 await k('Escape')
 console.log('seed select, shortcut toggles, day length settings OK')
 const giant=await ev(()=>{
   const {W,S,doAction,set,rest,frame}=game
   S.seed=0;S.energy=100; const ft=W.plots.slice(9,18)
   for(let day=1;day<4;day++){
     for(let o of ft){
       set(frame(0,1.18,o.f))
       if(day===1){doAction(o);doAction(o)}
       doAction(o)
       if(!o.field.plots[o.i].wet)throw Error('unwatered '+o.i)
     }
     const prev=Math.random
     Math.random=()=>.29999
     rest()
     Math.random=prev
   }
   game.go(1);game.tick(0)
   return S.fields[1]
 })
 assert.equal(giant.giant,true);console.log('giant farm',giant)
 await snap('giant')
 await reload()
 assert.equal(await ev(()=>game.S.fields[1].giant),true)
 await k('e')
 assert.equal(await ev(()=>game.S.goods[0]),12)
 const thresholds=await ev(()=>{
   const f=game.S.fields[2],r=Math.random
   f.plots.forEach(p=>Object.assign(p,{soil:1,crop:1,stage:2,wet:true}))
   Math.random=()=>.3;game.newDay()
   const a=f.giant
   Math.random=()=>0;game.newDay()
   const b=f.giant
   Math.random=r
   return [a,b]
 })
 assert.deepEqual(thresholds,[false,false]);console.log('giant probability boundary, reload, no reroll, harvest OK')
 const econ=await ev(()=>{
   const {W,S}=game;S.energy=0
   const o=W.objects.find(o=>o.kind==='axe'&&o.m.visible)
   game.set(game.frame(0,1,o.f))
   game.doAction(o)
   if(!o.m.visible||S.wood)throw Error('zero energy')
   game.rest();game.doAction(o)
   const r=W.objects.find(o=>o.kind==='pick'&&o.m.visible)
   game.set(game.frame(0,1,r.f));game.doAction(r)
   return [S.energy,S.wood,S.stone]
 })
 assert.deepEqual(econ,[88,4,3])
 console.log('energy, gather OK')
 const build=await ev(()=>{
   const {W,S,frame,plan,tick,act,go}=game
   go(0);plan('fence');tick(0)
   if(game.ghost().ok)throw Error('allowed on plot')
   act()
   if(S.built.length!==0)throw Error('collision')
   S.wood=40;S.stone=40
   const all=['fence','bench','lamp','road','cabin']
   for(let type of all){
     const radius={fence:.765,bench:.88,lamp:.34,road:.84,cabin:2.31}[type]
     let found=false
     for(let u=0;u<250&&!found;u++){
       const q=frame(Math.sin(u)*Math.sqrt(u)*2,Math.cos(u)*Math.sqrt(u)*2)
       if(!W.fits(frame(0,-Math.max(1.66,radius+.93),q),radius,true))continue
       game.set(q);plan(type);game.rotate();tick(0)
       if(!game.ghost().ok)continue
       act();found=true
       plan(type);tick(0)
       if(game.ghost().ok)throw Error('overlap')
     }
     if(!found)throw Error('no location for '+type)
   }
   game.choose(0);game.persist()
   return [S.built,S.wood,S.stone]
 })
 assert.equal(build[0].length,5)
 console.log('build and overlap OK',build[1],build[2])
 await reload()
 assert.deepEqual(await ev(()=>[game.S.built,game.S.wood,game.S.stone]),build)
 await ev(()=>game.remove())
 assert.equal(await ev(()=>game.S.built.length),4)
 console.log('reloaded five buildings, removal refunded')
 await ev(()=>{game.S.hour=20;game.W.refreshWorld();game.go('shop');game.tick(0);game.act()})
 console.log('night',await ev(()=>game.paused()))
 assert.equal(await ev(()=>game.paused()),'shop')
 assert.equal(await page.locator('[data-a="tab:0"]').isDisabled(),true)
 await k('Escape')
 await ev(()=>{localStorage.clear();window.addEventListener('pagehide',()=>localStorage.clear())})
 await reload()
 const orbit=await ev(()=>{
   const {W,keys,go,S,move,frame}=game
   go(0)
   keys.add('KeyD')
   const orig=W.frameP.clone(),radius=W.hero.getWorldPosition(W.hero.position.clone()).length()
   let min=1,max=0,cam=1,lowest=0
   const dt=Math.PI*2*10.8/3.52/1200
   let q=W.camera.quaternion.clone()
   for(let i=0;i<1200;i++){
      move(dt)
      W.follow(dt)
      W.placeHero(i*dt,1,0,'',0,dt)
      const k=q.dot(W.camera.quaternion)
      min=Math.min(min,Math.abs(k));max=Math.max(max,Math.abs(1-W.playerPos().length()))
      lowest=Math.min(lowest,W.playerPos().y)
      q.copy(W.camera.quaternion)
      cam=Math.min(cam,game.axis(W.hero.quaternion).dot(W.playerPos()))
   }
   keys.clear()

   const dot=Math.abs(W.frameP.dot(orig))
   return {dot,min,max,cam,lowest,radius}
 })
 console.log('complete orbit with collisions',orbit)
 assert(orbit.lowest<-.99999&&orbit.dot>.99999&&orbit.min>.9999&&orbit.cam>.99999&&orbit.radius>=30)
 await ev(()=>{game.go(0);game.S.hour=12;game.S.zoom=4.4;game.W.follow(.1,true);game.tick(0)})
 await snap('planet')
 assert.deepEqual(errors,[])
 console.log('PASS')
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})

