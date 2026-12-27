// Optional communication board. No time-based activation or automatic speech.
;(()=>{
 const root=$('care')
 let vi=false,mode='pick',selected='',idx=0,timer=null,scan=false,period=2500,lastPress=-Infinity
 const extra={en:[],vi:[]},models={en:[],vi:[]}
 const t=(en,vn)=>vi?vn:en
 const defs=[
  ['Yes','Có','#cbf4ac','M9 25l10 10L40 13'],
  ['No','Không','#ffd6c5','M13 13l22 22M35 13L13 35'],
  ['Please wait.','Xin chờ một chút.','#f9e5ab','M8 24a16 16 0 1 1 32 0a16 16 0 1 1-32 0M24 14v11l8 4'],
  ['I need a break.','Tôi muốn nghỉ một chút.','#d7e6fe','M17 12v24M31 12v24'],
  ['Something hurts.','Tôi đang đau.','#ffd9e3','M27 5L10 27h12l-2 16 18-24H25Z'],
  ['I have a question.','Tôi muốn hỏi.','#e4defd','M15 16c1-12 20-12 19 0 0 8-10 7-10 14M24 38v1']
 ]
 const custom=()=>extra[vi?'vi':'en']
 function pause(){
  clearInterval(timer);timer=null
 }
 function highlight(n){
  const opts=[...root.querySelectorAll('[data-pick]')]
  if(!opts.length)return
  idx=(n+opts.length)%opts.length
  opts.forEach((el,i)=>{el.classList.toggle('lit',i===idx);el.setAttribute('aria-current',i===idx?'true':'false')})
  const r=opts[idx].getBoundingClientRect()
  if(r.top<0||r.bottom>innerHeight)opts[idx].scrollIntoView({block:'nearest'})
 }
 function cycle(){
  pause()
  if(scan&&mode!=='show'&&!root.hidden&&!document.hidden){
   highlight(0)
   timer=setInterval(()=>highlight(idx+1),period)
  }
 }
 function home(){
  window.speechSynthesis?.cancel();mode='pick';selected='';render()
 }
 function choose(msg){
  selected=msg;mode='check';render()
 }
 function speak(){
  const v=window.speechSynthesis?.getVoices().find(x=>x.localService&&x.lang.startsWith(vi?'vi':'en'))
  const fail=()=>$('voiceNote').textContent=t('Local voice unavailable. Show the screen instead.','Máy chưa có giọng phù hợp. Hãy đưa màn hình cho người đối diện.')
  if(!v)return fail()
  const u=new SpeechSynthesisUtterance(selected)
  u.lang=v.lang;u.voice=v;u.onerror=()=>{if($('voiceNote'))fail()}
  speechSynthesis.cancel();speechSynthesis.speak(u)
 }
 function render(){
  pause()
  const picking=mode==='pick',checking=mode==='check'
  root.lang=vi?'vi':'en'
  root.innerHTML=`<div class="row topline"><strong>InkRelay <small>DBEX</small></strong><nav><a class="brandlink" href="#draw">${t('Drawing board','Bảng vẽ')}</a><button id="lang">${vi?'English':'Tiếng Việt'}</button></nav></div>
  <div class="row lead"><div><h1>${picking?t('What would you like to say?','Bạn muốn nói gì?'):checking?t('Is this what you mean?','Đúng ý bạn chưa?'):t('My message','Lời nhắn của tôi')}</h1>
  <p>${mode==='show'?t('Show this screen to the person beside you.','Đưa màn hình này cho người bên cạnh.'):scan?t('Press Space to choose the highlighted option.','Nhấn phím cách để chọn ô đang sáng.'):t('Tap a card or press Space to start scanning.','Chạm vào thẻ hoặc nhấn phím cách để bắt đầu quét.')}</p></div>
  ${mode==='show'?'':`<div class="tools"><select id="pace" aria-label="${t('Seconds per option','Số giây mỗi ô')}">${[1500,2500,4000,6000].map(n=>'<option value="'+n+'" '+(n===period?'selected':'')+'>'+n/1000+t(' sec',' giây')+'</option>').join('')}</select>
  <button class="dark" id="scan">${scan?t('Stop scan','Dừng quét'):t('Start scan','Bắt đầu quét')}</button></div>`}</div>
  ${picking?`<div id="careGrid"></div>`:`<div class="sender"><small>${checking?t('Preview only','Xem trước'):t('Confirmed','Đã xác nhận')}</small><h1 id="careText"></h1><div id="answers">
  ${checking?`<button data-pick id="change">${t('Choose again','Chọn lại')}</button><button data-pick id="confirm" class="dark">${t('Show message','Hiện lời nhắn')}</button>`:`<button id="read">${t('Read aloud','Đọc thành tiếng')}</button><button id="done" class="dark">${t('Done','Xong')}</button>`}</div><p id="voiceNote" role="status"></p></div>`}
  ${scan&&mode!=='show'?`<button class="lime" id="selectHere">${t('Choose highlighted option · Space','Chọn ô đang sáng · Phím cách')}</button>`:''}
  <div class="row careFoot"><p>${t('For conversation with someone nearby. This board cannot alert staff.','Để trò chuyện với người bên cạnh. Bảng này không gửi thông báo cho nhân viên y tế.')}</p>
  ${picking&&!scan?'<button id="add">'+t('＋ Add a card','＋ Thêm thẻ')+'</button>':''}</div>`
  if(picking){
   for(const [en,vn,color,d] of [...defs,...custom().map(x=>[x,x,'#d4efe9','M8 9h32v23H23L12 41v-9H8Z'])]){
    const b=document.createElement('button')
    b.className='tile';b.dataset.pick=''
    b.innerHTML='<span class="glyph" style="--tone:'+color+'"><svg aria-hidden="true" viewBox="0 0 48 48"><path d="'+d+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" fill="none"/></svg></span><span>'+safe(t(en,vn))+'</span>'
    b.onclick=()=>choose(t(en,vn));$('careGrid').append(b)
   }
   if(!scan){
    const btn=document.createElement('button')
    btn.id='careDraw';btn.className='lime';btn.textContent=t('Draw or teach','Vẽ hoặc dạy nét')
    btn.onclick=()=>careInk($('ciDialog'),[...defs.map(x=>t(x[0],x[1])),...custom()],models[vi?'vi':'en'],t,choose)
    root.querySelector('.tools').prepend(btn)
   }
   if($('add'))$('add').onclick=()=>{
    const msg=prompt(t('Add your own words for this visit only. Reloading clears added cards.','Nhập câu bạn muốn dùng trong lần này. Tải lại trang sẽ bỏ các thẻ vừa thêm.'))?.trim()
    if(msg&&msg.length<=80&&![...custom(),...defs.map(x=>t(x[0],x[1]))].some(x=>x.toLowerCase()===msg.toLowerCase())){custom().push(msg);render();$('careGrid').lastChild.focus()}
    else if(msg)alert(t('Use a new phrase of up to 80 characters.','Dùng một câu mới, tối đa 80 ký tự.'))
   }
  }else{
   $('careText').textContent=selected
   if(checking){$('change').onclick=home;$('confirm').onclick=()=>{mode='show';render()}}
   else{$('done').onclick=home;$('read').onclick=speak}
  }
  $('lang').onclick=()=>{location.hash=vi?'care':'vi'}
  if($('pace')){
   $('pace').onchange=e=>{period=Number(e.target.value);cycle()}
   $('scan').onclick=()=>{scan=!scan;render()}
  }
  if($('selectHere'))$('selectHere').onclick=()=>root.querySelector('.lit')?.click()
  if(scan)cycle()
  const focus=mode==='show'?$('done'):scan?$('selectHere'):checking?$('change'):root.querySelector('.tile')
  focus.focus({preventScroll:true})
 }
 function route(){
  $('ciDialog').close();const active=['','#care','#vi'].includes(location.hash)
  if(active){if(testMode())endPractice();reset();document.querySelectorAll('dialog[open]').forEach(x=>x.close())}
  pause();scan=false;root.hidden=!active;document.title=active?'InkRelay · DBEX · Care':'InkRelay · DBEX · Draw';document.body.classList.toggle('inCare',active)
  if(active){vi=location.hash==='#vi';home()}else{root.innerHTML='';window.speechSynthesis?.cancel()}
  window.scrollTo(0,0)
 }
 document.addEventListener('keydown',e=>{
  if(root.hidden||$('ciDialog').open||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='Escape'){scan=false;home();return}
  if(e.code!=='Space'||e.target.tagName==='SELECT')return
  e.preventDefault()
  if(e.repeat||performance.now()-lastPress<350)return
  lastPress=performance.now()
  if(mode==='show')return home()
  if(!scan){scan=true;render();return}
  root.querySelector('.lit')?.click()
 })
 document.addEventListener('visibilitychange',()=>{if(!root.hidden){pause();if(!document.hidden&&scan){scan=false;home()}}})
 window.addEventListener('hashchange',route)
 route()
})()

