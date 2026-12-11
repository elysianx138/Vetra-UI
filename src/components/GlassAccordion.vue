<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch, useId, nextTick } from 'vue'
import GlassLayer from './GlassLayer.vue'
import GlassButton from './GlassButton.vue'
import { onGlassTempo, tempoOf, type GlassTempo } from '../core/engine'
import { bindPills,bindTiles,OPTICS,DARK,ROOM,SLACK,PILLS,TILES,STIFFNESS,DAMPING,TILES_QUICK } from '../core/accordion'
import type { GlassOptics } from '../core/layer'
export type GlassAccordionEntry={value:string;title:string;content?:string;disabled?:boolean}
const props=withDefaults(defineProps<{items:GlassAccordionEntry[];modelValue?:string[];defaultValue?:string[];multiple?:boolean;variant?:'pills'|'tiles';bounce?:boolean;quick?:boolean;tempo?:GlassTempo;controls?:boolean;collapsible?:boolean;keepMounted?:boolean;previousLabel?:string;nextLabel?:string;closeLabel?:string;tint?:number;blur?:number;optics?:GlassOptics}>(),{variant:'pills',quick:undefined,bounce:true,collapsible:true,previousLabel:'Previous',nextLabel:'Next',closeLabel:'Close',tint:.6,blur:10.25})
const emit=defineEmits<{'update:modelValue':[value:string[]]}>()
const own=ref(props.defaultValue??[]),root=ref<HTMLElement>(),id=useId()
const selected=computed(()=>props.modelValue??own.value)
const globalTempo=ref(tempoOf()),quick=computed(()=>props.quick??((props.tempo??globalTempo.value)==='quick'))
let focusFrame=0
function focusAfterPatch(work:()=>void){void nextTick(()=>{cancelAnimationFrame(focusFrame);focusFrame=requestAnimationFrame(()=>{focusFrame=requestAnimationFrame(()=>{focusFrame=0;work()})})})}
let releaseTempo:(()=>void)|undefined
const retained=ref(new Set(selected.value)),timers=new Map<string,ReturnType<typeof setTimeout>>()
watch(selected, values=>{for(const value of values){clearTimeout(timers.get(value));timers.delete(value);retained.value.add(value)}for(const value of retained.value){if(values.includes(value)||timers.has(value))continue;timers.set(value,setTimeout(()=>{retained.value.delete(value);timers.delete(value)},props.variant==='pills'?(quick.value?250:450):(quick.value?400:700))) }},{deep:true,flush:'sync'})
watch(selected,(values,before)=>{
 if(props.variant!=='pills'||!root.value)return
 const active=document.activeElement as HTMLElement|null
 if(!active||!root.value.contains(active))return
 const label=!!active.closest('[data-glass-accordion-heading]')
 const opened=values.find(value=>!before.includes(value)),closed=before.find(value=>!values.includes(value))
 if(opened&&label)focusAfterPatch(()=>{const hosts=root.value?.querySelectorAll<HTMLElement>('[data-glass-accordion-item]');const host=Array.from(hosts??[]).find(el=>el.dataset.glassAccordionItem===opened);host?.querySelector<HTMLElement>('[data-glass-accordion-panel]')?.focus({preventScroll:true})})
 else if(closed&&!values.length)focusAfterPatch(()=>{const hosts=root.value?.querySelectorAll<HTMLElement>('[data-glass-accordion-item]');const host=Array.from(hosts??[]).find(el=>el.dataset.glassAccordionItem===closed);host?.querySelector<HTMLElement>('[data-accordion-trigger]')?.focus({preventScroll:true})})
},{flush:'sync'})
function setValue(next:string[]){own.value=next;emit('update:modelValue',next)}
function close(){if(!props.collapsible)return;const last=selected.value[0];setValue([]);if(last&&props.variant==='pills')focusAfterPatch(()=>{const host=Array.from(root.value?.querySelectorAll<HTMLElement>('[data-glass-accordion-item]')??[]).find(el=>el.dataset.glassAccordionItem===last);host?.querySelector<HTMLElement>('[data-accordion-trigger]')?.focus({preventScroll:true})})}
function neighbor(offset:-1|1){let i=props.items.findIndex(item=>selected.value.includes(item.value));if(i<0)return;do{i+=offset}while(props.items[i]?.disabled);return props.items[i]}
function step(offset:-1|1){const to=neighbor(offset);if(to)setValue([to.value])}
const controlItems=computed(()=>[{label:props.previousLabel,disabled:!neighbor(-1),path:'m18 15-6-6-6 6',run:()=>step(-1)},{label:props.nextLabel,disabled:!neighbor(1),path:'m6 9 6 6 6-6',run:()=>step(1)},{label:props.closeLabel,disabled:!props.collapsible,path:'M18 6 6 18M6 6l12 12',run:close}])
const optics=computed(()=>({...OPTICS,...props.optics,dark:{...DARK,tint:props.tint,...(props.optics?.borderColor?{borderColor:props.optics.borderColor}:{}),...(props.optics?.borderAlpha!==undefined?{borderAlpha:props.optics.borderAlpha}:{}),...props.optics?.dark}}))
function toggle(item:GlassAccordionEntry){if(item.disabled)return;if(selected.value.includes(item.value)&&!props.collapsible&&selected.value.length===1)return;const next=selected.value.includes(item.value)?selected.value.filter(v=>v!==item.value):props.multiple?[...selected.value,item.value]:[item.value];setValue(next);if(props.variant==='pills'&&next.includes(item.value))focusAfterPatch(()=>{const host=Array.from(root.value?.querySelectorAll<HTMLElement>('[data-glass-accordion-item]')??[]).find(el=>el.dataset.glassAccordionItem===item.value);host?.querySelector<HTMLElement>('[data-glass-accordion-panel]')?.focus({preventScroll:true})})}
let dispose:(()=>void)|undefined
function start(){dispose?.();if(root.value)dispose=props.variant==='pills'?bindPills(root.value,()=>{},()=>quick.value):bindTiles(root.value,()=>({k:quick.value?TILES_QUICK.stiffness:STIFFNESS,c:quick.value?(props.bounce?TILES_QUICK.bounce:TILES_QUICK.flat):(props.bounce?DAMPING.bounce:DAMPING.flat)}))}
onMounted(()=>{globalTempo.value=tempoOf();releaseTempo=onGlassTempo(()=>globalTempo.value=tempoOf());start()});watch(()=>props.variant,start,{flush:'post'});onBeforeUnmount(()=>{dispose?.();releaseTempo?.();cancelAnimationFrame(focusFrame);for(const t of timers.values())clearTimeout(t)})
function key(event:KeyboardEvent){if(event.defaultPrevented||(event.target as HTMLElement).closest('[data-glass-accordion]')!==root.value)return;if(event.key==='Escape'&&props.variant==='pills'&&selected.value.length&&props.collapsible){event.preventDefault();close();return}const buttons=[...root.value!.querySelectorAll<HTMLButtonElement>('button[data-accordion-trigger]:not(:disabled)')];const at=buttons.indexOf(event.target as HTMLButtonElement);if(at<0)return;let next=at;if(event.key==='ArrowDown')next=(at+1)%buttons.length;else if(event.key==='ArrowUp')next=(at-1+buttons.length)%buttons.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=buttons.length-1;else return;event.preventDefault();buttons[next]?.focus()}
defineExpose({close,previous:()=>step(-1),next:()=>step(1),setValue})
</script>
<template><div ref="root" data-glass-accordion :class="['vetra-accordion',`vetra-accordion-${variant}`,{'is-quick':quick,'has-controls':controls||!!$slots.controls}]" :style="{'--glass-accordion-tint':`${Math.min(1,Math.max(0,tint))*100}%`,'--glass-accordion-blur':`${Math.max(0,blur)}px`}" @keydown="key">
 <slot name="controls" :open="selected.length>0" :previous="()=>step(-1)" :next="()=>step(1)" :close="close" :has-previous="!!neighbor(-1)" :has-next="!!neighbor(1)">
  <template v-if="controls&&variant==='pills'"><span v-for="(control,c) in controlItems" :key="c" class="vetra-accordion-control" :class="`vetra-accordion-control-${c}`" :data-shown="selected.length?'':undefined"><GlassButton data-glass-accordion-control :pull="false" :inert="!selected.length" :aria-label="control.label" :aria-disabled="control.disabled" @click="event=>{event.currentTarget&&(event.currentTarget as HTMLElement).focus({preventScroll:true});if(!control.disabled)control.run()}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path :d="control.path"/></svg></GlassButton></span></template>
 </slot>
 <div v-for="(item,i) in items" :key="item.value" data-glass-host :data-glass-accordion-item="item.value" :data-open="selected.includes(item.value)?'':undefined" :data-closed="!selected.includes(item.value)?'':undefined" :data-disabled="item.disabled?'':undefined" class="vetra-accordion-item">
  <GlassLayer :tint="tint" :blur="blur" :swell="false" :slack="variant==='pills'?ROOM:SLACK" :except="variant==='pills'?PILLS:TILES" :optics="optics" />
  <div v-if="variant==='pills'" data-glass-accordion-clip class="vetra-accordion-clip">
   <h3 data-glass-accordion-heading><button :id="`${id}-t-${i}`" data-accordion-trigger :disabled="item.disabled" :aria-expanded="selected.includes(item.value)" :aria-controls="`${id}-p-${i}`" @click="toggle(item)"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="width:28px;height:28px;flex-shrink:0"><circle cx="12" cy="12" r="10"/><path d="M8 12h8M12 8v8"/></svg>{{item.title}}</button></h3>
   <section :id="`${id}-p-${i}`" data-glass-accordion-panel :data-open="selected.includes(item.value)?'':undefined" :data-closed="!selected.includes(item.value)?'':undefined" :aria-labelledby="`${id}-t-${i}`" :aria-hidden="!selected.includes(item.value)" :inert="!selected.includes(item.value)" tabindex="-1"><div v-if="keepMounted||retained.has(item.value)" class="vetra-accordion-content"><slot :item="item">{{item.content}}</slot></div></section>
  </div>
  <template v-else><h3><button :id="`${id}-t-${i}`" data-accordion-trigger :disabled="item.disabled" :aria-expanded="selected.includes(item.value)" :aria-controls="`${id}-p-${i}`" @click="toggle(item)">{{item.title}}<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button></h3><section :id="`${id}-p-${i}`" data-glass-accordion-panel :data-closed="!selected.includes(item.value)?'':undefined" :aria-labelledby="`${id}-t-${i}`" :aria-hidden="!selected.includes(item.value)" :inert="!selected.includes(item.value)"><div v-if="keepMounted||retained.has(item.value)" class="vetra-accordion-content"><slot :item="item">{{item.content}}</slot></div></section></template>
 </div>
</div></template>
