import{chromium,webkit}from'playwright'
import assert from'node:assert/strict'
import{mkdir,writeFile}from'node:fs/promises'
const base=(process.env.VETRA_URL||'http://127.0.0.1:5182/').replace(/\/$/,'')
const results=[]
for(const[name,type]of[['chromium',chromium],['webkit',webkit]]){
 const browser=await type.launch({headless:true,...(name==='chromium'?{args:['--enable-unsafe-swiftshader'],...(process.platform==='win32'?{channel:'chrome'}:{})}:{})})
 try{
  const page=await browser.newPage({viewport:{width:1100,height:1000}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/third-validation.html')
  await page.getByRole('button',{name:'Actions',exact:true}).click();await page.getByRole('menuitem',{name:'Copy',exact:true}).click()
  await page.getByRole('button',{name:'Reminder',exact:true}).click();await page.getByRole('button',{name:'Tomorrow',exact:true}).click()
  const input=page.getByRole('combobox',{name:'Find',exact:true});await input.fill('按钮');await page.getByRole('option',{name:/Glass Button/}).waitFor({state:'visible'});await input.press('Enter')
  await page.waitForFunction(()=>JSON.parse(document.querySelector('[data-third-state]').textContent).query==='')
  const support=await page.evaluate(()=>({nativePopover:typeof HTMLElement.prototype.showPopover==='function',drawnSurfaces:document.querySelectorAll('[data-glass-ready]').length,userAgent:navigator.userAgent}))
  assert.deepEqual(errors,[])
  results.push({engine:name,version:browser.version(),passed:true,...support,scope:'Dropdown, Popover, Search interactions and SSR-safe client mount; this is not a physical iOS Safari GPU certification'})
  console.log('PASS browser engine',name,JSON.stringify(support))
 }finally{await browser.close()}
}
await mkdir('artifacts',{recursive:true});await writeFile('artifacts/browser-engines.json',JSON.stringify(results,null,2))
