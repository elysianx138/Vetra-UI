<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue'
defineProps<{ code: string; title?: string }>()
const status = ref('复制代码')
let alive = true
let timer: ReturnType<typeof setTimeout> | undefined
async function copy(code: string) {
  try { await navigator.clipboard.writeText(code); status.value = '已复制' }
  catch { status.value = '请选中代码手动复制' }
  if (!alive) return
  clearTimeout(timer); timer = setTimeout(() => { status.value = '复制代码' }, 3000)
}
onBeforeUnmount(() => { alive = false; clearTimeout(timer) })
</script>
<template><div class="code-example"><div class="code-toolbar"><span>{{ title || 'Vue · App.vue' }}</span><button type="button" @click="copy(code)">{{ status }}</button><span class="sr-only" role="status">{{ status }}</span></div><pre tabindex="0"><code>{{ code }}</code></pre></div></template>
