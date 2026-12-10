import assert from 'node:assert/strict'
import { createSSRApp, h } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { GlassButton, GlassActionButton, GlassTabs, GlassBadge, GlassCard, GlassSlideToConfirm, GlassSlider, GlassSwitch, GlassCheckbox, GlassSelect } from '../dist/index.js'
async function render(value) {
  return renderToString(createSSRApp({ render: () => h('main', [
    h(GlassButton, { action: () => Promise.resolve() }, () => '保存'),
    h(GlassActionButton, { label: '发布', action: () => Promise.resolve() }),
    h(GlassTabs, { modelValue: value, options: [{value:'a',label:'A'},{value:'b',label:'B'}], label:'范围', name:'range' }),
    h(GlassCard, {}, () => h(GlassBadge, { text: '新功能' })),
    h(GlassSlideToConfirm,{label:'确认',confirm:()=>Promise.resolve()}),
    h(GlassSlider,{label:'数值',modelValue:4,min:3,max:9,step:.5}),
    h(GlassSwitch,{label:'开关',modelValue:true,name:'enabled'}),
    h(GlassCheckbox,{label:'勾选',modelValue:true,name:'checked'}),
    h(GlassSelect,{label:'选择',modelValue:value,options:[{value:'a',label:'A'},{value:'b',label:'B'}],name:'choice'})
  ]) }))
}
const [a, b] = await Promise.all([render('a'), render('b')])
assert.match(a, /aria-checked="true"/)
assert.match(a, /name="range" value="a"/)
assert.match(b, /name="range" value="b"/)
assert.match(a, /保存/)
assert.match(a, /新功能/)
assert.match(a, /data-state="idle"/)
assert.match(a,/role="combobox"/)
assert.match(a,/role="switch"/)
assert.match(a,/name="choice"/)
console.log('PASS SSR: all components including five new primitives, isolated models, no browser globals during render')
