import { chromium, firefox, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
const base = (process.env.VETRA_URL || 'http://127.0.0.1:5182').replace(/\/$/, '')
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const engines = [['Chrome', chromium, {channel:'chrome',args:['--enable-unsafe-swiftshader']}], ...(existsSync(edge) ? [['Edge',chromium,{executablePath:edge,args:['--enable-unsafe-swiftshader']}]] : []), ['Playwright WebKit',webkit,{}], ['Playwright Firefox',firefox,{}]]
for (const [name,type,options] of engines.filter(([name]) => !process.env.VETRA_ENGINE || name === process.env.VETRA_ENGINE)) {
 const browser = await type.launch({headless:true,...options})
 const page = await browser.newPage({locale:'en-US',viewport:{width:390,height:844}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message)); page.on('console',msg=>{if(msg.type()==='error' && !msg.location().url.endsWith('/favicon.ico'))errors.push(msg.text()+' '+JSON.stringify(msg.location()))})
 try {
  await page.goto(base+'/'); await page.getByRole('heading',{name:'Glass that moves with you.',exact:true}).waitFor()
  await page.getByRole('button',{name:'Switch to Chinese'}).click(); await page.getByRole('heading',{name:'让玻璃，折射整个页面。',exact:true}).waitFor()
  await page.getByRole('button',{name:'Switch to English'}).click(); await page.getByRole('heading',{name:'Glass that moves with you.',exact:true}).waitFor()
  await page.goto(base+'/#/components'); await page.locator('.stage-press [data-glass-ready]').first().waitFor()
  await page.locator('.stage-press .vetra-button').first().click(); await page.getByText('Saved',{exact:true}).first().waitFor()
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile overflow')
  await page.goto(base+'/validation.html')
  const state=()=>page.locator('[data-state-output]').textContent().then(JSON.parse)
  const rect=await page.locator('.vetra-slider-area').boundingBox()
  await page.mouse.move(rect.x+rect.width*.3,rect.y+rect.height/2);await page.mouse.down();await page.mouse.move(rect.x+rect.width*.8,rect.y+rect.height/2,{steps:8});await page.mouse.up()
  assert.ok((await state()).level>4,'slider drag')
  const sw=page.getByRole('switch',{name:'测试开关'}), box=await sw.boundingBox()
  await page.mouse.move(box.x+box.width*.2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width*.85,box.y+box.height/2,{steps:8});await page.mouse.up()
  assert.equal((await state()).on,true,'switch drag')
  const slide=page.getByRole('slider',{name:'测试确认'});await slide.scrollIntoViewIfNeeded();const s=await slide.boundingBox()
  await page.mouse.move(s.x+24,s.y+s.height/2);await page.mouse.down();await page.mouse.move(s.x+s.width-15,s.y+s.height/2,{steps:15});await page.mouse.up()
  await page.waitForFunction(()=>JSON.parse(document.querySelector('[data-state-output]').textContent).confirms===1)
  await page.goto(base+'/third-validation.html')
  await page.getByRole('button',{name:'Actions',exact:true}).click();await page.getByRole('menuitem',{name:'Copy',exact:true}).click()
  const search=page.getByRole('combobox',{name:'Find',exact:true});await search.fill('glass');await page.getByRole('option',{name:/Glass Button/}).waitFor({state:'visible'})
  assert.deepEqual(errors,[])
  console.log(`PASS ${name} ${browser.version()}: languages, button, slider/switch/confirm drag, menu, search, errors, 390px`)
 } finally {await browser.close()}
}


