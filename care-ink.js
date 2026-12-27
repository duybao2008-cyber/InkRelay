// Each language has a session-only model for the bedside board.
// References use card indexes, never guessed translations or persistent phrases.
function careInk(dialog, labels, learned, t, choose){
 const preset=Ink.seed()
 const starters=[{id:3,samples:preset[2].samples},{id:5,samples:preset[1].samples}]
 const classes=()=>[...starters,...learned].map(x=>({...x,name:labels[x.id]}))
 let task=null,active=null,pts=[]
 dialog.innerHTML=`
 <div class="row"><small>InkRelay · ${t('On-device learning','Học trên thiết bị')}</small><button id="ciBack">${t('Back to cards','Về thẻ')}</button></div>
 <h2 id="ciTitle"></h2><p id="ciNote"></p>
 <div id="ciKeys"></div>
 <svg id="ciCanvas" aria-label="${t('Single stroke area','Vùng vẽ một nét')}"></svg>
 <div id="ciStatus" role="status"></div>
 <div id="ciTeach" class="row"><select id="ciLabel" aria-label="${t('Choose a card to teach','Chọn thẻ để dạy')}"></select>
 <button class="dark" id="ciStart">${t('Teach this card','Dạy nét cho thẻ')}</button></div>
 <p class="tiny">${t('These examples last until reload. You can switch to cards or Space at any time.','Các mẫu chỉ giữ tới khi tải lại trang. Có thể quay lại thẻ hoặc phím cách bất cứ lúc nào.')}</p>`
 const canvas=$('ciCanvas'),out=$('ciStatus')
 const status=(str,desc='')=>{out.innerHTML='<b>'+safe(str)+'</b>'+(desc?'<p>'+safe(desc)+'</p>':'')}
 const back=()=>dialog.close()
 $('ciBack').onclick=back
 function finish(name){back();choose(name)}
 function offer(name){
  const b=document.createElement('button')
  b.textContent=name;b.onclick=()=>finish(name);out.append(b)
 }
 function showOptions(){
  const group=classes()
  $('ciTitle').textContent=t('Draw a shortcut','Vẽ một nét')
  $('ciNote').textContent=t('Start at the dot. Lift to see the closest card.','Vẽ từ dấu chấm rồi nhấc tay để xem thẻ gần nhất.')
  $('ciKeys').innerHTML=group.map(x=>'<span>'+icon(x.samples[0])+safe(x.name)+'</span>').join('')
  const list=$('ciLabel');list.innerHTML=''
  for(const i of [2,0,1,4,...labels.slice(6).map((_,j)=>j+6)]){
   if(!group.some(k=>k.id===i))list.add(new Option(labels[i],i))
  }
  $('ciTeach').hidden=!list.length
  status(t('Try an L for “I need a break.”','Vẽ chữ L nếu muốn nghỉ một chút.'))
 }
 $('ciStart').onclick=()=>{
  const id=Number($('ciLabel').value)
  task={id,samples:[]}
  canvas.innerHTML='';$('ciTeach').hidden=true
  $('ciTitle').textContent=labels[id]
  $('ciNote').textContent=t('Repeat one comfortable movement three times.','Lặp lại một nét thuận tay ba lần.')
  const hint=Ink.suggest(classes())
  $('ciKeys').innerHTML=hint.gap>=.16?'<span>'+icon(hint.p)+t('Suggested stroke · or invent your own','Nét gợi ý · hoặc tự chọn nét khác')+'</span>':''
  status(t('Example 1 of 3','Mẫu 1 / 3'))
 }
 function process(p){
  const set=classes()
  if(!task){
   const {state,list}=Ink.predict(p,set)
   if(state==='unknown')return status(t('No close match. Try again or use a card.','Chưa có nét phù hợp. Thử lại hoặc dùng thẻ.'))
   if(state==='close'){
    status(t('Two possible cards. Choose one or redraw.','Hai thẻ gần giống nhau. Chọn một hoặc vẽ lại.'))
    offer(list[0].name);offer(list[1].name);return
   }
   finish(list[0].name);return
  }
  const near=Ink.rank(p,set)[0]
  if(near.cost<.16)return status(t('Already close to “','Quá giống “')+near.name+'”',t('Choose a different stroke. This attempt did not count.','Chọn nét khác. Mẫu này không được tính.'))
  if(task.samples.some(q=>Ink.d(Ink.feature(q),Ink.feature(p))>.13)){
   status(t('Try matching your first example.','Vẽ lại giống nét đầu tiên.'))
   out.insertAdjacentHTML('beforeend',icon(task.samples[0]));return
  }
  task.samples.push(p)
  if(task.samples.length<3)return status(t('Saved examples','Đã ghi nhận')+' · '+task.samples.length+' / 3')
  const updated=[...set,{...task,name:labels[task.id]}]
  if(updated.some((c,i)=>c.samples.some(q=>{const r=Ink.predict(q,updated);return r.state!=='match'||r.list[0].id!==i}))){
   task.samples=[];status(t('Conflict detected. Try three different examples.','Có nét dễ nhầm. Hãy dạy lại với ba mẫu mới.'));return
  }
  const name=labels[task.id]
  learned.push(task);task=null;showOptions()
  status(t('Learned for this visit. Draw again to test.','Đã học cho lần này. Vẽ lại để thử.'),name)
 }
 const point=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 canvas.onpointerdown=e=>{
  if(active!==null||e.button!==0)return
  active=e.pointerId;canvas.setPointerCapture(active)
  pts=[point(e)];canvas.innerHTML=''
 }
 canvas.onpointermove=e=>{
  if(active!==e.pointerId)return
  pts.push(point(e));canvas.innerHTML=lines(pts,'#cdf482',8)
 }
 canvas.onpointercancel=e=>{if(active===e.pointerId){active=null;canvas.innerHTML=''}}
 canvas.onpointerup=e=>{
  if(active!==e.pointerId)return
  active=null;pts.push(point(e))
  canvas.innerHTML=lines(pts,'#cdf482',8)
  if(!pts.some(q=>Math.hypot(q[0]-pts[0][0],q[1]-pts[0][1])>=14))return status(t('Draw a longer stroke.','Vẽ nét dài hơn.'))
  process(pts)
 }
 showOptions();dialog.showModal()
}
