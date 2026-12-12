import {crops} from './garden'
export const key='starIsle.farm.v1'
export const recipes={
 fence:['木篱笆',2,0,.765],road:['石板路',0,1,.84],bench:['长椅',4,1,.88],
 lamp:['路灯',2,3,.34],cabin:['小木屋',12,8,2.31]
}
export const blank=()=>({soil:0,crop:-1,stage:0,wet:false})
function initial(){
 const fields=Array.from({length:4},()=>({plots:Array.from({length:9},blank),rolled:false,giant:false}))
 ;[[2,3],[0,2],[1,3],[0,3],[3,1],[0,2],[-1,0],[-1,0],[-1,0]].forEach(([crop,stage],i)=>{
   fields[0].plots[i]={soil:i===8?0:1,crop,stage,wet:stage===3||i===4}
 })
 return {version:1,day:1,hour:8,duration:180,coins:80,energy:100,fields,
   seed:0,seeds:[15,4,3,2,0],goods:[0,0,0,0,0],wood:0,stone:0,shell:0,
   gifts:0,giftDay:0,built:[],used:{},muted:false,
   pose:[0,0,0,1],yaw:0,tilt:50,zoom:1.15,facing:-.34,tool:0,intro:true,quality:'auto'}
}
export let saved=true,restored=false
function load(){
 try{
   const d=JSON.parse(localStorage.getItem(key))
   if(d?.version===1&&d.fields?.length===4&&d.fields.every(a=>a.plots.length===9)&&d.pose?.length===4&&d.goods?.length===5){
     restored=true;return {...initial(),...d}
   }
 }catch{}
 return initial()
}
export const S=load()
export function save(){
 try{localStorage.setItem(key,JSON.stringify(S));saved=true}catch{saved=false}
}
export const openShop=()=>S.hour>=7&&S.hour<19
export const level=()=>Math.min(3,S.gifts+1)
export const seedIcon=k=>k===0?'seed':'seed-'+crops[k].id
export function newDay(){
 S.day++
 let giants=0,grown=0
 for(const field of S.fields){
   for(const p of field.plots)if(p.crop>=0&&p.stage<3&&p.wet){
     p.stage++;p.wet=p.stage===3;grown++
   }
   if(!field.rolled&&field.plots.every(p=>p.crop>=0&&p.crop===field.plots[0].crop&&p.stage===3&&p.wet)){
     field.rolled=true
     if(Math.random()<.3){field.giant=true;giants++}
   }
 }
 return {giants,grown}
}
export function plotAction(field,p){
 if(field.giant)return 'giant'
 return !p.soil?'hoe':p.crop<0?'seed':p.stage===3?'harvest':p.wet?'growing':'water'
}
export const price={hoe:3,seed:1,water:2,harvest:1,giant:2,axe:6,pick:6,shell:0,build:3}
export function farm(f,i){
 const p=f.plots[i],a=plotAction(f,p)
 if(a==='growing')return '已经浇过水了，明早再来看它吧'
 if(a==='seed'&&!S.seeds[S.seed])return '种子用完啦，按 B 换一种或去商店购买'
 let line=''
 if(a==='hoe')p.soil=1
 if(a==='seed')p.crop=S.seed
 if(a==='water')p.wet=true
 if(a==='giant'||a==='harvest'){
   const count=a==='giant'?12:1
   S.goods[p.crop]+=count
   line=(count===12?'巨型':'')+crops[p.crop].name+'  +'+count
   if(f.giant)f.plots=f.plots.map(blank)
   else f.plots[i]=blank()
   f.giant=false;f.rolled=false
 }
 if(a==='seed')S.seeds[S.seed]--
 S.energy-=price[a]
 return line
}

