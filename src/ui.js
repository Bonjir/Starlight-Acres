import {icon} from './icons'
import {crops} from './garden'
import {S,seedIcon,level,openShop,recipes,save,saved} from './state'
import {places} from './world'
import {sound,setMuted} from './audio'
export const $=id=>document.getElementById(id)
export const tools=['hoe','seed','water','axe','pick','fence','hammer']
export const toolNames=['锄头','种子','洒水壶','斧头','石镐','木篱笆','建造']
const art={
 map:'<path fill="#9ce2cf" d="m4 9 8-4 10 4 7-4v20l-7 4-10-4-8 4Z"/><path d="M12 6v19m10-16v19"/><path fill="#ff9263" d="M24 10q0 4-7 11-7-7-7-11a7 7 0 1 1 14 0Z"/><circle cx="17" cy="10" r="2.1" fill="#fffdd6"/>',
 audio:'<path d="M4 13h5l8-7v21l-8-7H4z" fill="#f7b24d"/><path d="M21 11q6 5 0 11m4-15q10 9 0 19"/>',
 muted:'<path d="M4 13h5l8-7v21l-8-7H4z" fill="#edca94"/><path d="m22 13 7 7m0-7-7 7"/>',
 menu:'<path d="M7 9h19M7 16.5h19M7 24h19" stroke-width="3.5"/>',
 snooze:'<path fill="#efb346" d="M15 4A13 13 0 1 0 29 21Q12 24 15 4Z"/><path d="M21 5h7l-7 9h7"/>',
 close:'<path d="m9 9 15 15M9 24 24 9" stroke-width="3.6"/>'
}
const svg=k=>`<svg width="100%" height="100%" viewBox="0 0 33 33" fill="none" stroke="#613d2d" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${art[k]}</svg>`
const img=k=>`<i>${art[k]?svg(k):icon(k)}</i>`
const coin=n=>`<span class="price">${img('coin')}${n}</span>`
const btn=(action,t,cl='',disable=false)=>`<button class="chip ${cl}" data-a="${action}" ${disable?'disabled':''}>${t}</button>`
const key=k=>`<kbd>${k}</kbd>`
const titles={bag:'我的背包',seed:'选择种子',build:'建造手册',menu:'一亩星光',shop:'松果杂货铺',map:'星球地图',sleep:'睡个好觉',help:'农场手记',settings:'游戏设置'}
const names={wood:'木头',stone:'石头',shell:'贝壳'}
let menu='',tab=0,flashTimer,tipTimer,bind,previous=''
export function paused(){return menu}
export function flash(t,fail=false){
 if(!t)return
 if(fail)sound('error')
 $('notice').textContent=t
 $('notice').classList.add('visible')
 clearTimeout(flashTimer);flashTimer=setTimeout(()=>$('notice').classList.remove('visible'),2200)
}
export function hideTip(){
 clearTimeout(tipTimer);$('tip').classList.remove('visible')
}
function tutorial(){
 if(!S.intro)return
 if(matchMedia('(pointer: coarse)').matches)$('tip').innerHTML='<span>左下摇杆移动 · 点地块劳作</span>'
 else $('tip').innerHTML=`<span>${key('WASD')} 移动　${key('E')} 互动</span><span>也可点地块劳作 · Z 睡觉</span>`
 $('tip').classList.add('visible');S.intro=false
 tipTimer=setTimeout(hideTip,22000)
}
function showPanel(id,t=0,quiet=false){
 if(!quiet&&id!==menu)sound('open')
 if(id&&id!==menu)$('notice').classList.remove('visible')
 menu=id;tab=t
 $('shade').hidden=!id
 if(!id){$('panel').innerHTML='';return}
 hideTip()
 bind.stop()
 $('panel').className=id
 $('panel').innerHTML=`<div class="heading"><h2>${titles[id]}</h2><button class="close" data-a="close" aria-label="关闭">${svg('close')}</button></div><div class="inside">${views[id]()}</div>`
}
export {showPanel as show}
const grid=a=>`<div class="grid">${a.join('')}</div>`
const stat=(k,n,count,a,cl='')=>`<button class="item ${cl}" ${a?'data-a="'+a+'"':'disabled'}>${img(k)}<span>${n}</span><b>${count}</b></button>`
function seedGrid(){return grid(crops.map((c,i)=>stat(seedIcon(i),c.name,S.seeds[i],'seed:'+i,i===S.seed?'picked':'')))}
const views={
 bag:()=>`<div class="sub">种子 <small>点击切换</small> ${coin(S.coins)}</div>${seedGrid()}
   <div class="sub">收成 <small>到杂货铺出售</small></div>${grid(crops.map((c,i)=>stat(c.id,c.name,S.goods[i])))}
   <div class="sub">材料</div>${grid(Object.keys(names).map(k=>stat(k,names[k],S[k])))}
   <div class="buttons">${btn('build',img('hammer')+'打开建造手册','green')}${btn('goto:shop',img('bear')+'去找栗栗')}</div>`,
 seed:()=>`${seedGrid()}<p>选好种子后，点击翻好的土地播种。每天浇一次水，长满四个阶段就能收获。</p>${btn('goto:shop',img('bear')+'去买种子')}`,
 menu:()=>`<div class="subtitle">一颗属于你的小行星</div><div class="bigrow">${btn('close',img('sprout')+'继续游戏','green') }${btn('help','农场手记') }${btn('settings','游戏设置') }${btn('sleep',img('snooze')+'睡到明早') }${btn('goto:0',img('cabin')+'返回家园') }${btn('map',img('map')+'星球地图') }</div>
 <p class="fine">${saved?'进度自动保存在当前浏览器':'浏览器阻止了存档，请允许本地存储'} · 游戏已暂停</p>`,
 settings:()=>`<div class="row"><b>一天时长</b>${btn('duration:180','3 分钟',S.duration===180?'green':'') }${btn('duration:120','2 分钟',S.duration===120?'green':'') }</div><div class="row"><b>画面</b>${['auto','high','low'].map((k,j)=>btn('quality:'+k,['自动','精致','流畅'][j],S.quality===k?'green':'')).join('')}</div><p>精致画面启用柔光泛光。自动模式在软件渲染时降低画质。</p><div class="row"><b>环境声与音效</b>${btn('mute',S.muted?'已静音':'已开启')}</div><div class="buttons">${btn('menu','返回')}</div>`,
 sleep:()=>`<div class="nap">${img('moon')}</div><p>睡到第 ${S.day+1} 天 07:30，力气回满。浇过水的作物会长大一个阶段，干地上的作物会等你。</p><div class="buttons">${btn('close','再逛逛') }${btn('rest','睡到明早　↵','green')}</div>`,
 help:()=>`<article><h3>第一颗胡萝卜</h3><p>靠近地块按 E，或直接点击地块，依次锄地、播种、浇水。按 B 换种子。第一块田在家门口，按 M 还能找到另外三块。每天 06:00 结算，只有浇过水的作物才会长一阶段。浇三次水，过三个清晨就能收获。按 Z 睡觉可跳到明早并恢复力气。</p>
 <p>同一块田的九格都种同一种作物，全部成熟时有 30% 概率长成巨型作物，一次收获 12 份。</p>
 <h3>认识栗栗</h3><p>每天 07:00 – 19:00，找摊位前的小熊买种子、卖收成。打烊后它会回蓝顶小屋。每天可送一份作物或贝壳，好感达到 3 级就能买星星果种子。</p>
 <h3>装扮小星球</h3><p>点击树、岩石或贝壳采集，按 7 打开建造手册，用 R 旋转，再按 E 确认。手册里可回收最近的自建物。资源两天后再生。</p>
 <h3>随处走走</h3><p>WASD 或方向键行走，按住 Shift 跑步。拖动画面环绕，滚轮缩放，空格跳跃。M 打开地图，H 回家，V 静音，Esc 暂停或返回。手机可拖动左下角摇杆。</p></article>${btn('menu','返回菜单')}`,
 map:()=>`<p>点选目的地，乘星风立即抵达。</p><div class="bigrow">${places.map(([name,k],j)=>btn('goto:'+j,img(k)+name)).join('') }${btn('goto:shop',img('bear')+'找栗栗','green')}</div>`,
 build:()=>`<div class="row"><b>可用材料</b>${img('wood')}${S.wood}${img('stone')}${S.stone}</div>
 ${Object.entries(recipes).map(([k,[n,w,s]])=>`<div class="row">${img(k)}<b>${n}</b><small>${[w?'木头 × '+w:'',s?'石头 × '+s:''].filter(Boolean).join('　')}</small>${btn('plan:'+k,'预览',S.wood>=w&&S.stone>=s?'green':'')}</div>`).join('')}
 <p>在空地上放置，按 R 旋转。预览为红色时请换个位置。</p>${btn('remove','回收身边的自建物','',!S.built.length)}`,
 shop:()=>{
   const can=openShop(),lv=level()
   const words=!can?'打烊啦，我回家休息了。明早七点再来吧！':lv===3?'你来啦！我特意给你留了星星果种子，结出的果实像夜空一样闪亮。':lv===2?'谢谢你的礼物！等咱们再熟一点，我就告诉你星星果的秘密。':'你好呀，我叫栗栗！要买点种子，还是把收成卖给我？'
   return `<div class="chat">${img('bear')}<div><strong>栗栗　${img('heart')} 好感 ${lv} 级</strong><p>${words}</p></div></div>
    <div class="row tabs">${['买种子','卖收成','送礼物'].map((name,i)=>btn('tab:'+i,name,i===tab?'green':'',i<2&&!can)).join('') }${coin(S.coins)}</div>
    ${tab===2?`<p>${S.giftDay===S.day?'今天已经送过礼物啦。':'每天可以赠送一份收成或贝壳。'}</p>`:''}
    ${[...crops,...(tab===2?[{id:'shell',name:'贝壳'}]:[])].map((c,i)=>{
      const count=i===5?S.shell:tab?S.goods[i]:S.seeds[i],locked=!tab&&i===4&&lv<3
      return `<div class="row trade">${img(tab?c.id:seedIcon(i))}<b>${c.name}${!tab?'种子':''}<small> × ${count}</small></b>${tab!==2&&!locked?coin(tab?c.sell:c.buy):''}
       ${btn(['buy','sell','gift'][tab]+':'+i,locked?'好感 3 级':['购买','售出','送给它'][tab],'',locked||(tab===2&&S.giftDay===S.day)||(tab?!count:S.coins<c.buy))}</div>`
    }).join('')}
    ${tab===1?btn('sellall','卖掉全部收成','green',!S.goods.some(Boolean)):''}`
 }
}
function trade(a,i){
 const c=crops[i]
 if(a!=='gift'&&!openShop())return
 let msg=''
 if(a==='buy'&&c&&S.coins>=c.buy&&(i<4||level()>=3)){
   S.coins-=c.buy;S.seeds[i]++;msg=c.name+'种子 +1'
 }else if(a==='sell'&&S.goods[i]>0){
   S.goods[i]--;S.coins+=c.sell;msg='金币 +'+c.sell
 }else if(a==='sellall'){
   const total=S.goods.reduce((n,num,k)=>n+num*crops[k].sell,0)
   if(!total)return
   S.coins+=total;S.goods.fill(0);msg='金币 +'+total
 }else if(a==='gift'&&S.giftDay!==S.day&&(i===5?S.shell:S.goods[i])>0){
   if(i===5)S.shell--;else S.goods[i]--
   S.gifts++;S.giftDay=S.day
   msg=S.gifts===2?'已解锁星星果种子！':'栗栗很喜欢你的礼物'
 }else return
 flash(msg);sound(a==='gift'?'harvest':a==='buy'?'buy':'sell')
 save();showPanel('shop',tab,true)
}
export function mute(){
 S.muted=!S.muted;setMuted(S.muted)
 $('audio').innerHTML=svg(S.muted?'muted':'audio')
 save();if(!S.muted)sound('choose')
}
function click(action){
 let [a,k]=action.split(':'),i=Number(k)
 if(k===undefined&&views[a])return showPanel(a)
 if(a==='close'){showPanel('',0,true);return}
 if(a==='tab'){showPanel('shop',i);return}
 if(['buy','sell','sellall','gift'].includes(a)){trade(a,i);return}
 if(a==='quality'||a==='duration'||a==='mute'){
   if(a==='quality'){S.quality=k;bind.resize()}
   if(a==='duration')S.duration=i
   if(a==='mute')mute()
   save();showPanel('settings');return
 }
 if(a==='goto')bind.go(k)
 if(a==='rest')bind.rest()
 if(a==='seed'){S.seed=i;bind.choose(1,true)}
 if(a==='plan')bind.plan(k)
 if(a==='remove')bind.remove()
 showPanel('',0,true)
}
export function setup(api){
 bind=api;document.body.appendChild($('notice'))
 $('panel').onclick=e=>{
   const b=e.target.closest('[data-a]')
   if(b&&!b.disabled)click(b.dataset.a)
 }
 $('shade').onclick=e=>{if(e.target===$('shade'))click('close')}
 for(const id of ['audio','map','menu','snooze']){
   $(id).innerHTML=svg(id==='audio'&&S.muted?'muted':id)
   $(id).onclick=()=>id==='audio'?mute():showPanel(id==='snooze'?'sleep':id)
 }
 if(S.muted)setMuted(true)
 $('audio').ariaLabel='切换声音'
 $('bolt').innerHTML=icon('bolt')
 $('bag').innerHTML=img('bag')+key('B')
 $('bag').onclick=()=>showPanel('bag')
 $('tools').onclick=e=>{
   const b=e.target.closest('button')
   if(b)bind.choose(+b.value)
 }
 $('action').onclick=bind.act;$('cancel').onclick=bind.cancel;$('rotate').onclick=bind.rotate
 tutorial()
 update()
}
let lastWeather,lastSlots
export function update(){
 const now=S.hour%24,weather=now>=6&&now<18?'sun':'moon'
 if(lastWeather!==weather){$('weather').innerHTML=icon(weather);lastWeather=weather}
 const txt=String(Math.floor(now)).padStart(2,'0')+':'+String(Math.floor(now*6)%6)+'0'
 if($('hours').textContent!==txt)$('hours').textContent=txt
 if($('day').textContent!=='第 '+S.day+' 天')$('day').textContent='第 '+S.day+' 天'
 if($('energy').textContent!==S.energy+' / 100'){
   $('energy').textContent=S.energy+' / 100'
   $('bar').firstChild.style.width=S.energy+'%'
   $('bar').classList.toggle('low',S.energy<24)
 }
 if($('wallet').textContent!==String(S.coins))$('wallet').innerHTML=coin(S.coins)
 const hash=[S.seed,S.seeds[S.seed],S.tool].join('-')
 if(lastSlots!==hash){
   lastSlots=hash
   $('tools').innerHTML=tools.map((k,i)=>`<button title="${i===1?crops[S.seed].name+'种子 · 再点切换':toolNames[i]} (${i+1})" value="${i}" class="slot ${i===S.tool?'active':''}">${key(i+1)}${img(i===1?seedIcon(S.seed):k)}${i===1?'<b>'+S.seeds[S.seed]+'</b>':''}</button>`).join('')
 }
}
export function prompt(label,building=false,passive=false){
 const keyString=label+'|'+building+'|'+passive
 if(keyString===previous)return
 previous=keyString
 $('context').hidden=!label
 $('rotate').hidden=$('cancel').hidden=!building
 $('action').innerHTML=(passive?'':key('E'))+'<span>'+label+'</span>'
 $('action').classList.toggle('passive',passive)
}




