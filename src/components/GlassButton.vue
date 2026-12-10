<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue'
import GlassLayer from './GlassLayer.vue'
import type { GlassMaterial } from '../core/layer'
const props = withDefaults(defineProps<{
  material?: GlassMaterial; size?: 'sm' | 'md' | 'lg' | 'xl'; tint?: number; pull?: boolean
  disabled?: boolean; type?: 'button' | 'submit' | 'reset'
  action?: (event: MouseEvent) => unknown
}>(), { material: 'clear', size: 'md', pull: true, type: 'button' })
const emit = defineEmits<{ click: [event: MouseEvent]; error: [error: unknown] }>()
const pending = ref(false)
let alive = true
onBeforeUnmount(() => { alive = false })
async function run(event: MouseEvent) {
  if (props.disabled || pending.value) return
  emit('click', event)
  if (!props.action) return
  pending.value = true
  try { await props.action(event) } catch (error) { if (alive) emit('error', error) }
  finally { if (alive) pending.value = false }
}
</script>
<template>
  <button data-glass-host="" class="vetra-button" :class="[`vetra-${size}`, `vetra-${material}`]" :type="type" :disabled="disabled || pending" :aria-busy="pending || undefined" @click="run">
    <GlassLayer :material="material" :tint="tint" :pull="pull" />
    <slot name="icon-start" /><slot /><slot name="icon-end" />
  </button>
</template>
