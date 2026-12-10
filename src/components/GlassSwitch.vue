<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { switchBehavior, createSwitchState } from '../core/controls/switch'
import { useControlCanvas } from '../useControlCanvas'
import { useFormReset } from '../useFormReset'
const model = defineModel<boolean>({ default: false })
const props = withDefaults(defineProps<{
  label: string; description?: string; theme?: 'light'|'dark'; color?: string
  size?: 'sm'|'md'|'lg'; labelSide?: 'left'|'right'; disabled?: boolean; name?: string; required?: boolean
  lensScale?: number; refraction?: number; knobBounce?: number
}>(), { size:'md', labelSide:'right', lensScale:1.55, refraction:26, knobBounce:0.3 })
const emit = defineEmits<{ change: [value:boolean] }>()
const id = useId(), canvas = ref<HTMLCanvasElement>(), input = ref<HTMLInputElement>(), control = ref<HTMLButtonElement>()
const initial = model.value, state = createSwitchState(model.value)
const setOn = (value:boolean) => { if (props.disabled) return; model.value = value; emit('change',value) }
const behavior = computed(() => switchBehavior({ ...props, on:model.value, disabled:props.disabled, setOn },state))
const { ready, invalidate } = useControlCanvas(canvas, () => behavior.value.spec)
function pointer(event: PointerEvent, phase:'down'|'move'|'up') {
  if (props.disabled) return
  const fn = phase === 'down' ? behavior.value.onPointerDown : phase === 'move' ? behavior.value.onPointerMove : behavior.value.onPointerUp
  fn(event as Parameters<typeof fn>[0]); invalidate()
}
function click() {
  if (state.pointerToggled.current) { state.pointerToggled.current = false; return }
  setOn(!model.value)
}
watch(() => props.disabled, disabled => { if (disabled) { state.drag.current = null; state.sim.current.pressed = false; state.sim.current.dragPos = null; state.pointerToggled.current = false; invalidate() } })
useFormReset(input, () => { model.value = initial })
</script>
<template>
  <div class="vetra-control-label vetra-switch" :class="{ 'vetra-label-left': labelSide === 'left' }" :data-theme="theme">
    <button ref="control" :id="id" type="button" role="switch" :aria-label="label" :aria-checked="model" :aria-describedby="description ? `${id}-description` : undefined" :disabled="disabled" class="vetra-switch-control" :class="{ 'vetra-control-ready':ready }" :style="{ width:`${behavior.w}px`,height:`${behavior.h}px`, '--vetra-control-color':color }" @click="click" @pointerdown="pointer($event,'down')" @pointermove="pointer($event,'move')" @pointerup="pointer($event,'up')" @pointercancel="pointer($event,'up')">
      <span class="vetra-switch-fallback" :class="{ checked:model }"><span /></span>
      <canvas ref="canvas" aria-hidden="true" class="vetra-control-canvas" :style="{ left:`${-60*behavior.unit}px`,top:`${-50*behavior.unit}px`,width:`${behavior.spec.width}px`,height:`${behavior.spec.height}px` }" />
    </button>
    <label :for="id"><span>{{ label }}</span><small v-if="description" :id="`${id}-description`">{{ description }}</small></label>
    <input ref="input" class="vetra-sr-only" type="checkbox" tabindex="-1" aria-hidden="true" :name="name" :checked="model" :disabled="disabled" :required="required" @change="setOn(($event.target as HTMLInputElement).checked)" @invalid.prevent="control?.focus()" />
  </div>
</template>
