<script setup lang="ts">
import { useId } from 'vue'
import GlassLens from './GlassLens.vue'
const value = defineModel<string | null>({ required: true })
const props = withDefaults(defineProps<{
  options: readonly { value: string; label: string; disabled?: boolean }[]
  label: string; name?: string; orientation?: 'horizontal'|'vertical'; size?: 'sm'|'md'|'lg'; disabled?: boolean
}>(), { orientation: 'horizontal', size: 'md' })
const id = useId()
function choose(next: string) { if (!props.disabled && !props.options.find(o => o.value === next)?.disabled) value.value = next }
function keydown(event: KeyboardEvent) {
  const keys = props.orientation === 'vertical' ? ['ArrowUp','ArrowDown'] : ['ArrowLeft','ArrowRight']
  if (![...keys, 'Home', 'End'].includes(event.key) || props.disabled) return
  const options = props.options.filter(o => !o.disabled)
  if (!options.length) return
  event.preventDefault()
  const index = options.findIndex(o => o.value === value.value)
  const rtl = getComputedStyle(event.currentTarget as HTMLElement).direction === 'rtl' && props.orientation === 'horizontal'
  const delta = (event.key === keys[0] ? -1 : 1) * (rtl ? -1 : 1)
  const next = event.key === 'Home' ? options[0] : event.key === 'End' ? options[options.length - 1] : options[(index + delta + options.length) % options.length]
  choose(next.value)
  const root = event.currentTarget as HTMLElement
  root.querySelectorAll<HTMLButtonElement>('[role=radio]').forEach(el => { if (el.dataset.value === next.value) el.focus() })
}
</script>
<template>
  <div data-glass-host="" class="vetra-tabs" :class="[`vetra-tabs-${size}`]" role="radiogroup" :aria-label="label" :aria-orientation="orientation" :aria-disabled="disabled || undefined" @keydown="keydown">
    <GlassLens :value="value" :orientation="orientation" :disabled="disabled" />
    <button v-for="option in options" :key="option.value" :id="`${id}-${option.value}`" type="button" role="radio" :data-value="option.value" :aria-checked="value === option.value" :disabled="disabled || option.disabled" :tabindex="value === option.value || (!options.some(o => o.value === value) && option === options.find(o => !o.disabled)) ? 0 : -1" @click="choose(option.value)">
      <span v-if="value === option.value" aria-hidden="true" data-glass-highlight="" /><span class="vetra-tab-label"><slot name="option" :option="option">{{ option.label }}</slot></span>
    </button>
    <input v-if="name" type="hidden" :name="name" :value="value ?? ''" :disabled="disabled" />
  </div>
</template>
