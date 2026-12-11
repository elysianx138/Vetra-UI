import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
const browser=await chromium.launch({...(process.platform==='win32'?{channel:'chrome'}:{}),headless:true,args:['--enable-unsafe-swiftshader']})
await mkdir('artifacts/fourth-reference',{recursive:true})
const report=[]
try{
 for(const target of [{name:'upstream',url:process.env.VETRA_REFERENCE_URL||'http://127.0.0.1:5188/docs/accordion'},{name:'vue',url:(process.env.VETRA_URL||'http://127.0.0.1:5182/')+'#/components/accordion'}]){
  const page=await browser.newPage({viewport:{width:1440,height:1000}});await page.addInitScript(()=>localStorage.setItem('vetra-ui-locale','en'));await page.goto(target.url);const root=page.locator('[data-glass-accordion]').first();await root.waitFor();await root.scrollIntoViewIfNeeded();await root.locator('[data-glass-host][data-glass-ready]').first().waitFor();await page.waitForTimeout(1000)
  await root.screenshot({path:'artifacts/fourth-reference/'+target.name+'-accordion-rest.png'})
  const trigger=root.getByRole('button',{name:/Shahada/}).first();await trigger.click();await root.locator('[data-glass-accordion-item][data-open]').first().waitFor();await page.waitForTimeout(1200);await root.screenshot({path:'artifacts/fourth-reference/'+target.name+'-accordion-open.png'});report.push({target:target.name,root:await root.boundingBox(),items:await root.locator('[data-glass-accordion-item]').evaluateAll(es=>es.map(e=>({value:e.getAttribute('data-glass-accordion-item'),width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height})))})
  await page.close()
 }
 await writeFile('artifacts/fourth-reference/accordion.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report))
}finally{await browser.close()}
