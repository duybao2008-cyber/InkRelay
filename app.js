const $=id=>document.getElementById(id), board=$('board'), result=$('result')
let bank=Ink.seed(), training=null, pointer=null, path=[], demo=false
try{bank=JSON.parse(localStorage.getItem('inkrelay-v1'))||bank}catch{$('storage').textContent='Session only'}
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function lines(p,color,width){
 return '<polyline fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round" points="'+p.join(' ')+'"/><circle cx="'+p[0][0]+'" cy="'+p[0][1]+'" r="'+(width*.88)+'" fill="'+color+'"/>'
}
function icon(p){
 const q=Ink.feature(p),center=[0,1].map(i=>(Math.min(...q.map(v=>v[i]))+Math.max(...q.map(v=>v[i])))/2)
 return '<svg class="icon" viewBox="0 0 80 80">'+lines(q.map(v=>v.map((x,i)=>40+48*(x-center[i]))),'#143d39',5)+'</svg>'
}
function action(label,fn,cls=''){
 const b=document.createElement('button');b.textContent=label;b.className=cls;b.onclick=fn;result.append(b)
}
function cards(){
 $('cards').innerHTML=''
 bank.forEach(({name,samples},i)=>{
  const b=document.createElement('button');b.className='card'
  b.innerHTML=icon(samples[0])+'<span>'+safe(name)+'<small>'+samples.length+' examples · Preview</small></span>↗'
  b.onclick=()=>{if(!testMode())reset();preview(name);result.querySelector('button')?.focus()}
  $('cards').append(b)
 })
}
function reset(){
 training=null;demo=false;pointer=null;board.innerHTML=''
 $('title').textContent='One stroke, a whole sentence.'
 $('help').textContent='Draw a shape from its dot, then lift. You decide when to show the words.'
 $('stage').textContent='01  /  Draw here';$('clear').textContent='Clear'
 result.innerHTML='<h2>Try a V for “Please slow down.”</h2><p>Start at the top left. Or try a sample stroke.</p>'
 action('Draw a sample',()=>sample(Ink.shapes.Dip))
}
function preview(name,detail='Chosen by you'){
 const task=testMode()
 if(task){
  if(name!==task.name)return retry('Different phrase. Check the target.')
  result.innerHTML='<h2>'+safe(name)+'</h2>'
  action('Confirm',()=>finishTrial(false),'dark')
  return
 }
 result.innerHTML='<small style="color:#416453">'+detail+'</small><h2>'+safe(name)+'</h2>'
 action('Show message',()=>{
  $('message').textContent=name;$('speech').textContent='';$('show').showModal()
 },'dark')
 action('Go back',reset)
}
function classify(p,items=bank){
 const {state,list}=Ink.predict(p,items),[a,b]=list
 if(testMode() && state!=='match')return retry(state==='close'?'Two possible phrases.':'No close match.')
 if(state==='match') return preview(a.name,'Closest shape · distance '+a.cost.toFixed(3))
 if(state==='unknown'){
  result.innerHTML='<h2>No close match.</h2><p>Try another stroke or choose a phrase.</p>'
  action('Try again',reset);return
 }
 result.innerHTML='<h2>Too close to call.</h2><p>'+ (demo?'Practice board · ':'')+'Distances '+a.cost.toFixed(3)+' and '+b.cost.toFixed(3)+'. Choose your words.</p>'
 for(const x of [a,b]) action(x.name,()=>preview(x.name))
 action('Neither',reset)
}
function sample(p,items=bank){
 reset();demo=items!==bank
 const w=board.clientWidth,h=board.clientHeight,s=Math.min(w,h)*.72
 const q=p.map(([x,y])=>[w/2+(x-.5)*s,h/2+(y-.4)*s])
 board.innerHTML=lines(q,'#cdf482',9);classify(q,items)
}
$('trial').onclick=()=>{
 sample([[0,0],[.275,.8],[1,.36]])
 $('stage').textContent='Live board · between a V and an L'
 result.scrollIntoView({block:'nearest'})
}
$('fixture').onclick=()=>{
 $('info').close()
 const temp=Ink.seed()
 temp.push({name:'Please repeat that.',samples:[.31,.32,.33].map(x=>[[0,0],[x,.8],[1,0]])})
 sample([[0,0],[.4,.8],[1,0]],temp)
 $('stage').textContent='Practice only · two similar V shapes'
}
function hint(){
 const s=Ink.suggest(bank);if(s.gap<.16)return '<p>Try a different shape. All nine suggestions overlap your board.</p>'
 return '<div class="row" style="margin:12px 0">'+icon(s.p)+'<span>Try <b>'+s.name+'</b> or invent your own stroke.</span></div>'
}
$('teach').onclick=()=>{reset();$('words').setCustomValidity('');$('words').value='';$('suggest').innerHTML=hint();$('form').showModal()}
$('words').oninput=e=>e.target.setCustomValidity('')
document.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 const name=$('words').value.trim()
 if(!name||bank.some(x=>x.name.toLowerCase()===name.toLowerCase())){
  $('words').setCustomValidity('Choose a new, non-empty phrase.');$('words').reportValidity();return
 }
 $('form').close();training={name,samples:[]}
 $('title').textContent='Teach your stroke';$('help').textContent=name
 $('clear').textContent='Cancel';promptStroke()
}
function promptStroke(){
 $('stage').textContent='Example '+(training.samples.length+1)+' of 3'
 result.innerHTML='<h2>Draw the same movement three times.</h2>'+hint()
}
function learn(p){
 if(Ink.rank(p,bank)[0].cost<.16){
  result.innerHTML='<h2>That overlaps another phrase.</h2><p>Choose a different movement. This sample was skipped.</p>'+hint();return
 }
 if(training.samples.some(x=>Ink.d(Ink.feature(x),Ink.feature(p))>.13)){
  result.innerHTML='<h2>Try matching your first example.</h2>'+icon(training.samples[0]);return
 }
 training.samples.push(p)
 if(training.samples.length<3)return promptStroke()
 const updated=[...bank,training]
 if(updated.some(x=>x.samples.some(q=>{const r=Ink.predict(q,updated);return r.state!=='match'||r.list[0].name!==x.name}))){
  training.samples=[];promptStroke();result.insertAdjacentHTML('afterbegin','<b>Too close to another phrase. Start over.</b>');return
 }
 bank=updated
 try{localStorage.setItem('inkrelay-v1',JSON.stringify(bank))}catch{$('storage').textContent='Session only'}
 cards();reset();result.innerHTML='<h2>Learned. Try your new stroke.</h2><p>Draw again to recognize it.</p>'
}
const point=e=>{const r=board.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
board.onpointerdown=e=>{
 if(pointer!==null||e.button!==0||testMode()?.mode==='Tap')return
 if(!training&&!testMode())reset()
 if(testMode())result.innerHTML='<h2>Drawing…</h2>'
 pointer=e.pointerId;board.setPointerCapture(pointer);path=[point(e)]
}
board.onpointermove=e=>{
 if(pointer!==e.pointerId)return
 path.push(point(e));board.innerHTML=lines(path,'#cdf482',9)
}
board.onpointercancel=e=>{if(pointer===e.pointerId){pointer=null;board.innerHTML='';if(testMode())retry('Drawing interrupted.')}}
board.onpointerup=e=>{
 if(pointer!==e.pointerId)return
 pointer=null;path.push(point(e))
 if(Math.max(...[0,1].map(i=>Math.max(...path.map(v=>v[i]))-Math.min(...path.map(v=>v[i]))))<14){
  if(testMode())return retry('Stroke too short.')
  result.innerHTML='<h2>Draw a longer stroke.</h2>';return
 }
 board.innerHTML=lines(path,'#cdf482',9)
 if(training)learn(path);else classify(path)
}
$('guide').onclick=()=>{
 const panel=$('manage');panel.innerHTML=''
 bank.slice(3).forEach((x,i)=>{
  const btn=document.createElement('button');btn.textContent='Forget “'+x.name+'”'
  btn.onclick=()=>{
   if(!confirm('Forget this phrase and its three strokes?'))return
   bank.splice(i+3,1)
   try{localStorage.setItem('inkrelay-v1',JSON.stringify(bank))}catch{alert('Storage unavailable. Clear browser data to erase saved copies.')}
   reset();cards();$('info').close()
  };panel.append(btn)
 })
 $('info').showModal()
}
$('clear').onclick=reset
$('back').onclick=()=>$('show').close()
$('show').onclose=()=>{window.speechSynthesis?.cancel();reset()}
$('speak').onclick=()=>{
 const lang=/[ăâêôơưđ\u1ea0-\u1ef9]/i.test($('message').textContent)?'vi':'en'
 const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.startsWith(lang))
 if(!voice){$('speech').textContent='No matching local voice available. Use the visual card.';return}
 const u=new SpeechSynthesisUtterance($('message').textContent);u.voice=voice;u.lang=voice.lang
 u.onerror=()=>{$('speech').textContent='Voice unavailable. Use the visual card.'}
 speechSynthesis.cancel();speechSynthesis.speak(u)
}
cards();reset()
