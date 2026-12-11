import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({...(process.platform==='win32'?{channel:'chrome'}:{}),headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1200,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto((process.env.VETRA_URL||'http://127.0.0.1:5182/')+'fourth-validation.html')
 const add=(data)=>page.evaluate(data=>window.__fourth.toaster.push(data),data)
 for(const direction of ['left','right','up','down']){
  await add({title:'Swipe '+direction,duration:0});const toast=page.locator('[data-glass-toast]');await toast.waitFor();await page.waitForTimeout(900);const b=await toast.boundingBox(),x=b.x+b.width*.3,y=b.y+b.height*.5;await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+(direction==='left'?-90:direction==='right'?90:0),y+(direction==='up'?-45:direction==='down'?65:0),{steps:6});await page.mouse.up();await toast.waitFor({state:'detached'});console.log('PASS Toast swipe '+direction)
 }
 await add({title:'Pause me',duration:1200});const toast=page.locator('[data-glass-toast]');await toast.waitFor();await toast.hover();await page.waitForTimeout(1500);assert.equal(await toast.count(),1);await page.mouse.move(1,800);await toast.waitFor({state:'detached',timeout:4000});assert.equal(await toast.count(),0)
 for(let i=0;i<3;i++)await add({title:'Stack '+i,duration:0})
 await page.waitForTimeout(900);await page.locator('[data-glass-toast]').first().click();const clear=page.locator('.vetra-toast-head').getByRole('button',{name:'Clear',exact:true});await clear.waitFor();await clear.hover();await page.waitForTimeout(400);assert.equal(await page.locator('.vetra-toast-haze>span').count(),4);await clear.click();await page.waitForTimeout(500);assert.equal(await page.locator('[data-glass-toast]').count(),0)
 await page.evaluate(()=>{window.__result=window.__fourth.toaster.promise(()=>new Promise(resolve=>setTimeout(()=>resolve('ok'),800)),{loading:'Uploading',success:'Uploaded',error:'Failed'})});const loading=page.locator('[data-glass-toast][data-type=loading]');await loading.waitFor();await page.locator('[data-glass-toast][data-type=success]').waitFor();assert.equal(await page.locator('[data-glass-toast]').count(),1);assert.equal(await page.evaluate(()=>window.__result),'ok');await page.evaluate(()=>window.__unmountFourth());assert.equal(await page.locator('.vetra-toaster').count(),0);assert.deepEqual(errors,[])
 console.log('PASS Toast: four swipe directions, hover pause/resume, original haze/reveal head, stack clear and teardown')
}finally{await browser.close()}
