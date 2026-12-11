import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({...(process.platform==='win32'?{channel:'chrome'}:{}),headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1200,height:1000},hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto((process.env.VETRA_URL||'http://127.0.0.1:5182/')+'fourth-validation.html')
 const reel=page.locator('.vetra-date-reel').first();await reel.scrollIntoViewIfNeeded();await page.waitForTimeout(2500);assert.equal(await reel.getAttribute('data-reel-intro'),null)
 const order=()=>reel.locator('[role=spinbutton]').evaluateAll(es=>es.map(e=>e.getAttribute('aria-label')))
 assert.deepEqual(await order(),['month','day','year','hour','minute'])
 await page.evaluate(()=>{window.__fourth.reelLocale='zh-CN';window.__fourth.hourCycle=12;window.__fourth.showSeconds=true;window.__fourth.date='2028-02-29T23:55:20'})
 await page.waitForTimeout(1800);assert.deepEqual(await order(),['year','month','day','dayPeriod','hour','minute','second'])
 const year=reel.getByRole('spinbutton',{name:'year',exact:true});await year.press('ArrowDown');await page.waitForTimeout(1000);assert.match(await reel.locator('input[name=date]').inputValue(),/^2027-02-28T23:55:20$/)
 const period=reel.getByRole('spinbutton',{name:'dayPeriod',exact:true});await period.press('Home');await page.waitForTimeout(1000);assert.match(await reel.locator('input[name=date]').inputValue(),/T11:55:20$/)
 const minute=reel.getByRole('spinbutton',{name:'minute',exact:true});await minute.press('4');await minute.press('2');await page.waitForTimeout(1200);assert.match(await reel.locator('input[name=date]').inputValue(),/T11:42:20$/)
 await page.getByRole('button',{name:'Reset date'}).click();await page.waitForTimeout(1000);assert.equal(await reel.locator('input[name=date]').inputValue(),'2026-12-11T14:30');
 await page.evaluate(()=>{window.__fourth.reelMode='date';window.__fourth.date='2026-12-11'});await page.waitForTimeout(300);assert.deepEqual(await order(),['year','month','day'])
 await page.evaluate(()=>{window.__fourth.reelMode='time';window.__fourth.date='12:30';window.__fourth.hourCycle=24});await page.waitForTimeout(1000);const touchMinute=reel.getByRole('spinbutton',{name:'minute',exact:true});await touchMinute.scrollIntoViewIfNeeded();const box=await touchMinute.boundingBox(),cx=box.x+box.width/2,cy=box.y+box.height/2;const cdp=await page.context().newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy}]});for(let k=1;k<=5;k++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx,y:cy-k*9}]});await page.waitForTimeout(100);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForFunction(()=>window.__fourth.date!=='12:30',{},{timeout:10000});assert.notEqual(await reel.locator('input[name=date]').inputValue(),'12:30');await cdp.detach();await page.evaluate(()=>window.__unmountFourth());await page.waitForTimeout(300);assert.equal(await page.locator('canvas').count(),0);assert.deepEqual(errors,[])
 console.log('PASS Date Reel: visibility intro, locale ordering, 12h AM/PM, seconds, leap-day clamp, numeric keys, date mode and teardown')
}finally{await browser.close()}
