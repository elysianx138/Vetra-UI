import { readFile, readdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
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
console.log('PASS upstream: unchanged engines/sweep, original complete layer/lens/badge effect bodies, no React imports in source or distribution')
