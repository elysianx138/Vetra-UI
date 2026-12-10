<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { mountLens, type GlassLensProps } from '../core/lens'
const props = defineProps<GlassLensProps>()
const canvas = ref<HTMLCanvasElement>()
let controller: ReturnType<typeof mountLens> | undefined
const start = () => { controller?.dispose(); if (canvas.value) controller = mountLens(canvas.value, props) }
onMounted(start)
watch(() => [props.disabled, props.orientation], start, { flush: 'post' })
watch(() => props.value, () => controller?.update(), { flush: 'post' })
onBeforeUnmount(() => controller?.dispose())
</script>
<template><canvas ref="canvas" aria-hidden="true" style="position:absolute;z-index:30;max-width:none;pointer-events:none;width:0;height:0" /></template>
