import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const browser=await chromium.launch({...(process.platform==='win32'?{channel:'chrome'}:{}),headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>localStorage.setItem('vetra-ui-locale','zh-CN'))
 const base=process.env.VETRA_URL||'http://127.0.0.1:5182/'
 await page.goto(base+'#/components/input');await page.locator('[data-demo="input"]').waitFor()
 const input=page.getByRole('textbox',{name:'订阅邮箱'});await input.fill('hello@example.com');await page.getByRole('button',{name:'订阅',exact:true}).click();await page.getByRole('button',{name:'已订阅',exact:true}).waitFor()
 await page.getByRole('link',{name:'Dialog / Alert',exact:true}).first().click();await page.locator('[data-demo="dialog"]').waitFor();await page.getByRole('button',{name:'Spring launch',exact:false}).click();await page.getByRole('textbox',{name:'看板名称'}).fill('Summer launch');await page.getByRole('button',{name:'保存',exact:true}).click();await page.getByRole('dialog').waitFor({state:'hidden'});await page.getByRole('button',{name:'Summer launch',exact:false}).waitFor()
 await page.getByRole('link',{name:'Toast',exact:true}).first().click();await page.getByRole('button',{name:'发送通知'}).click();await page.locator('[data-glass-toast]').waitFor()
 await page.getByRole('link',{name:'Date Reel',exact:true}).first().click();await page.getByRole('spinbutton',{name:'minute',exact:true}).first().waitFor()
 await page.waitForTimeout(1200);await mkdir('artifacts',{recursive:true});await page.screenshot({path:'artifacts/site-fourth-date.png',fullPage:true})
 await page.getByRole('button',{name:'Switch to English'}).click();await page.getByRole('group',{name:'Send at'}).waitFor()
 await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:'artifacts/site-fourth-mobile.png',fullPage:true})
 await page.goto(base+'#input');await page.locator('.component-live-grid [data-demo="input"]').waitFor();for(const id of ['dialog','accordion','toast','date-reel'])assert.equal(await page.locator('.component-live-grid [data-demo="'+id+'"]').count(),1)
 assert.deepEqual(errors,[]);console.log('PASS local site: five gallery scenes, sidebar/detail routes, subscribe, rename, toast, locale switch and mobile layout')
}finally{await browser.close()}
