<script setup lang="ts">
import { ref,computed,onMounted,onBeforeUnmount,nextTick,watch } from 'vue'
import GlassButton from './GlassButton.vue'
import GlassReveal from './GlassReveal.vue'
import { HAZE,hazeLayers } from '../core/toast'
import { followGlass } from '../core/layer'
const props=defineProps<{label:string;lessLabel:string;clearLabel:string;side:'top'|'bottom';expanded:boolean}>()
const emit=defineEmits<{less:[];clear:[]}>()
const row=ref<HTMLElement>(),clearing=ref(false),cut=ref({left:0,right:0})
const haze=computed(()=>hazeLayers(10.25,cut.value))
function measure(){const b=row.value?.getBoundingClientRect();if(b)cut.value={left:Math.max(0,Math.ceil(HAZE.x-b.left)),right:Math.max(0,Math.ceil(HAZE.x-(document.documentElement.clientWidth-b.right)))}}
function follow(){if(row.value)followGlass(row.value)}
onMounted(()=>{measure();window.addEventListener('resize',measure);void nextTick(follow)})
onBeforeUnmount(()=>window.removeEventListener('resize',measure))
watch(clearing,()=>void nextTick(follow))
</script>
<template><header ref="row" class="vetra-toast-head" @transitionrun="follow"><span aria-hidden="true" class="vetra-toast-haze" :style="{top:`${-HAZE.top}px`,bottom:`${-HAZE.bottom}px`,left:`${cut.left-HAZE.x}px`,right:`${cut.right-HAZE.x}px`}"><span v-for="(layer,i) in haze" :key="i" :style="{backdropFilter:layer.blur,WebkitBackdropFilter:layer.blur,maskImage:layer.mask,WebkitMaskImage:layer.mask,maskComposite:'intersect',WebkitMaskComposite:'source-in'}"/></span><strong>{{label}}</strong><GlassButton v-if="!expanded" size="sm" :tint="1" :pull="false" :aria-label="lessLabel" @click="emit('less')"><GlassReveal :word="lessLabel" :shown="!clearing"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path :d="side==='top'?'M6 15l6-6 6 6':'M6 9l6 6 6-6'"/></svg></GlassReveal></GlassButton><GlassButton size="sm" :tint="1" :pull="false" :aria-label="clearLabel" @pointerenter="clearing=true" @pointerleave="clearing=false" @focus="clearing=true" @blur="clearing=false" @click="emit('clear')"><GlassReveal :word="clearLabel" :shown="clearing"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></GlassReveal></GlassButton></header></template>
