const I=require('./model.js'),assert=require('node:assert/strict')
let seed=Number(process.argv[2]||1729), limit=Number(process.argv[3]||.135)
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const bank=I.seed(), ids=['Dip','Arch','Step']
function warp(points,noise){
 const dx=rnd()*400,dy=rnd()*300,scale=25+rnd()*175
 const theta=(rnd()-.5)*noise*4
 const c=Math.cos(theta),s=Math.sin(theta)
 const pts=points.map(([x,y])=>[x*c-y*s+noise*(rnd()-.5),x*s+y*c+noise*(rnd()-.5)])
 return pts.slice(1).flatMap((b,i)=>Array.from({length:20},(_,j)=>b.map((x,k)=>[dx,dy][k]+scale*(pts[i][k]+(x-pts[i][k])*j/19+noise*.16*(rnd()-.5)))))
}
function run(keys,noise,known){
 const counts={correct:0,wrong:0,close:0,unknown:0,forcedWrong:0}
 for(const [id,key] of keys.entries())for(let i=0;i<100;i++){
  const {state,list}=I.predict(warp(I.shapes[key],noise),bank,limit)
  const right=known&&list[0].id===id
  if(!right)counts.forcedWrong++
  counts[state==='match'?(right?'correct':'wrong'):state]++
 }
 return counts
}
const a=run(ids,.08,true),b=run(ids,.42,true),c=run(['Down','Rise','Across','Slide','Hook','Wave'],.12,false)
console.table({light:a,stress:b,unseen:c})
assert.equal(a.correct,300)
assert.equal(I.predict(I.shapes.Down,bank).state,'unknown')
assert.equal(I.suggest(bank).name,'Hook')
assert.throws(()=>I.feature([[0,0],[0,0]]))
assert.equal(I.predict([[17,3],[65,83],[117,3]],bank).list[0].id,0)
