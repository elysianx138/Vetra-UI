import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const browser=await chromium.launch({...(process.platform==='win32'?{channel:'chrome'}:{}),headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:1050}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>localStorage.setItem('vetra-ui-locale','en'))
 await page.goto((process.env.VETRA_URL||'http://127.0.0.1:5182/')+'#/components/accordion')
 const pills=page.locator('.fourth-detail .vetra-accordion-pills'),tiles=page.locator('.fourth-detail .vetra-accordion-tiles')
 const first=pills.locator('[data-accordion-trigger]').first();await first.focus();await first.press('Enter');await page.waitForTimeout(1100)
 assert.equal(await pills.locator('[data-glass-accordion-panel][data-open]').evaluate(e=>document.activeElement===e),true)
 const next=pills.getByRole('button',{name:'Next pillar'});await next.click();await page.waitForTimeout(1100);assert.equal(await pills.locator('[data-glass-accordion-item][data-open]').getAttribute('data-glass-accordion-item'),'salah');assert.equal(await next.evaluate(e=>e===document.activeElement),true)
 await pills.getByRole('button',{name:'Previous pillar'}).click();await page.waitForTimeout(1100);assert.equal(await pills.getByRole('button',{name:'Previous pillar'}).getAttribute('aria-disabled'),'true')
 await pills.getByRole('button',{name:'Close',exact:true}).click();await page.waitForTimeout(1100);assert.equal(await first.evaluate(e=>e===document.activeElement),true);assert.equal(await pills.locator('.vetra-accordion-content').count(),0)
 await first.press('Enter');await page.waitForTimeout(70);await page.keyboard.press('Escape');await page.waitForTimeout(1100);assert.equal(await pills.locator('[data-glass-accordion-item][data-open]').count(),0)
 const second=pills.locator('[data-accordion-trigger]').nth(1);await first.focus();await first.press('ArrowDown');assert.equal(await second.evaluate(e=>e===document.activeElement),true)
 const tile=tiles.locator('[data-accordion-trigger]').nth(1);await tile.click();await page.waitForTimeout(800);assert.equal(await tile.getAttribute('aria-expanded'),'true');assert.ok((await tiles.locator('[data-glass-accordion-item][data-open]').boundingBox()).height>100)
 await mkdir('artifacts',{recursive:true});await page.screenshot({path:'artifacts/accordion-parity.png',fullPage:true});await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:'artifacts/accordion-parity-mobile.png',fullPage:true})
 await page.goto((process.env.VETRA_URL||'http://127.0.0.1:5182/')+'fourth-validation.html');await page.evaluate(()=>{window.__fourth.quick=undefined;window.__fourth.setTempo('quick')});await page.waitForFunction(()=>document.querySelector('.vetra-accordion-pills').classList.contains('is-quick'));const quickPills=page.locator('.vetra-accordion-pills');await quickPills.locator('[data-accordion-trigger]').first().press('Enter');await page.waitForTimeout(600);assert.equal(await quickPills.locator('[data-glass-accordion-panel][data-open]').evaluate(e=>document.activeElement===e),true);assert.deepEqual(errors,[]);console.log('PASS Accordion: original pill controls, keyboard/panel focus, disabled boundary retains focus, close reversal, delayed removal, tiles and mobile')
}finally{await browser.close()}
