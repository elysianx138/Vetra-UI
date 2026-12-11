import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({headless:true,...(process.platform === 'win32' ? {channel:'chrome'} : {}),args:['--enable-unsafe-swiftshader']})
try {
 for (const [browserLocale, expected, toggle, other] of [['en-US','Glass that moves with you.','Switch to Chinese','让玻璃，折射整个页面。'],['zh-CN','让玻璃，折射整个页面。','Switch to English','Glass that moves with you.']]) {
  const context = await browser.newContext({locale:browserLocale,viewport:{width:390,height:844}})
  const page = await context.newPage(), errors=[]
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('http://127.0.0.1:5182/')
  await page.getByRole('heading',{name:expected,exact:true}).waitFor(); await page.waitForTimeout(500)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth), true, browserLocale + ' ' + await page.evaluate(()=>document.documentElement.scrollWidth))
  await page.getByRole('button',{name:toggle}).click()
  await page.getByRole('heading',{name:other,exact:true}).waitFor()
  await page.reload(); await page.getByRole('heading',{name:other,exact:true}).waitFor()
  await page.goto('http://127.0.0.1:5182/#/guide')
  await page.locator('.code-example code').first().waitFor(); await page.waitForTimeout(500)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth), true, browserLocale + ' ' + await page.evaluate(()=>document.documentElement.scrollWidth))
  assert.deepEqual(errors,[])
  await context.close()
 }
 console.log('PASS language defaults, switching, persistence, guide and 390px layout')
} finally { await browser.close() }


