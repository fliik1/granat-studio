const $=s=>document.querySelector(s)
const nav=$('nav'),menu=$('#menu'),book=$('dialog'),hero=$('.hero'),portrait=$('.portrait')
const reduced=matchMedia(previewMotion?'not all':'(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:600px)')
function introStart(){
 if(document.hidden)return
 if(reduced.matches){
  if(mode!=='off'&&!hero.dataset.revealed){
   hero.dataset.revealed='yes'
   hero.querySelectorAll('h1 span').forEach((letter,i)=>letter.animate([{opacity:.12},{opacity:1}],{duration:620,delay:100+i*100,fill:'backwards',easing:'ease-out'}))
   hero.querySelector('.intro p').animate([{opacity:.35},{opacity:1}],{duration:640,delay:380,fill:'backwards'})
  }
  return
 }
 hero.classList.add('play','waiting')
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(!document.hidden)hero.classList.remove('waiting')
 }))
}
if(!reduced.matches)hero.classList.add('play','waiting')
Promise.race([Promise.allSettled([document.fonts.ready,portrait.decode()]),new Promise(resolve=>setTimeout(resolve,180))]).then(introStart)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&hero.classList.contains('play')&&performance.now()<3500)hero.classList.remove('play')
 else if(!document.hidden&&(!hero.classList.contains('play')||hero.classList.contains('waiting')))introStart()
})
const ease='cubic-bezier(.16,1,.3,1)'
function toggle(open){
 nav.classList.toggle('shown',open)
 menu.setAttribute('aria-expanded',open)
 menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню')
}
menu.onclick=()=>{const open=!nav.classList.contains('shown');toggle(open);if(open)nav.querySelector('a').focus({preventScroll:true})}
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('shown')){toggle(false);menu.focus()}})
const pill=nav.querySelector('i')
function track(e){
 if(e.target.tagName!=='A'||menu.offsetWidth)return
 const x=e.target.offsetLeft-16,w=e.target.offsetWidth+32
 if(!nav.classList.contains('tracking'))pill.style.transition='opacity .18s'
 pill.style.width=w+'px'
 pill.style.transform='translateX('+x+'px)'
 nav.classList.add('tracking')
 requestAnimationFrame(()=>pill.style.transition='')
}
nav.onpointerover=track
nav.onfocusin=track
nav.onpointerleave=nav.onfocusout=()=>nav.classList.remove('tracking')

// Scroll follows native scrolling. Cache geometry outside animation frames.
const photo=$('.frame'),spa=photo.querySelector('img'),statement=$('#studio h2')
const words=statement.textContent.split(' ').map(word=>{
 const span=document.createElement('span');span.textContent=word;return span
})
statement.replaceChildren(...words.flatMap((w,i)=>i?[' ',w]:[w]))
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>x*x*(3-2*x)
let H,V,F,T,fh,scheduled=false,prevY=-1
function measure(){
 V=innerHeight;H=hero.offsetHeight
 F=photo.getBoundingClientRect().top+scrollY
 fh=photo.offsetHeight;T=statement.getBoundingClientRect().top+scrollY
 prevY=-1;queue()
}
function draw(){
 scheduled=false
 let y=Math.max(0,scrollY)
 if(prevY===y)return
 const old=prevY;prevY=y
 if(reduced.matches){
  for(const node of [hero,portrait,photo,spa,...words])node.removeAttribute('style')
  return
 }
 if(y<=H||old<=H){
  const progress=clamp(y/H),p=smooth(clamp(progress*1.65))
  hero.style.clipPath=p?'inset(0 '+(p*3.1)+'% 0 round '+(p*42)+'px)':''
  portrait.style.translate=progress?'0 '+(progress*H*.16)+'px':''
  portrait.style.scale=progress?1+progress*.088:''
 }
 if(y<F+fh||old<F+fh){
  const p=smooth(clamp((y+V-F)/Math.min(V*.83,fh*1.15)))
  photo.style.clipPath=p<1?'inset('+((1-p)*6)+'% '+((1-p)*9)+'% 0 round '+((1-p)*36)+'px)':''
  spa.style.transform=p<1?'scale('+(1+(1-p)*.14)+')':''
 }
 const time=(y+V*.92-T)/(V*.48)
 for(let i=0;i<words.length;i++){
  const p=smooth(clamp(time*1.8-i*.4))
  words[i].style.opacity=.48+.52*p
  words[i].style.transform=p<1?'translateY('+((1-p)*.18)+'em)':''
 }
}
function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(draw)}}
addEventListener('scroll',queue,{passive:true})
addEventListener('resize',measure)
const resize=new ResizeObserver(measure)
for(const el of [hero,$('#services'),$('#studio')])resize.observe(el)
document.fonts.ready.then(measure)
measure()

