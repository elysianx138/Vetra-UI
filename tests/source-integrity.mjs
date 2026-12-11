import { readFile, readdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import ts from 'typescript'
const hash = text => createHash('sha256').update(text.replaceAll('\r\n','\n')).digest('hex')
const manifest = JSON.parse(await readFile(new URL('../UPSTREAM.json',import.meta.url),'utf8'))
for (const [name, expected] of Object.entries(manifest.unchanged)) {
  assert.equal(hash(await readFile(new URL('../src/core/'+name,import.meta.url),'utf8')),expected, name+' must match upstream')
}
for (const [name, item] of Object.entries(manifest.adapted)) {
  const source = (await readFile(new URL('../src/core/'+name,import.meta.url),'utf8')).replaceAll('\r\n','\n')
  const from = source.indexOf('    const canvas = canvasRef.current')
  // The original effect body ends immediately after returning its cleanup closure.
  const to = source.indexOf('\n    }\n',source.lastIndexOf('    return () => {')) + '\n    }\n'.length
  assert.equal(hash(source.slice(from,to)),item.effectBodySha256,name+' original motion body changed')
}
for (const [name,item] of Object.entries(manifest.blocks ?? {})) {
  const source=(await readFile(new URL('../src/core/'+name,import.meta.url),'utf8')).replaceAll('\r\n','\n')
  const from=source.indexOf(item.start)
  assert.equal(hash(source.slice(from,source.indexOf(item.end,from))),item.sha256,name+' original effect body changed')
}
function find(source,predicate){
  const file=ts.createSourceFile('source.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX)
  let text
  function visit(node){if(predicate(node)){text=node.getText(file);return}ts.forEachChild(node,visit)}
  visit(file);return text
}
for(const [name,item]of Object.entries(manifest.functions ?? {})){
  const source=await readFile(new URL('../src/core/'+name,import.meta.url),'utf8')
  assert.equal(hash(find(source,n=>ts.isFunctionDeclaration(n)&&n.name?.text===item.name)),item.sha256,name+' original controller changed')
}
for(const [name,item]of Object.entries(manifest.methods ?? {})){
  const source=await readFile(new URL('../src/core/'+name,import.meta.url),'utf8')
  for(const [method,expected]of Object.entries(item.hashes))assert.equal(hash(find(source,n=>ts.isMethodDeclaration(n)&&n.name.getText()===method)),expected,name+' '+method+' changed')
}
for(const [name,item]of Object.entries(manifest.variables ?? {})){
  const source=await readFile(new URL('../src/core/'+name,import.meta.url),'utf8'),file=ts.createSourceFile('source.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX)
  for(const [variable,expected]of Object.entries(item.hashes)){
    let value
    function visit(n){if(ts.isVariableDeclaration(n)&&n.name.getText()===variable)value=n.initializer.getText(file);else ts.forEachChild(n,visit)}
    visit(file);assert.equal(hash(value),expected,name+' '+variable+' changed')
  }
}
for(const [name,item] of Object.entries(manifest.fourthFunctions??{})){
 const source=await readFile(new URL('../src/core/'+name,import.meta.url),'utf8')
 for(const [method,expected] of Object.entries(item.hashes))assert.equal(hash(find(source,n=>ts.isFunctionDeclaration(n)&&n.name?.text===method).replace(/^export /,'')),expected,name+' '+method+' original function changed')
}
for(const [name,item] of Object.entries(manifest.fourthClasses??{})){
 const source=await readFile(new URL('../src/core/'+name,import.meta.url),'utf8')
 assert.equal(hash(find(source,n=>ts.isClassDeclaration(n)&&n.name?.text===item.name).replace(/^export /,'')),item.sha256,name+' original physics class changed')
}
async function check(directory) {
  for (const entry of await readdir(directory,{withFileTypes:true})) {
    const path = new URL(entry.name+(entry.isDirectory()?'/':''),directory)
    if (entry.isDirectory()) { await check(path); continue }
    if (!/\.(ts|vue|js)$/.test(entry.name)) continue
    const source = await readFile(path,'utf8')
    assert.doesNotMatch(source,/(?:from\s*|import\s*\()\s*['"](?:react(?:-dom)?|@ui-sdk\/react)(?:\/|['"])/,path.pathname+' imports React')
  }
}
await check(new URL('../src/',import.meta.url))
await check(new URL('../dist/',import.meta.url))
console.log('PASS upstream: unchanged engines/controls shaders; original layer/lens/badge/slide/popup logic and controls step/draw methods; no React imports')
