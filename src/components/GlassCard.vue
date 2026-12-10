<script setup lang="ts">
import { computed } from 'vue'
import GlassLayer from './GlassLayer.vue'
import type { GlassMaterial, GlassOptics } from '../core/layer'
const props = withDefaults(defineProps<{ material?: GlassMaterial; tint?: number; blur?: number; live?: boolean; optics?: GlassOptics }>(), { material: 'clear', blur: 3, live: false })
const optics = computed<GlassOptics>(() => ({
  bendMode: 'radial', borderColor: '#000000', borderAlpha: 0, borderWidth: 0.95,
  outlineColor: '#000000', outlineAlpha: 0, outlineWidth: 0.1,
  frostMix: 1, frostEdge: 1, saturation: 1.5, refraction: 1, bendDepth: 0.7, bendCurve: 12,
  dispersion: 0, magnify: 0, light: 0, cursorLight: false, shadow: 0, ...props.optics,
  dark: { tintColor: '#282828', tint: props.tint ?? 0.62, borderColor: props.optics?.borderColor ?? '#ffffff', borderAlpha: props.optics?.borderAlpha ?? 0.45, outlineColor: props.optics?.outlineColor ?? '#000000', outlineAlpha: props.optics?.outlineAlpha ?? 0.17, ...props.optics?.dark }
}))
</script>
<template><div data-glass-host="" class="vetra-card" :class="`vetra-${material}`" :style="{ '--vetra-card-tint': tint ?? 0.85, '--vetra-card-blur': `${blur}px` }"><GlassLayer :material="material" :tint="tint ?? 0.85" :blur="blur" :live="live" :swell="false" :optics="optics" /><span aria-hidden="true" class="vetra-card-shadow" /><slot /></div></template>