// Interruption-safe native disclosures. The summary remains usable while moving.
for(const section of document.querySelectorAll('details')){
 const text=section.querySelector('.answer')
 let animation=null,wanted=section.open
 const finish=()=>{
  if(animation)animation.cancel()
  animation=null;section.open=wanted
  section.classList.remove('folding','running')
 }
 section.querySelector('summary').onclick=e=>{
  e.preventDefault()
  const height=text.getBoundingClientRect().height,alpha=section.open?getComputedStyle(text).opacity:0
  wanted=!wanted
  if(reduced.matches){finish();return}
  if(animation)animation.cancel()
  section.open=true
  section.classList.toggle('folding',!wanted)
  section.classList.add('running')
  const h=text.offsetHeight
  animation=text.animate([
   {height:height+'px',opacity:alpha,transform:'translateY('+(-6*(1-height/h))+'px)'},
   {height:(wanted?h:0)+'px',opacity:wanted?1:0,transform:wanted?'none':'translateY(-6px)'}
  ],{duration:wanted?390:265,easing:'cubic-bezier(.25,.78,.22,1)',fill:'both'})
  animation.onfinish=finish
 }
 reduced.addEventListener('change',finish)
}

// A bottom sheet on phones, an anchored panel on larger screens.
let trigger,closing=false,flight
function openBook(e){
 if(book.open)return
 trigger=e.currentTarget
 const from=trigger.getBoundingClientRect()
 book.showModal()
 if(reduced.matches)return
 const to=book.getBoundingClientRect()
 const x=(from.left+from.width/2-to.left-to.width/2)*.24
 const y=(from.top+from.height/2-to.top-to.height/2)*.24
 flight=book.animate(mobile.matches?[
  {transform:'translateY(103%)'},{transform:'translateY(0)'}
 ]:[
  {transform:'translate('+x+'px,'+y+'px) scale(.8)',opacity:0},
  {opacity:1,offset:.36},{transform:'none',opacity:1}
 ],{duration:mobile.matches?490:415,easing:'cubic-bezier(.2,.87,.23,1.035)'})
 book.querySelector('.sheet').animate([{opacity:.38,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:340,delay:15,fill:'backwards',easing:ease})
}
function finishClose(){
 if(!book.open)return
 book.close()
 book.classList.remove('leaving')
 book.getAnimations({subtree:true}).forEach(a=>a.cancel())
 closing=false
}
function closeBook(){
 if(!book.open||closing)return
 if(reduced.matches)return finishClose()
 closing=true
 const style=getComputedStyle(book)
 const start={opacity:style.opacity,transform:style.transform}
 if(flight)flight.cancel()
 book.classList.add('leaving')
 flight=book.animate([start,mobile.matches?{transform:'translateY(103%)'}:{transform:'scale(.93) translateY(14px)',opacity:0}],{duration:mobile.matches?255:207,easing:'cubic-bezier(.4,0,.7,.25)',fill:'forwards'})
 flight.onfinish=finishClose
}
document.querySelectorAll('[data-book]').forEach(b=>b.onclick=openBook)
book.querySelector('button').onclick=closeBook
book.oncancel=e=>{e.preventDefault();closeBook()}
book.onclick=e=>{const r=book.getBoundingClientRect();if(e.target===book&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closeBook()}
reduced.addEventListener('change',()=>{if(closing)finishClose();else if(book.open)book.getAnimations({subtree:true}).forEach(a=>a.cancel());measure()})

const grip=document.createElement('div')
grip.className='grip'
grip.setAttribute('aria-hidden','true')
book.append(grip)
let drag=null
grip.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||closing||!mobile.matches)return
 if(flight?.playState==='running')flight.finish()
 grip.setPointerCapture(e.pointerId)
 drag={y:e.clientY,start:e.timeStamp}
}
grip.onpointermove=e=>{
 if(!drag||!grip.hasPointerCapture(e.pointerId))return
 const dy=Math.max(0,e.clientY-drag.y)
 if(!reduced.matches)book.style.transform='translateY('+dy+'px)'
}
grip.onpointerup=grip.onpointercancel=e=>{
 if(!drag||!grip.hasPointerCapture(e.pointerId))return
 const dy=e.clientY-drag.y
 const dismiss=e.type==='pointerup'&&(dy>book.offsetHeight*.26||(dy>32&&dy/(e.timeStamp-drag.start)>.65))
 drag=null
 if(dismiss)closeBook()
 else if(!reduced.matches&&!closing)flight=book.animate([{transform:getComputedStyle(book).transform},{transform:'none'}],{duration:320,easing:ease})
 book.style.transform=''
}
book.addEventListener('close',()=>{drag=null;book.style.transform=''})
