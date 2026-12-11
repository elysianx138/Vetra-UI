import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try {
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN'})
 const page=await context.newPage(),cdp=await context.newCDPSession(page),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto((process.env.VETRA_URL||'http://127.0.0.1:5182').replace(/\/$/,'')+'/validation.html')
 const state=()=>page.locator('[data-state-output]').textContent().then(JSON.parse)
 async function drag(x1,y,x2){
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x1,y}]})
  for(let i=1;i<=12;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x1+(x2-x1)*i/12,y}]})
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 }
 let el=page.locator('.vetra-slider-area');await el.scrollIntoViewIfNeeded();let r=await el.boundingBox();await drag(r.x+r.width*.3,r.y+r.height/2,r.x+r.width*.8);assert.ok((await state()).level>4,'slider')
 el=page.getByRole('switch',{name:'测试开关'});await el.scrollIntoViewIfNeeded();r=await el.boundingBox();await drag(r.x+r.width*.2,r.y+r.height/2,r.x+r.width*.85);assert.equal((await state()).on,true,'switch')
 el=page.getByRole('slider',{name:'测试确认'});await el.scrollIntoViewIfNeeded();r=await el.boundingBox();await drag(r.x+24,r.y+r.height/2,r.x+r.width-15);await page.waitForFunction(()=>JSON.parse(document.querySelector('[data-state-output]').textContent).confirms===1)
 assert.deepEqual(errors,[]);console.log('PASS simulated mobile touch: slider, switch and slide-to-confirm drag')
}finally{await browser.close()}
