import { mkdtemp, mkdir, writeFile, readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import assert from 'node:assert/strict'
const pnpm = process.env.npm_execpath
assert.ok(pnpm,'Run through pnpm test:package')
const run = (args, cwd = process.cwd()) => execFileSync(process.execPath,[pnpm,...args],{cwd,stdio:'inherit'})
run(['pack','--pack-destination','artifacts'])
const {version}=JSON.parse(await readFile('package.json','utf8'))
const archive = resolve(`artifacts/vetra-ui-${version}.tgz`)
const dir = await mkdtemp(join(tmpdir(),'vetra-consumer-'))
await writeFile(join(dir,'package.json'),JSON.stringify({name:'vetra-consumer-smoke',private:true,type:'module',dependencies:{'vetra-ui':`file:${archive.replaceAll('\\','/')}`,vue:'3.5.26'},devDependencies:{vite:'6.4.1','@vitejs/plugin-vue':'6.0.2','vue-tsc':'3.1.8',typescript:'5.9.3'}}))
await writeFile(join(dir,'pnpm-workspace.yaml'),'packages:\n  - .\n')
await writeFile(join(dir,'index.html'),'<div id="app"></div><script type="module" src="/main.ts"></script>')
await writeFile(join(dir,'vite.config.ts'),`import {defineConfig} from 'vite';import vue from '@vitejs/plugin-vue';export default defineConfig({plugins:[vue()]})`)
await writeFile(join(dir,'main.ts'),`import {createApp} from 'vue';import App from './App.vue';import 'vetra-ui/style.css';createApp(App).mount('#app')`)
await writeFile(join(dir,'App.vue'),`<script setup lang="ts">
import {ref} from 'vue'
import {GlassButton,GlassActionButton,GlassTabs,GlassCard,GlassBadge,GlassSlideToConfirm,GlassSlider,GlassSwitch,GlassCheckbox,GlassSelect} from 'vetra-ui'
const value=ref<string|null>('one')
const number=ref(4),checked=ref(false)
const save=async()=>{}
</script>
<template><GlassButton>保存</GlassButton><GlassActionButton label="发布" :action="save"/><GlassTabs v-model="value" :options="[{value:'one',label:'一'}]" label="选项"/><GlassCard><GlassBadge text="新"/></GlassCard><GlassSlideToConfirm label="确认" :confirm="save"/><GlassSlider v-model="number" label="数值" :min="3" :max="9" :step=".5"/><GlassSwitch v-model="checked" label="开关"/><GlassCheckbox v-model="checked" label="复选"/><GlassSelect v-model="value" label="选择" :options="[{value:'one',label:'一'}]"/></template>`)
await writeFile(join(dir,'tsconfig.json'),JSON.stringify({compilerOptions:{target:'ES2022',module:'ESNext',moduleResolution:'Bundler',strict:true,skipLibCheck:true,lib:['ES2022','DOM'],noEmit:true},include:['main.ts','App.vue']}))
run(['install','--ignore-scripts'],dir)
run(['exec','vue-tsc','--noEmit'],dir)
run(['exec','vite','build'],dir)
const installed = JSON.parse(await readFile(join(dir,'node_modules/vetra-ui/package.json'),'utf8'))
assert.equal(installed.peerDependencies.vue,'^3.5.0')
assert.equal(installed.dependencies,undefined)
const lock = await readFile(join(dir,'pnpm-lock.yaml'),'utf8')
assert.doesNotMatch(lock,/\breact(?:-dom)?@/)
await mkdir('artifacts',{recursive:true})
await writeFile('artifacts/package-check.json',JSON.stringify({passed:true,directory:dir,archive,checks:['Real tarball installed in independent temp project','Vue consumer type checks and production build','Distributed CSS resolved','No React in installed dependency graph']},null,2))
console.log('PASS standalone tarball consumer: install, types, production bundle, CSS and React-free dependencies')
