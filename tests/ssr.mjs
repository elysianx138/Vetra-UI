import assert from 'node:assert/strict'
import { createSSRApp, h } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { GlassButton, GlassActionButton, GlassTabs, GlassBadge, GlassCard } from '../dist/index.js'
async function render(value) {
  return renderToString(createSSRApp({ render: () => h('main', [
    h(GlassButton, { action: () => Promise.resolve() }, () => '保存'),
    h(GlassActionButton, { label: '发布', action: () => Promise.resolve() }),
    h(GlassTabs, { modelValue: value, options: [{value:'a',label:'A'},{value:'b',label:'B'}], label:'范围', name:'range' }),
    h(GlassCard, {}, () => h(GlassBadge, { text: '新功能' }))
  ]) }))
}
const [a, b] = await Promise.all([render('a'), render('b')])
assert.match(a, /aria-checked="true"/)
assert.match(a, /name="range" value="a"/)
assert.match(b, /name="range" value="b"/)
assert.match(a, /保存/)
assert.match(a, /新功能/)
assert.match(a, /data-state="idle"/)
console.log('PASS SSR: all first-release components, isolated models, no browser globals during render')
