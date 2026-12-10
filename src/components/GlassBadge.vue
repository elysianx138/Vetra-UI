<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { mountBadge } from '../core/badge'
const props = withDefaults(defineProps<{ text: string; dotColor?: string; speed?: number; tint?: number }>(), { speed: 0.4, tint: 0.82 })
const canvas = ref<HTMLCanvasElement>()
let dispose: (() => void) | undefined
const start = () => { dispose?.(); if (canvas.value) dispose = mountBadge(canvas.value, props) }
onMounted(start)
watch(() => [props.text, props.dotColor, props.speed, props.tint], start, { flush: 'post' })
onBeforeUnmount(() => dispose?.())
</script>
<template>
  <span data-glass-host="" class="vetra-badge"><canvas ref="canvas" aria-hidden="true" style="position:absolute;max-width:none;pointer-events:none;width:0;height:0" /><span class="vetra-sr-only">{{ text }}</span><span data-glass-fallback="" class="vetra-badge-fallback" aria-hidden="true">{{ text }}</span></span>
</template>
