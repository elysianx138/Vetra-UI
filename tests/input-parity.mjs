import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({...(process.platform==='win32'?{channel:'chrome'}:{}),headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1100,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto((process.env.VETRA_URL||'http://127.0.0.1:5182/')+'fourth-validation.html')
 const input=page.getByRole('textbox',{name:'Email'}),clear=page.getByRole('button',{name:'Clear',exact:true})
 await clear.click();assert.equal(await input.inputValue(),'');assert.equal(await input.evaluate(e=>document.activeElement===e),true)
 await input.fill('bad');await page.getByRole('button',{name:'Validate',exact:true}).click();await page.locator('.vetra-input-pill').waitFor();assert.equal(await input.getAttribute('aria-invalid'),'true');assert.equal(await input.evaluate(e=>(e.getAttribute('aria-describedby')??'').split(' ').every(id=>!!document.getElementById(id))),true)
 await page.waitForFunction(()=>document.querySelectorAll('.vetra-input-pill').length===0,undefined,{timeout:6000});assert.equal(await page.locator('.vetra-input-pill').count(),0);assert.equal(await page.getByRole('alert').textContent(),'Enter an email address.')
 await page.getByRole('button',{name:'Validate',exact:true}).click();await page.locator('.vetra-input-pill').waitFor();await page.getByRole('button',{name:'Reset input'}).click();await page.waitForFunction(()=>document.querySelectorAll('.vetra-input-pill').length===0);assert.equal(await input.inputValue(),'hollis@example.com');assert.equal(await page.locator('.vetra-input-pill').count(),0)
 await page.evaluate(()=>window.__fourth.inputReadonly=true);assert.equal(await clear.count(),0);await page.evaluate(()=>{window.__fourth.inputReadonly=false;window.__fourth.inputDisabled=true});assert.equal(await input.isDisabled(),true)
 await page.evaluate(()=>window.__unmountFourth());await page.waitForTimeout(400);assert.equal(await page.locator('canvas').count(),0);assert.deepEqual(errors,[]);console.log('PASS Input: clear/focus, native validity and linked descriptions, persistent accessible error, repeat pill, reset, readonly/disabled and cleanup')
}finally{await browser.close()}
