<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount, onMounted, nextTick } from 'vue'
import GlassLayer from './GlassLayer.vue'
import type { GlassMaterial } from '../core/layer'
import { sweepFrom, sweepPage, type SweepFrom, type SWEEP } from '../core/glass-sweep'
const props = withDefaults(defineProps<{
  label: string; action: () => unknown; pendingLabel?: string; successLabel?: string; errorLabel?: string
  material?: GlassMaterial; size?: 'sm' | 'md' | 'lg'; tint?: number; disabled?: boolean
  resetAfter?: number; resetKey?: unknown
  sweep?: boolean | { change?: () => unknown; from?: SweepFrom; colors?: readonly string[] | null; tune?: Partial<typeof SWEEP> }
}>(), { material: 'clear', size: 'md', resetAfter: 0 })
const emit = defineEmits<{ success: []; error: [error: unknown] }>()
const state = ref<'idle'|'pending'|'success'>('idle')
const failed = ref(false), touched = ref(false), landed = ref(0)
const sizer = ref<HTMLElement>(), labelWidth = ref<number>()
const sizes = { sm: { apart: 52, merged: 30, cap: 32 }, md: { apart: 65, merged: 36, cap: 40 }, lg: { apart: 78, merged: 42, cap: 48 } }
const size = computed(() => sizes[props.size])
const label = computed(() => state.value === 'pending' ? props.pendingLabel ?? props.label : state.value === 'success' ? props.successLabel ?? props.label : failed.value ? props.errorLabel ?? props.label : props.label)
const swollen = computed(() => Math.max(touched.value ? 0.25 + 0.01 * Math.max(0, Array.from(label.value).length - 1) : 0, touched.value ? 0.54 : 0) + 0.6)
let alive = true, runId = 0, timer: ReturnType<typeof setTimeout> | undefined, observer: ResizeObserver | undefined
onMounted(() => { observer = new ResizeObserver(() => { labelWidth.value = sizer.value?.offsetWidth }); if (sizer.value) observer.observe(sizer.value) })
onBeforeUnmount(() => { alive = false; runId++; clearTimeout(timer); observer?.disconnect() })
watch(() => props.resetKey, () => { runId++; clearTimeout(timer); state.value = 'idle'; failed.value = false })
watch(state, value => { clearTimeout(timer); if (value === 'success' && props.resetAfter) timer = setTimeout(() => { state.value = 'idle' }, props.resetAfter) })
function run(event: MouseEvent) {
  if (state.value !== 'idle' || props.disabled) return
  const id = ++runId, current = () => alive && id === runId
  touched.value = true; failed.value = false; state.value = 'pending'
  const work = new Promise<unknown>(resolve => resolve(props.action()))
  const land = () => { if (!current()) return; state.value = 'success'; landed.value++; emit('success') }
  const fail = (error: unknown) => { if (!current()) return; state.value = 'idle'; failed.value = true; emit('error', error) }
  if (!props.sweep) { work.then(land, fail); return }
  const turn = typeof props.sweep === 'object' ? props.sweep : {}
  const change = async () => { if (!current()) return; land(); await turn.change?.(); await nextTick() }
  const from = sweepFrom(event.currentTarget as HTMLButtonElement, turn.from)
  if (props.material === 'clear') from.under = null
  if (sweepPage({ ...from, colors: turn.colors, tune: turn.tune, work, change })) work.catch(fail)
  else work.then(change, fail).catch(fail)
}
</script>
<template>
  <button type="button" data-glass-host="" data-glass-tempo="quick" :data-state="state" class="vetra-button vetra-action" :class="[`vetra-${props.size}`, `vetra-${material}`]" :disabled="disabled" :aria-busy="state === 'pending'" :aria-disabled="state !== 'idle' || undefined" :style="{ paddingRight: `${size.merged}px` }" @click="run">
    <GlassLayer :material="material" :tint="tint" :droplet="state === 'idle' ? 'apart' : 'merged'" :pulse="landed" :pulse-hold="swollen" />
    <span aria-hidden="true" class="vetra-action-label" :style="{ width: labelWidth == null ? undefined : `${labelWidth}px` }">
      <span ref="sizer" class="vetra-action-sizer">{{ label }}</span>
      <span :key="`${state}-${failed}`"><span v-for="(char,i) in Array.from(label)" :key="i" :data-glass-letter="touched ? '' : undefined" :style="{ '--glass-c': i }">{{ char }}</span></span>
    </span>
    <span aria-hidden="true" class="vetra-action-spacer" :style="{ width: `${state === 'idle' ? size.apart - size.merged : 0}px` }" />
    <span v-if="state === 'idle'" data-glass-fallback="" class="vetra-action-divider" :style="{ right: `${size.cap}px` }" />
    <span aria-hidden="true" data-glass-drop="" class="vetra-action-drop" :style="{ width: `${size.cap}px`, height: `${size.cap}px`, translate: state === 'idle' ? undefined : '-3px' }">
      <span :key="state" :data-glass-in="touched ? '' : undefined">
        <svg v-if="state === 'pending'" viewBox="0 0 24 24" data-glass-spin=""><path d="M21 12a9 9 0 1 1-6.22-8.56" /></svg>
        <svg v-else-if="state === 'success'" viewBox="0 0 24 24"><path data-glass-draw="" d="M4.5 12.75l6 6 9-13.5" /></svg>
        <slot v-else name="icon"><svg viewBox="0 0 24 24"><path d="M4 12h14m-7-7 7 7-7 7" /></svg></slot>
      </span>
    </span>
    <span class="vetra-sr-only">{{ props.label }}</span><span class="vetra-sr-only" role="status">{{ state === 'pending' ? pendingLabel : state === 'success' ? successLabel : failed ? errorLabel : '' }}</span>
  </button>
</template>
