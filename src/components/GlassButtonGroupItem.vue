<script setup lang="ts">
import {ref,inject,computed,onBeforeUnmount} from 'vue'
import {buttonGroupKey} from '../buttonGroupContext'
import {followGlass} from '../core/layer'
import GlassReveal from './GlassReveal.vue'
import GlassAutoSwap from '../GlassAutoSwap'
const props=withDefaults(defineProps<{disabled?:boolean;reveal?:string;label?:string;type?:'button'|'submit'|'reset'}>(),{type:'button'})
const emit=defineEmits<{click:[event:MouseEvent]}>(),group=inject(buttonGroupKey,undefined),element=ref<HTMLButtonElement>(),shown=ref(false)
const disabled=computed(()=>props.disabled||group?.disabled.value||false),size=computed(()=>group?.size.value??'md')
let timer:ReturnType<typeof setTimeout>|undefined
function turn(next:boolean,after=0){clearTimeout(timer);const go=()=>{shown.value=next;if(element.value)followGlass(group?.root.value??element.value)};if(after)timer=setTimeout(go,after);else go()}
function click(event:MouseEvent){if(disabled.value){event.preventDefault();return}emit('click',event)}
onBeforeUnmount(()=>clearTimeout(timer))
</script>
<template><button ref="element" :type="type" data-vetra-toolbar-item="" :tabindex="group?-1:0" :aria-disabled="disabled||undefined" :aria-label="label??reveal" class="vetra-group-item" :class="[`vetra-group-item-${size}`,{'vetra-group-revealing':reveal!==undefined}]" :style="reveal!==undefined?{'--glass-gap':size==='sm'?'6px':'8px',paddingInline:`calc(${size==='sm'?12:size==='md'?14:18}px * max(var(--glass-open, 0), ${shown?1:0}))`}:undefined" @click="click" @pointerenter="reveal!==undefined&&turn(true)" @pointerleave="reveal!==undefined&&turn(false,$event.pointerType==='touch'?1200:0)" @focus="reveal!==undefined&&element?.matches(':focus-visible')&&turn(true)" @blur="reveal!==undefined&&turn(false)"><GlassReveal v-if="reveal!==undefined" :word="reveal" :shown="shown" keep><slot/></GlassReveal><GlassAutoSwap v-else><slot/></GlassAutoSwap></button></template>
