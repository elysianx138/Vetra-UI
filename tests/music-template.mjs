import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const base = process.env.VETRA_URL || 'http://127.0.0.1:5182/'
const browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { channel: 'chrome' } : {}), args: ['--enable-unsafe-swiftshader'] })
try {
  for (const mode of ['desktop', 'touch', 'reduced-motion', 'no-webgl']) {
    const context = await browser.newContext({ viewport: mode === 'touch' ? { width:390,height:844 } : { width:1200,height:850 }, hasTouch: mode === 'touch', reducedMotion: mode === 'reduced-motion' ? 'reduce' : 'no-preference' })
    await context.addInitScript(mode => {
      localStorage.setItem('vetra-ui-locale','zh-CN')
      window.waterDraws=0
      window.objectUrls=new Set()
      const create=URL.createObjectURL, revoke=URL.revokeObjectURL
      URL.createObjectURL=function(blob){const url=create.call(this,blob);window.objectUrls.add(url);return url}
      URL.revokeObjectURL=function(url){window.objectUrls.delete(url);revoke.call(this,url)}
      const get=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(kind,...args){return mode==='no-webgl' && /webgl/.test(kind)?null:get.call(this,kind,...args)}
      const draw=WebGL2RenderingContext.prototype.drawArrays
      WebGL2RenderingContext.prototype.drawArrays=function(...args){if(this.canvas.classList?.contains('water'))window.waterDraws++;return draw.apply(this,args)}
    }, mode)
    const page=await context.newPage(), errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)})
    await page.goto(base+'#/templates')
    await page.locator('.application-card').click()
    await page.locator('.modes').waitFor()
    await page.getByRole('button',{name:'播放',exact:true}).click()
    await page.waitForFunction(()=>document.querySelector('audio').currentTime>.2)
    await page.getByRole('button',{name:'暂停',exact:true}).click()
    await page.getByRole('slider',{name:'播放进度'}).press('ArrowRight')
    assert.ok(await page.locator('audio').evaluate(a=>a.currentTime>0))
    await page.getByRole('slider',{name:'音量',exact:true}).press('Home')
    assert.equal(await page.locator('audio').evaluate(a=>a.volume),0)
    await page.getByRole('radio',{name:'单曲',exact:true}).click()
    assert.ok(await page.locator('audio').evaluate(a=>a.loop))
    await page.getByRole('radio',{name:'随机',exact:true}).click()
    const next=await page.locator('.queue button span').first().textContent()
    await page.getByRole('button',{name:'下一首',exact:true}).click()
    assert.equal(await page.locator('.info h1').textContent(),next)
    await page.locator('input[type=file]').setInputFiles('playground/music/1.mp3')
    await page.waitForFunction(()=>document.querySelector('audio').currentSrc.startsWith('blob:'))
    await page.getByRole('button',{name:'暂停',exact:true}).click()
    assert.equal(await page.evaluate(()=>window.objectUrls.size),1)
    assert.equal(await page.locator('[role=switch]').count(),0)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(mode==='desktop') {
      const box=await page.locator('.panel').boundingBox()
      await page.mouse.move(box.x+20,box.y+box.height-40)
      await page.mouse.move(box.x+box.width-20,box.y+box.height-40,{steps:15})
      await page.waitForTimeout(200)
      assert.ok(await page.evaluate(()=>window.waterDraws>2))
    }
    await page.mouse.move(0,0)
    await page.waitForTimeout(3500)
    const draws=await page.evaluate(()=>window.waterDraws)
    await page.waitForTimeout(200)
    assert.equal(await page.evaluate(()=>window.waterDraws),draws,'water must stop drawing at rest')
    if(mode==='touch'){
      await page.locator('.mobile-toggle').click()
      await page.locator('.site-sidebar a[href="#/templates"]').click()
    }else await page.locator('header a[href="#/templates"]').click()
    await page.locator('audio').waitFor({state:'detached'})
    assert.equal(await page.evaluate(()=>window.objectUrls.size),0)
    assert.deepEqual(errors,[])
    console.log('PASS music template',mode)
    await context.close()
  }
} finally { await browser.close() }
