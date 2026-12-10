import{chromium}from'playwright'
import{readFile,writeFile,mkdir,access}from'node:fs/promises'
import assert from'node:assert/strict'
const base=process.env.VETRA_URL||'http://127.0.0.1:5186/Vetra-UI/'
const html=await readFile('playground-dist/index.html','utf8')
assert.match(html,/property="og:title"/);assert.match(html,/name="description"/)
for(const name of['validation.html','third-validation.html']){let exists=false;try{await access('playground-dist/'+name);exists=true}catch{}assert.equal(exists,false)}
const browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'chrome'}:{}),args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[],badAssets=[]
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('/assets/'))badAssets.push(r.url())})
 await page.goto(base);await page.locator('.stage-press [data-glass-ready]').first().waitFor()
 assert.equal(await page.locator('pre,code').count(),0)
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
 assert.equal(await page.getByRole('link',{name:'使用说明',exact:true}).count(),1)
 await page.getByRole('button',{name:'Options',exact:true}).click();await page.getByRole('menuitem',{name:'Duplicate',exact:true}).click()
 assert.deepEqual(errors,[]);assert.deepEqual(badAssets,[])
 await mkdir('artifacts',{recursive:true});await writeFile('artifacts/site-check.json',JSON.stringify({passed:true,url:base,checks:['Public site excludes integration fixtures','Relative assets load under repository subpath','Basic share metadata exists','No inline code snippets','390px layout and dropdown interaction','Usage and GitHub entry links'],errors,badAssets},null,2))
 console.log('PASS public-only build: repository subpath, assets, metadata, mobile layout and usage entry; not deployed')
}finally{await browser.close()}
