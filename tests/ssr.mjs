import assert from 'node:assert/strict'
import { createSSRApp, h } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { GlassButton, GlassActionButton, GlassTabs, GlassBadge, GlassCard, GlassSlideToConfirm, GlassSlider, GlassSwitch, GlassCheckbox, GlassSelect,GlassButtonGroup,GlassButtonGroupItem,GlassDropdownMenu,GlassPopover,GlassMenu,GlassSearch,GlassInput,GlassInputError,GlassDialog,GlassAccordion,GlassDateReel,GlassToaster,createGlassToaster } from '../dist/index.js'
let remoteCalls=0
async function render(value) {
  return renderToString(createSSRApp({ render: () => h('main', [
    h(GlassInput,{modelValue:value,name:'fourth-input'}),
    h(GlassInputError,{show:true},()=> 'Invalid'),
    h(GlassDialog,{modelValue:false,title:'Confirm'}),
    h(GlassAccordion,{items:[{value:'a',title:'A',content:'Content'}]}),
    h(GlassDateReel,{modelValue:'2026-12-11T14:30'}),
    h(GlassToaster,{toaster:createGlassToaster()}),
    h(GlassButton, { action: () => Promise.resolve() }, () => '保存'),
    h(GlassActionButton, { label: '发布', action: () => Promise.resolve() }),
    h(GlassTabs, { modelValue: value, options: [{value:'a',label:'A'},{value:'b',label:'B'}], label:'范围', name:'range' }),
    h(GlassCard, {}, () => h(GlassBadge, { text: '新功能' })),
    h(GlassSlideToConfirm,{label:'确认',confirm:()=>Promise.resolve()}),
    h(GlassSlider,{label:'数值',modelValue:4,min:3,max:9,step:.5}),
    h(GlassSwitch,{label:'开关',modelValue:true,name:'enabled'}),
    h(GlassCheckbox,{label:'勾选',modelValue:true,name:'checked'}),
    h(GlassSelect,{label:'选择',modelValue:value,options:[{value:'a',label:'A'},{value:'b',label:'B'}],name:'choice'}),
    h(GlassButtonGroup,{label:'工具'},()=>h(GlassButtonGroupItem,{reveal:'返回'},()=> '←')),
    h(GlassDropdownMenu,{label:'操作',items:[{id:'save',label:'保存'}]}),
    h(GlassPopover,{label:'提醒'},()=>h('button','明天')),
    h(GlassMenu,{label:'菜单',items:[{id:'copy',label:'复制'}]}),
    h(GlassSearch,{label:'搜索',modelValue:'glass',layers:[{value:'remote',label:'远端',search:async()=>{remoteCalls++;return[]}}]})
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
assert.match(a,/role="toolbar"/)
assert.equal(remoteCalls,0,'SSR must not start remote search work')
console.log('PASS SSR: all components including five new primitives, isolated models, no browser globals during render')
