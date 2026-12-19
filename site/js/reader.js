import {read,save} from './progress.js'
const $=id=>document.getElementById(id)
const state=read(), timeline=$('timeline')
let list,items,current,frame,request=0,preload
const date=id=>new Date(items[id].date+'T12:00:00Z').toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'})
function remember(){
  if(frame && current) {
    state.positions[current]=frame.contentWindow.scrollY
    save(state)
  }
}
function problem(){
  $('message').textContent='This page could not be opened.'
  $('recover').href=state.last && list?.includes(state.last)?'#'+state.last:'index.html'
  $('error').hidden=false
  $('recover').focus()
}
function keys(event){
  if(event.defaultPrevented || event.altKey || event.ctrlKey || event.shiftKey || event.metaKey || timeline.open) return
  if(event.key==='Escape'){ $('menu').focus();return }
  if(event.target.closest?.('input,button,select,textarea,video,audio,[contenteditable],[role=slider]'))return
  if(event.key==='ArrowRight' && !$('next').hidden) $('next').click()
  if(event.key==='ArrowLeft') $('prev').click()
}
function go(id){if(id)location.hash=id}
function openTimeline(){
  $('entries').replaceChildren()
  for(const id of list){
    if(!state.visited.includes(id))continue
    const a=document.createElement('a'),meta=document.createElement('small')
    meta.textContent=date(id)+' / '+items[id].type
    a.append(meta,items[id].title)
    a.href='#'+id
    if(id===current)a.setAttribute('aria-current','page')
    a.onclick=()=>timeline.close()
    $('entries').append(a)
  }
  timeline.showModal()
}
function render(){
  remember()
  if(timeline.open) timeline.close()
  const id=location.hash.slice(1)||list[0],token=++request
  const index=list.indexOf(id),extra=list.find(key=>items[key].related?.includes(id))
  $('error').hidden=true
  if(index<0 && (!extra || !Object.hasOwn(items,id)))return problem()
  if(id===current){frame.focus();return}
  const item=items[id],candidate=document.createElement('iframe')
  candidate.title=item.title
  candidate.style.visibility='hidden'
  candidate.src=item.path
  candidate.onload=()=>{
    if(token!==request){candidate.remove();return}
    const doc=candidate.contentDocument
    if(doc?.body.dataset.id!==id){candidate.remove();problem();return}
    $('stage').querySelectorAll('iframe').forEach(f=>{if(f!==candidate) f.remove()})
    current=id;frame=candidate
    if(index>=0){
      state.last=id
      if(!state.visited.includes(id))state.visited.push(id)
    }
    save(state)
    const win=frame.contentWindow
    win.addEventListener('keydown',keys)
    doc.querySelectorAll('[data-related]').forEach(link=>{
      const target=link.dataset.related
      if(!item.related?.includes(target) || (list.includes(target)&&!state.visited.includes(target))){
        link.hidden=true;return
      }
      link.onclick=e=>{e.preventDefault();go(target)}
    })
    candidate.style.visibility='visible'
    win.scrollTo(0,state.positions[id]||0)
    let timer
    win.onscroll=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(current===id)remember()},120)}
    if(!frame.hasAttribute('aria-label'))frame.setAttribute('aria-label',item.title+' / Speculative fiction')
    document.title=item.title+' | Speculative fiction'
    document.querySelector('time').textContent=date(id)
    $('menu').setAttribute('aria-label','Timeline and options, '+date(id))
    $('prev').textContent=index<0?'Return':'Previous'
    $('prev').disabled=index===0
    $('prev').onclick=()=>go(index<0?extra:list[index-1])
    $('next').hidden=index<0
    $('next').disabled=false
    $('next').textContent=index===list.length-1?'Finish':'Next'
    $('next').onclick=()=>{if(index===list.length-1)location.href='credits.html';else go(list[index+1])}
    preload?.remove()
    if(index>=0 && list[index+1] && !navigator.connection?.saveData){
      preload=document.createElement('link')
      preload.rel='prefetch';preload.href=items[list[index+1]].path
      document.head.append(preload)
    }
    candidate.focus()
  }
  $('stage').append(candidate)
}
$('menu').onclick=openTimeline
$('close').onclick=()=>timeline.close()
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();timeline.close()}
  catch{$('full').textContent='Unavailable'}
}
document.onfullscreenchange=()=>{$('full').textContent=document.fullscreenElement?'Exit fullscreen':'Fullscreen'}
window.addEventListener('pagehide',remember)
document.addEventListener('keydown',keys)
try{
  const response=await fetch('archive.json')
  const data=await response.json()
  list=data.sequence;items=data.artifacts
  if(!list.length)throw Error()
  window.addEventListener('hashchange',render)
  render()
}catch{problem()}
