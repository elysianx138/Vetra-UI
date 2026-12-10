<script setup lang="ts">
import {ref,onMounted,onBeforeUnmount,watch,nextTick} from 'vue'
const props=withDefaults(defineProps<{word:string;shown:boolean;keep?:boolean}>(),{keep:false})
const text=ref<HTMLElement>(),mark=ref<HTMLElement>(),wide=ref<{word:number;icon:number}>()
let observer:ResizeObserver|undefined
function measure(){const a=text.value,b=mark.value;if(!a)return;const word=parseFloat(getComputedStyle(a).width),icon=b?parseFloat(getComputedStyle(b).width):0;if(word>0&&(icon>0||!b))wide.value={word,icon}}
onMounted(()=>{measure();observer=new ResizeObserver(measure);if(text.value)observer.observe(text.value);if(mark.value)observer.observe(mark.value)})
watch(()=>props.word,()=>void nextTick(measure))
onBeforeUnmount(()=>observer?.disconnect())
</script>
<template>
  <span v-if="keep" class="vetra-reveal-keep"><slot/><span class="vetra-reveal-word" :aria-hidden="!shown" :style="wide?{width:`calc(${wide.word}px * max(var(--glass-open, 0), ${shown?1:0}))`,opacity:`max(var(--glass-open, 0), ${shown?1:0})`}:{maxWidth:`calc(999px * max(var(--glass-open, 0), ${shown?1:0}))`,opacity:shown?1:0}"><span ref="text" class="vetra-reveal-measure">{{word}}</span></span></span>
  <span v-else class="vetra-reveal-replace" :style="{width:wide?`${shown?wide.word:wide.icon}px`:undefined}"><span class="vetra-reveal-face" :aria-hidden="!shown" :style="{opacity:shown?1:0,width:!wide&&!shown?'0':undefined}"><span ref="text" class="vetra-reveal-measure">{{word}}</span></span><span ref="mark" class="vetra-reveal-mark" :aria-hidden="shown" :style="{opacity:shown?0:1}"><slot/></span></span>
</template>
