const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1280,height:820}})
 p.setDefaultTimeout(3500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
 await p.addInitScript(()=>{window.spoken=0;window.speechSynthesis.speak=()=>window.spoken++})
 await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'index.html')).href)
 const click=s=>p.click('#'+s),space=()=>p.keyboard.press('Space')
 
 async function ink(points){
  const r=await p.locator('#ciCanvas').boundingBox()
  for(let i=0;i<points.length;i++){
   const [x,y]=points[i];await p.mouse.move(r.x+r.width/2+x,r.y+26+y,{steps:i?12:1})
   if(!i)await p.mouse.down()
  }await p.mouse.up()
 }
 const step=[[-100,0],[-100,160],[100,160]], hook=[[50,0],[50,160],[-39,160]]
 await click('careDraw');await ink(step)
 assert.equal(await p.innerText('#careText'),'I need a break.');await click('change')
 await click('careDraw');await ink(hook);assert.match(await p.innerText('#ciStatus'),/No close/)
 await click('ciStart');await ink(step);assert.match(await p.innerText('#ciStatus'),/Already close/)
 
 for(let i=0;i<3;i++){await ink([[50,0],[48+i*2,160],[-39,160]]);}
 assert.match(await p.innerText('#ciStatus'),/Learned/);
 await ink([[48,0],[53,157],[-44,163]])
 assert.equal(await p.innerText('#careText'),'Please wait.');await click('change')
 await click('careDraw');await p.keyboard.press('Escape');assert.equal(await p.locator('#ciDialog').isVisible(),false)
 await p.reload();await click('careDraw');await ink(hook);assert.match(await p.innerText('#ciStatus'),/No close/);await click('ciBack')
 
 assert.equal(await p.locator('.tile').count(),6)
 await p.locator('.tile').nth(3).click();
 await click('confirm');await click('done')
 await p.selectOption('#pace','1500')
 await space()
 await p.waitForFunction(()=>document.querySelector('.lit')?.innerText.includes('break'),null,{timeout:6500})
 
 await p.keyboard.down('Space');await p.keyboard.down('Space');await p.keyboard.up('Space')
 assert.equal(await p.innerText('#careText'),'I need a break.')
 assert.equal(await p.locator('.lit').getAttribute('id'),'change')
 await p.waitForFunction(()=>document.querySelector('#confirm.lit'))
 await space()
 assert.equal(await p.locator('#done').count(),1)
 await p.waitForTimeout(390);await space();await click('scan')
 await click('lang');await p.waitForSelector('#care[lang=vi]');await click('careDraw');await ink(step);assert.equal(await p.innerText('#careText'),'Tôi muốn nghỉ một chút.');await click('change')
 
 await p.setViewportSize({width:375,height:812});
 assert.ok(await p.evaluate(()=>document.body.scrollWidth<=375))
 await p.locator('.tile').nth(4).click()
 assert.equal(await p.innerText('#careText'),'Tôi đang đau.')
 await click('change')
 p.once('dialog',d=>d.accept('Tôi muốn gặp mẹ.'))
 await click('add')
 assert.equal(await p.locator('.tile').count(),7)
 await p.reload()
 assert.equal(await p.locator('.tile').count(),6)
 assert.equal(await p.evaluate(()=>window.spoken),0)
 await p.click('#care a');await p.waitForSelector('#board')
 assert.deepEqual(errors,[]);console.log('Care board OK')
 }finally{await b.close()}
})()
