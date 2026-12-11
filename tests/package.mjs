import { mkdtemp, mkdir, writeFile, readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import assert from 'node:assert/strict'
const pnpm = process.env.npm_execpath
assert.ok(pnpm,'Run through pnpm test:package')
const run = (args, cwd = process.cwd()) => execFileSync(process.execPath,[pnpm,...args],{cwd,stdio:'inherit'})
if(!process.env.VETRA_SKIP_PACK)run(['pack','--pack-destination','artifacts'])
const vueVersion=process.env.VETRA_VUE_VERSION||'3.5.26'
const {version}=JSON.parse(await readFile('package.json','utf8'))
const archive = resolve(`artifacts/vetra-ui-${version}.tgz`)
const dir = await mkdtemp(join(tmpdir(),'vetra-consumer-'))
await writeFile(join(dir,'package.json'),JSON.stringify({name:'vetra-consumer-smoke',private:true,type:'module',dependencies:{'vetra-ui':`file:${archive.replaceAll('\\','/')}`,vue:vueVersion},devDependencies:{'@vue/server-renderer':vueVersion,vite:'6.4.1','@vitejs/plugin-vue':'6.0.2','vue-tsc':'3.1.8',typescript:'5.9.3'}}))
await writeFile(join(dir,'pnpm-workspace.yaml'),'packages:\n  - .\n')
await writeFile(join(dir,'index.html'),'<div id="app"></div><script type="module" src="/main.ts"></script>')
await writeFile(join(dir,'vite.config.ts'),`import {defineConfig} from 'vite';import vue from '@vitejs/plugin-vue';export default defineConfig({plugins:[vue()]})`)
await writeFile(join(dir,'main.ts'),`import {createApp} from 'vue';import App from './App.vue';import 'vetra-ui/style.css';createApp(App).mount('#app')`)
await writeFile(join(dir,'App.vue'),`<script setup lang="ts">
import {ref} from 'vue'
import {GlassButton,GlassActionButton,GlassTabs,GlassCard,GlassBadge,GlassSlideToConfirm,GlassSlider,GlassSwitch,GlassCheckbox,GlassSelect,GlassButtonGroup,GlassButtonGroupItem,GlassDropdownMenu,GlassPopover,GlassMenu,GlassSearch,GlassInput,GlassInputError,GlassDialog,GlassAccordion,GlassDateReel,GlassToaster,createGlassToaster} from 'vetra-ui'
const items=[{id:'save',label:'Save'}]
const layers=[{value:'local',label:'Local',items:[{value:'vue',label:'Vue'}]}]
const value=ref<string|null>('one')
const text=ref(''),opened=ref(false),expanded=ref<string[]>([]),date=ref('2026-12-11T09:00'),toaster=createGlassToaster()
const number=ref(4),checked=ref(false)
const save=async()=>{}
</script>
<template><GlassInput v-model="text" aria-label="Email"/><GlassInputError :show="false">Invalid</GlassInputError><GlassDialog v-model="opened" title="Confirm"/><GlassAccordion v-model="expanded" controls :items="[{value:'one',title:'One',content:'Content'}]"/><GlassDateReel v-model="date" :hour-cycle="24" :intro="false"/><GlassToaster :toaster="toaster"/><GlassButton>保存</GlassButton><GlassActionButton label="发布" :action="save"/><GlassTabs v-model="value" :options="[{value:'one',label:'一'}]" label="选项"/><GlassCard><GlassBadge text="新"/></GlassCard><GlassButtonGroup label="Tools"><GlassButtonGroupItem>Save</GlassButtonGroupItem></GlassButtonGroup><GlassDropdownMenu label="Actions" :items="items"/><GlassPopover label="Reminder"><template #default="{close}"><button @click="close()">Done</button></template></GlassPopover><GlassMenu label="Menu" :items="items"/><GlassSearch label="Search" :layers="layers"/><GlassSlideToConfirm label="确认" :confirm="save"/><GlassSlider v-model="number" label="数值" :min="3" :max="9" :step=".5"/><GlassSwitch v-model="checked" label="开关"/><GlassCheckbox v-model="checked" label="复选"/><GlassSelect v-model="value" label="选择" :options="[{value:'one',label:'一'}]"/></template>`)
await writeFile(join(dir,'tsconfig.json'),JSON.stringify({compilerOptions:{target:'ES2022',module:'ESNext',moduleResolution:'Bundler',strict:true,skipLibCheck:true,lib:['ES2022','DOM'],noEmit:true},include:['main.ts','App.vue']}))
run(['install','--ignore-scripts'],dir)
run(['exec','vue-tsc','--noEmit'],dir)
run(['exec','vite','build'],dir)
await writeFile(join(dir,'ssr.mjs'),`import {createSSRApp,h} from 'vue';import {renderToString} from '@vue/server-renderer';import {GlassButtonGroup,GlassButtonGroupItem,GlassDropdownMenu,GlassPopover,GlassMenu,GlassSearch,GlassInput,GlassInputError,GlassDialog,GlassAccordion,GlassDateReel,GlassToaster,createGlassToaster} from 'vetra-ui';import assert from 'node:assert/strict';let called=0;const app=createSSRApp({render:()=>h('main',[h(GlassButtonGroup,{label:'Tools'},()=>h(GlassButtonGroupItem,()=> 'Save')),h(GlassDropdownMenu,{label:'Actions',items:[{id:'save',label:'Save'}]}),h(GlassPopover,{label:'Popover'}),h(GlassMenu,{label:'Menu',items:[]}),h(GlassSearch,{label:'Search',modelValue:'Vue',layers:[{value:'remote',label:'Remote',search:async()=>{called++;return[]}}]})])});const html=await renderToString(app);assert.match(html,/role="toolbar"/);assert.match(html,/role="combobox"/);assert.equal(called,0);console.log('PASS package SSR with Vue ${vueVersion}')`)
execFileSync(process.execPath,['ssr.mjs'],{cwd:dir,stdio:'inherit'})
const installed = JSON.parse(await readFile(join(dir,'node_modules/vetra-ui/package.json'),'utf8'))
assert.equal(installed.peerDependencies.vue,'^3.5.0')
assert.equal(installed.dependencies,undefined)
const lock = await readFile(join(dir,'pnpm-lock.yaml'),'utf8')
assert.doesNotMatch(lock,/\breact(?:-dom)?@/)
await mkdir('artifacts',{recursive:true})
await writeFile(vueVersion==='3.5.26'?'artifacts/package-check.json':`artifacts/package-check-${vueVersion}.json`,JSON.stringify({passed:true,vueVersion,directory:dir,archive,checks:['Real tarball installed in independent temp project','Vue consumer type checks and production build','Distributed CSS resolved','No React in installed dependency graph']},null,2))
console.log('PASS standalone tarball consumer: install, types, production bundle, CSS and React-free dependencies')
