import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
const base=process.env.VETRA_URL||'http://127.0.0.1:5182/'
const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:process.platform==='win32'?{channel:'chrome'}:{}),headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'})
 await page.addInitScript(()=>{
  const metrics=window.profile={draws:0,uploads:0,times:[]}
  for(const name of ['drawArrays','texImage2D','texSubImage2D']){const fn=WebGL2RenderingContext.prototype[name];WebGL2RenderingContext.prototype[name]=function(...args){if(name==='drawArrays')metrics.draws++;else metrics.uploads++;return fn.apply(this,args)}}
  const raf=requestAnimationFrame;let last=-1
  window.requestAnimationFrame=function(callback){return raf.call(window,time=>{if(time!==last){last=time;metrics.times.push(time)}callback(time)})}
 })
 const session=await page.context().newCDPSession(page);await session.send('Emulation.setCPUThrottlingRate',{rate:6})
 await page.goto(base)
 const trigger=page.getByRole('combobox',{name:'你的身份'})
 await trigger.scrollIntoViewIfNeeded();await page.waitForTimeout(1800)
 await page.evaluate(()=>{window.profile.draws=0;window.profile.uploads=0;window.profile.times=[]})
 await trigger.tap();await page.waitForTimeout(3200)
 const active=await page.evaluate(()=>structuredClone(window.profile))
 const settling=[];let idle
 for(let sample=0;sample<12;sample++){
  const before=await page.evaluate(()=>({draws:window.profile.draws,uploads:window.profile.uploads}))
  await page.waitForTimeout(700)
  const after=await page.evaluate(()=>({draws:window.profile.draws,uploads:window.profile.uploads}))
  idle={draws:after.draws-before.draws,uploads:after.uploads-before.uploads,sampleMs:700}
  settling.push(idle);console.log('idle sample',sample,JSON.stringify(idle))
  if(idle.draws===0&&idle.uploads===0)break
 }
 assert.equal(idle.draws,0,'A settled open Select should stop GPU draws')
 assert.equal(idle.uploads,0,'A settled open Select should stop texture uploads')
 await page.getByRole('option',{name:'独立开发者',exact:true}).tap()
 await page.waitForFunction(()=>document.querySelector('.vetra-select-trigger').getAttribute('aria-expanded')==='false')
 const gaps=active.times.slice(1).map((t,i)=>t-active.times[i]).filter(t=>t<250)
 const report={viewport:{width:390,height:844},cpuSlowdown:6,scene:'Opening Select from the built showcase; after 3.2s, sample settled GPU activity',active:{draws:active.draws,uploads:active.uploads,frameCallbacks:active.times.length,gapsOver34ms:gaps.filter(t=>t>34).length,maxGapMs:Math.max(0,...gaps)},idle,settling,limitations:'A single headless Chrome software-GPU scene, not a real-phone frame-rate guarantee or a drawDom invocation count.'}
 await mkdir('artifacts',{recursive:true});await writeFile('artifacts/phone-profile.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2))
}finally{await browser.close()}
