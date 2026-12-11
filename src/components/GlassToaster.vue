<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import GlassToast from './GlassToast.vue'
import GlassToastHead from './GlassToastHead.vue'
import { registerToastStand } from '../toaster'
import type { GlassToasterController } from '../toaster'
const props=withDefaults(defineProps<{toaster:GlassToasterController;side?:'top'|'bottom';align?:'start'|'center'|'end';expanded?:boolean;gather?:boolean;offset?:number;label?:string;clearLabel?:string;lessLabel?:string;dismissLabel?:string;maxVisible?:number;shortcut?:string|false}>(),{side:'top',align:'end',gather:true,offset:16,label:'Notifications',clearLabel:'Clear',lessLabel:'Show less',maxVisible:3,shortcut:'F6'})
const emit=defineEmits<{error:[error:unknown]}>()
const region=ref<HTMLElement>()
let shortcutFocus:HTMLElement|null=null
const ready=ref(false),listed=ref(false),hovered=ref(false),focused=ref(false),hidden=ref(false)
const paused=computed(()=>hovered.value||focused.value||hidden.value)
const heights=ref<Record<string,number>>({})

const open=computed(()=>props.expanded||(listed.value&&items.value.length>1))
const items=computed(()=>props.toaster.items.value.slice(0,Math.max(0,props.maxVisible)))
const total=computed(()=>items.value.reduce((sum,t)=>sum+(heights.value[t.id]??68),0))
function offsetOf(i:number){return items.value.slice(0,i).reduce((sum,t)=>sum+(heights.value[t.id]??68),0)}
let releaseStand:(()=>void)|undefined
function focusOut(event:FocusEvent){const target=event.relatedTarget;if(!(target instanceof Node)||!(event.currentTarget as HTMLElement).contains(target))focused.value=false}
function keyboard(event:KeyboardEvent){if(event.defaultPrevented)return;if(props.shortcut&&event.key===props.shortcut&&items.value.length){event.preventDefault();if(region.value?.contains(document.activeElement)){shortcutFocus?.focus();return}shortcutFocus=document.activeElement as HTMLElement;listed.value=true;void nextTick(()=>region.value?.querySelector<HTMLElement>('button')?.focus())}else if(event.key==='Escape'&&region.value?.contains(event.target as Node)){listed.value=false;shortcutFocus?.focus();event.preventDefault()}}
function visibility(){hidden.value=document.hidden}
onMounted(()=>{ready.value=true;visibility();document.addEventListener('visibilitychange',visibility);document.addEventListener('keydown',keyboard);releaseStand=registerToastStand(props.toaster,()=>`${props.side} ${props.align}`)})
onBeforeUnmount(()=>{ready.value=false;releaseStand?.();document.removeEventListener('visibilitychange',visibility);document.removeEventListener('keydown',keyboard)})
watch(items,list=>{const ids=new Set(list.map(t=>t.id));for(const id of Object.keys(heights.value))if(!ids.has(id))delete heights.value[id];if(list.length<2)listed.value=false;if(!list.length)focused.value=false})
function beforeLeave(el:Element){const node=el as HTMLElement;node.style.setProperty('--toast-leave-scale',String((parseFloat(getComputedStyle(node).scale)||1)*1.03));node.style.setProperty('--toast-held-y',getComputedStyle(node).translate)}
</script>
<template><Teleport v-if="ready" to="body"><section ref="region" data-glass-skip class="vetra-toaster" :class="[`vetra-toaster-${side}`,`vetra-toaster-${align}`]" :style="{[side]:`${offset}px`,height:`${open?total+Math.max(0,items.length-1)*10+(items.length>1?54:0):(heights[items[0]?.id??'']??68)}px`}" :aria-label="label" @pointerenter="hovered=true" @pointerleave="hovered=false" @focusin="focused=true;listed=true" @focusout="focusOut">
 <GlassToastHead v-if="open&&items.length>1" :label="label" :less-label="lessLabel" :clear-label="clearLabel" :side="side" :expanded="expanded" @less="listed=false" @clear="toaster.dismiss()"/>
 <TransitionGroup name="vetra-toast" @before-leave="beforeLeave"><GlassToast v-for="(item,i) in items" :key="item.id" :item="item" :index="i" :count="items.length" :open="open" :side="side" :offset="offsetOf(i)" :total="total" :front-height="heights[items[0]?.id??'']??68" :gather="gather" :paused="paused" :dismiss-label="dismissLabel" @height="heights[item.id]=$event" @dismiss="toaster.dismiss(item.id)" @expand="listed=true" @error="emit('error',$event)" /></TransitionGroup>
</section></Teleport></template>
