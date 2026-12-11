import {execFileSync} from 'node:child_process'
import {readFile,writeFile,access} from 'node:fs/promises'
import assert from 'node:assert/strict'
const pnpm=process.env.npm_execpath
assert.ok(pnpm,'Run through pnpm build:site')
const env={...process.env,VETRA_SITE_BUILD:'1',VETRA_BASE_PATH:process.env.VETRA_BASE_PATH||'./'}
for(const args of[['exec','vue-tsc','--noEmit','-p','playground/tsconfig.json'],['exec','vite','build','--config','playground/vite.config.ts']])execFileSync(process.execPath,[pnpm,...args],{stdio:'inherit',env})
const path='playground-dist/index.html'
let html=await readFile(path,'utf8')
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const description='Native Vue 3 liquid glass components. 原生 Vue 液态玻璃，保留原版折射、形变与弹簧运动。'
const tags=[`<meta name="description" content="${description}">`,`<meta property="og:type" content="website">`,`<meta property="og:title" content="Vetra UI — Liquid glass for Vue 3">`,`<meta property="og:description" content="${description}">`,`<meta name="twitter:card" content="summary">`]
if(process.env.VETRA_PUBLIC_URL){const url=new URL(process.env.VETRA_PUBLIC_URL);assert.ok(['https:','http:'].includes(url.protocol));tags.push(`<link rel="canonical" href="${escape(url.href)}">`,`<meta property="og:url" content="${escape(url.href)}">`)}
html=html.replace('</head>',tags.join('')+'</head>')
await writeFile(path,html)
await writeFile('playground-dist/.nojekyll','')
for(const name of['validation.html','third-validation.html','fourth-validation.html']){
 let exists=false;try{await access('playground-dist/'+name);exists=true}catch{}
 assert.equal(exists,false,'Public site must not include integration fixtures')
}
console.log('PASS public site: relative base supported, social metadata added, validation fixtures excluded; no deployment performed')
