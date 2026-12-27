// Six local trials. Use the real board, classifier and phrase list.
// A trial ends only on a correct confirmation or an explicit skip.
let session=null
const compare=$('compare'), panel=$('measure'), cue=$('cue')
function testMode(){
 return session && session.tasks[session.rows.length]
}
function arm(){
 const task=testMode()
 if(!task)return
 task.start=performance.now()
 task.retries=0
 cue.innerHTML='<small>Practice · '+(session.rows.length+1)+' / 6 · '+task.mode+'</small><h2>'+safe(task.name)+'</h2>'
 $('title').textContent=task.mode==='Draw'?'Draw the target stroke.':'Select the target card.'
 $('help').textContent='Check the preview, then confirm. Practice never displays or speaks a message.'
 $('stage').textContent=task.mode==='Draw'?'Draw here':'Use the phrase list'
 board.toggleAttribute('data-tap',task.mode==='Tap');board.style.opacity=task.mode==='Draw'?'1':'.35'
 $('cards').querySelectorAll('button').forEach(b=>b.disabled=task.mode==='Draw')
 result.innerHTML='<h2>Waiting for your choice.</h2><p>Use Skip if this method is uncomfortable.</p>'
 $('skip').focus({preventScroll:true})
 panel.scrollIntoView({block:'nearest'})
}
function retry(msg){
 const t=testMode()
 t.retries++
 result.innerHTML='<h2>'+msg+'</h2><p>Try again or skip. The timer is still running.</p>'
}
function finishTrial(skipped){
 const t=testMode()
 if(!t)return
 session.rows.push({mode:t.mode,time:skipped?null:(performance.now()-t.start)/1000,retries:t.retries})
 pointer=null;board.innerHTML=''
 if(testMode()){arm();return}
 const rows=session.rows
 endPractice()
 const report=$('report')
 report.innerHTML=''
 for(const mode of ['Draw','Tap']){
  const a=rows.filter(x=>x.mode===mode), times=a.map(x=>x.time).filter(x=>x!==null).sort((a,b)=>a-b)
  const med=times.length?((times[Math.floor((times.length-1)/2)]+times[Math.floor(times.length/2)])/2).toFixed(2)+' s':'—'
  report.innerHTML+='<tr><th>'+mode+'</th><td>'+times.length+'/3</td><td>'+med+'</td><td>'+a.reduce((s,x)=>s+x.retries,0)+'</td></tr>'
 }
 $('results').showModal()
}
function endPractice(){
 session=null;panel.hidden=true
 $('controls').hidden=false
 for(const id of ['guide','teach','clear'])$(id).disabled=false
 board.removeAttribute('data-tap');board.style.opacity=''
 cards();reset()
}
compare.onclick=()=>{reset();$('instructions').showModal()}
$('begin').onclick=()=>{
 $('instructions').close()
 const reverse=Math.random()<.5
 // Both methods use each starter phrase once. Alternate which method goes first.
 const order=[0,1,2]
 for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 session={rows:[],tasks:[...order,...order].map((id,i)=>({name:bank[id].name,mode:(i%2===0)!==reverse?'Draw':'Tap'}))}
 panel.hidden=false;$('controls').hidden=true
 for(const id of ['guide','teach','clear'])$(id).disabled=true
 arm()
}
$('stop').onclick=endPractice
$('skip').onclick=()=>finishTrial(true)
$('results').onclose=()=>compare.focus()

