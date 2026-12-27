// Independent boundary probes. Desired intent cannot be inferred from a path alone.
const I=require('./model.js'),assert=require('node:assert/strict')
const bank=I.seed()
const vToL=Array.from({length:101},(_,i)=>{
 const t=i/100
 return [[0,0],[.48*(1-t),.8],[1,.8*t]]
})
function count(traces){
 const tally={match:0,close:0,unknown:0}
 for(const p of traces)tally[I.predict(p,bank).state]++
 return tally
}
const curves=Array.from({length:101},(_,i)=>Array.from({length:51},(_,j)=>{
 const t=j/50
 return [t,(.2+i*.009)*Math.sin(t*Math.PI)]
}))
const corner=Array.from({length:101},(_,i)=>[[0,0],[.2+i*.001,.8],[1,.36]])
console.table({betweenVandL:count(vToL),roundedU:count(curves),offsetCorner:count(corner)})
assert.equal(I.predict([[0,0],[.275,.8],[1,.36]],bank).state,'close')
const hook=I.shapes.Hook
assert.equal(I.predict(hook,bank).state,'unknown')
bank.push({name:'Could you write that down?',samples:[0,.02,-.02].map(x=>[[.5,0],[.5+x,.9],[0,.9]])})
const fourth=I.predict([[50,0],[48,170],[-54,180]],bank)
assert.equal(fourth.state,'match')
assert.equal(fourth.list[0].id,3)
assert.notEqual(I.suggest(bank).name,'Hook')
console.log('Fourth stroke recognized. Next suggestion:',I.suggest(bank).name)
