'use strict'
const $=q=>document.querySelector(q)
const all=q=>[...document.querySelectorAll(q)]
const home=$('#home'),win=$('#window'),fab=$('.fab'),dialog=$('dialog')
const poses=[['wave','손 흔들기'],['yawn','하품'],['scratch','귀 긁기'],['laugh','웃기'],['lick','앞발 핥기'],['wink','윙크'],['nap','졸기']]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let timer,serial=0,nextPose=0,frame,deadline
function rest(){
 clearTimeout(timer)
 serial++
 for(const el of all('.kit'))el.removeAttribute('style')
}
function current(i){
 for(const button of all('.choices button'))button.setAttribute('aria-pressed',String(+button.value===i))
}
function startAuto(ms=550){
 if(!reduced.matches&&!document.hidden&&win.hidden)timer=setTimeout(()=>play(nextPose),ms)
}
function play(i){
 rest()
 nextPose=(i+1)%poses.length
 current(i)
 const token=serial
 const image=new Image()
 image.onload=()=>{
  if(token!==serial)return
  const targets=all('.stage .kit,.fab .kit')
  for(const el of targets){
   el.style.backgroundImage='url("'+image.src+'")'
   el.style.backgroundSize='600% 500%'
  }
  const start=performance.now()
  function advance(){
   if(token!==serial)return
   const delta=performance.now()-start,f=Math.floor(delta/60)
   if(f>=30){rest();startAuto(5200);return}
   for(const el of targets)el.style.backgroundPosition=(f%6*20)+'% '+(Math.floor(f/6)*25)+'%'
   timer=setTimeout(advance,Math.max(1,(f+1)*60-delta))
  }
  advance()
 }
 image.onerror=()=>{if(token===serial){rest();startAuto(5200)}}
 image.src='pet/nabi_'+poses[i][0]+'.webp'
}
for(const row of all('.choices')){
 poses.forEach(([,label],i)=>{
  const button=document.createElement('button')
  button.textContent=label
  button.value=i
  button.addEventListener('click',()=>play(i))
  row.append(button)
 })
}
function unload(){
 clearTimeout(deadline)
 frame?.remove()
 frame=null
}
function failed(){
 unload()
 $('.loading').hidden=false
 $('.loading p').textContent='혜택을 불러오지 못했어요'
 $('#retry').hidden=false
}
function load(){
 unload()
 $('.loading').hidden=false
 $('.loading p').textContent='혜택을 불러오고 있어요'
 $('#retry').hidden=true
 const web=document.createElement('iframe')
 frame=web
 web.title='휘슬 나비 혜택'
 web.hidden=true
 web.addEventListener('load',()=>{
  if(web!==frame)return
  try{
   if(!web.contentDocument?.querySelector('#main > *')){failed();return}
  }catch{failed();return}
  clearTimeout(deadline)
  $('.loading').hidden=true
  web.hidden=false
 })
 web.src='./?embed=demo'
 deadline=setTimeout(failed,25000)
 $('.web').append(web)
}
function openNabi(push=true){
 if(!win.hidden)return
 rest()
 current(-1)
 home.hidden=true
 win.hidden=false
 if(push)history.pushState({nabi:true},'','#nabi')
 $('#close').focus({preventScroll:true})
 load()
}
function closeNabi(replace=true){
 if(win.hidden)return
 unload()
 win.hidden=true
 home.hidden=false
 if(replace)history.replaceState(null,'',location.pathname+location.search)
 fab.focus({preventScroll:true})
 rest()
 startAuto()
}
function back(){
 const h=frame?.contentWindow?.history
 const state=h?.state?.page
 if(state&&(state.dialog||state.tab!=='home')){h.back();return}
 closeNabi()
}
$('#motionOpen').onclick=()=>dialog.showModal()
$('#finish').onclick=()=>dialog.close()
fab.onclick=()=>openNabi()
$('#prev').onclick=back
$('#close').onclick=()=>closeNabi()
$('#retry').onclick=load
addEventListener('keydown',e=>{if(e.key==='Escape'&&!win.hidden)back()})
addEventListener('popstate',e=>{
 if(e.state?.nabi)openNabi(false)
 else closeNabi(false)
})
document.addEventListener('visibilitychange',()=>{rest();startAuto()})
reduced.addEventListener?.('change',()=>{rest();startAuto()})
current(-1)
if(location.hash==='#nabi')openNabi(false)
else startAuto()
const feed=$('.dashboard')
function placeButton(){
 fab.hidden=feed.scrollTop>0&&feed.scrollTop+feed.clientHeight>=feed.scrollHeight-1
}
feed.addEventListener('scroll',placeButton,{passive:true})
addEventListener('resize',placeButton)
