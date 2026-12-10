<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { mountLayer, type GlassLayerProps } from '../core/layer'
const props = withDefaults(defineProps<GlassLayerProps>(), {
  material: 'clear', droplet: 'none', tint: 0.6, blur: 0,
  live: false, slack: 0, disabled: false, swell: true, pull: true,
})
const canvas = ref<HTMLCanvasElement>()
let controller: ReturnType<typeof mountLayer> | undefined
const start = () => { controller?.dispose(); if (canvas.value) controller = mountLayer(canvas.value, () => props) }
onMounted(start)
watch(() => [props.material, props.backdrop, props.live, props.slack, props.except, props.trigger, props.disabled, props.swell, props.pull], start, { deep: true, flush: 'post' })
watch(() => [props.droplet, props.tint, props.blur, props.optics, props.restHeight, props.pulse, props.pulseHold], () => controller?.update(), { deep: true, flush: 'post' })
onBeforeUnmount(() => controller?.dispose())
</script>
<template><canvas ref="canvas" aria-hidden="true" style="position:absolute;z-index:-1;max-width:none;pointer-events:none;width:0;height:0" /></template>
