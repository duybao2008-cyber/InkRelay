// Ordered point clouds. Preserve orientation and direction, discard translation, scale and speed.
const Ink=(()=>{
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 function feature(p){
  const lengths=[0]
  for(let i=1;i<p.length;i++) lengths.push(lengths[i-1]+dist(p[i],p[i-1]))
  if(!(lengths.at(-1)>0))throw Error('Empty stroke')
  let j=1
  const q=Array.from({length:40},(_,i)=>{
   const t=i*lengths.at(-1)/39
   while(j<p.length-1 && lengths[j]<t)j++
   const w=(t-lengths[j-1])/(lengths[j]-lengths[j-1]||1)
   return p[j-1].map((x,k)=>x+w*(p[j][k]-x))
  })
  const mean=[0,1].map(k=>q.reduce((s,v)=>s+v[k],0)/40)
  const scale=Math.max(...[0,1].map(k=>Math.max(...q.map(v=>v[k]))-Math.min(...q.map(v=>v[k]))))
  return q.map(v=>v.map((x,k)=>(x-mean[k])/scale))
 }
 const d=(a,b)=>a.reduce((s,v,i)=>s+dist(v,b[i]),0)/a.length
 function rank(p,bank){
  const x=feature(p)
  return bank.map(({name,samples},id)=>{
   const ds=samples.map(q=>d(x,feature(q))).sort((a,b)=>a-b)
   return {name,id,cost:(ds[0]+ds[1])/2}
  }).sort((a,b)=>a.cost-b.cost)
 }
 function predict(p,bank,limit=.135){
  const list=rank(p,bank)
  const state=list[0].cost>limit?'unknown':list[1].cost-list[0].cost<.076?'close':'match'
  return {state,list}
 }
 const shapes={
  'Dip':[[0,0],[.48,.8],[1,0]],'Arch':[[0,.8],[.5,0],[1,.8]],
  'Step':[[0,0],[0,.8],[1,.8]],'Across':[[0,0],[1,0]],
  'Down':[[0,0],[0,1]],'Rise':[[0,1],[1,0]],'Slide':[[0,0],[1,1]],
  'Wave':[[0,.5],[.25,0],[.75,1],[1,.5]],'Hook':[[.5,0],[.5,.9],[0,.9]]
 }
 function suggest(bank){
  return Object.entries(shapes).map(([name,p])=>({name,p,gap:rank(p,bank)[0].cost})).sort((a,b)=>b.gap-a.gap)[0]
 }
 const seed=()=>['Dip','Arch','Step'].map((key,i)=>({name:['Please slow down.','I have a question.','I need a break.'][i],samples:[-.04,0,.04].map(s=>shapes[key].map(([x,y],j)=>[x+s*y,y+(j===1?s:0)]))}))
 return {feature,d,predict,shapes,suggest,seed,rank}
})()
if(typeof module!=='undefined')module.exports=Ink
