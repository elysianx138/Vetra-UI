import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const browser=await chromium.launch({...(process.platform==='win32'?{channel:'chrome'}:{}),headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1100,height:1000}}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto((process.env.VETRA_URL||'http://127.0.0.1:5182/')+'fourth-validation.html')
 const input=page.getByRole('textbox',{name:'Email'})
 await input.fill('hello@example.com');await page.getByRole('button',{name:'Clear',exact:true}).click();assert.equal(await input.inputValue(),'');assert.equal(await input.evaluate(e=>e===document.activeElement),true)
 await input.fill('invalid');await page.getByRole('button',{name:'Validate',exact:true}).click();await page.locator('.vetra-input-pill').waitFor()
 const trigger=page.getByRole('button',{name:'Open dialog',exact:true});await trigger.click();await page.getByRole('dialog').waitFor();await page.getByRole('button',{name:'Close',exact:true}).click();await page.getByRole('dialog').waitFor({state:'hidden'});assert.equal(await trigger.evaluate(e=>e===document.activeElement),true)
 const pills=page.locator('.vetra-accordion-pills');await pills.getByRole('button',{name:'What is liquid glass?'}).click();assert.equal(await pills.locator('[data-accordion-trigger]').first().getAttribute('aria-expanded'),'true');await page.waitForTimeout(700);assert.ok((await pills.locator('[data-glass-accordion-item]').first().boundingBox()).height>80)
 const tiles=page.locator('.vetra-accordion-tiles');await tiles.getByRole('button').first().click();await page.waitForTimeout(800);assert.ok((await tiles.locator('[data-glass-accordion-panel]').first().boundingBox()).height>10)
 const minute=page.getByRole('spinbutton',{name:'minute',exact:true}).last();await minute.focus();await minute.press('ArrowUp');await page.waitForTimeout(1000);assert.equal(await minute.getAttribute('aria-valuenow'),'31')
 await minute.hover();await page.mouse.wheel(0,60);await page.waitForTimeout(1000);assert.equal(await minute.getAttribute('aria-valuenow'),'32');
 await page.getByRole('button',{name:'Add notification',exact:true}).click();await page.getByRole('status').waitFor();await page.getByRole('button',{name:'Add notification',exact:true}).click();assert.equal(await page.getByRole('status').count(),2);await page.getByRole('status').first().click();await page.locator('.vetra-toaster').getByRole('button',{name:'Clear',exact:true}).click();await page.waitForTimeout(500);assert.equal(await page.getByRole('status').count(),0)
 await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await mkdir('artifacts',{recursive:true});await page.screenshot({path:'artifacts/fourth-wave.png',fullPage:true})
 await page.evaluate(()=>window.__unmountFourth());await page.waitForTimeout(400);assert.equal(await page.locator('canvas').count(),0);assert.equal(await page.locator('.vetra-toaster').count(),0);assert.deepEqual(errors,[]);const fallback=await browser.newContext({reducedMotion:'reduce'});await fallback.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...args){return kind==='webgl2'?null:get.call(this,kind,...args)}});const fp=await fallback.newPage();await fp.goto((process.env.VETRA_URL||'http://127.0.0.1:5182/')+'fourth-validation.html');await fp.getByRole('textbox',{name:'Email'}).fill('test');await fp.getByRole('button',{name:'Clear',exact:true}).click();assert.equal(await fp.getByRole('textbox',{name:'Email'}).inputValue(),'');const fm=fp.getByRole('spinbutton',{name:'minute',exact:true}).last();await fm.press('ArrowUp');await fp.waitForTimeout(100);assert.equal(await fm.getAttribute('aria-valuenow'),'31');await fallback.close();console.log('PASS remaining component interactions, native dialog focus return, reel keyboard, toast stack, mobile overflow')
}finally{await browser.close()}
