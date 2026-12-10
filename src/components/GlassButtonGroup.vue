<script setup lang="ts">
import {ref,computed,inject,provide,onMounted,useSlots,getCurrentInstance,Fragment} from 'vue'
import GlassLayer from './GlassLayer.vue'
import {buttonGroupKey} from '../buttonGroupContext'
import {popupKey} from '../popupContext'
import type {GlassMaterial} from '../core/layer'
import type {GlassTempo} from '../core/engine'
const props=withDefaults(defineProps<{label?:string;orientation?:'horizontal'|'vertical';size?:'sm'|'md'|'lg';material?:GlassMaterial;tint?:number;disabled?:boolean;loop?:boolean;tempo?:GlassTempo;separate?:boolean}>(),{orientation:'horizontal',size:'md',material:'tinted',loop:true,separate:false})
const popup=inject(popupKey,undefined),slots=useSlots(),self=getCurrentInstance()!.type
function separate(){const nested=(nodes:ReturnType<NonNullable<typeof slots.default>>):boolean=>nodes.some(node=>node.type===self||(node.type===Fragment&&Array.isArray(node.children)&&nested(node.children as typeof nodes)));return props.separate||nested(slots.default?.()??[])}
const parent=inject(buttonGroupKey,undefined),root=ref<HTMLElement>()
const disabled=computed(()=>props.disabled||parent?.disabled.value||false),vertical=computed(()=>props.orientation==='vertical'),size=computed(()=>props.size)
provide(buttonGroupKey,{size,vertical,disabled,root:parent?.root??root})
function buttons(){return Array.from(root.value?.querySelectorAll<HTMLElement>('[data-vetra-toolbar-item]')??[])}
function focus(event:FocusEvent){if(parent)return;const target=(event.target as HTMLElement).closest<HTMLElement>('[data-vetra-toolbar-item]');if(target)buttons().forEach(el=>el.tabIndex=el===target?0:-1)}
function keydown(event:KeyboardEvent){
  if(parent)return
  const list=buttons(),target=(event.target as HTMLElement).closest<HTMLElement>('[data-vetra-toolbar-item]');if(!target||!list.length)return
  const keys=vertical.value?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight'];if(![...keys,'Home','End'].includes(event.key))return
  event.preventDefault();const rtl=!vertical.value&&getComputedStyle(root.value!).direction==='rtl',delta=(event.key===keys[0]?-1:1)*(rtl?-1:1),index=list.indexOf(target)
  const next=event.key==='Home'?0:event.key==='End'?list.length-1:props.loop?(index+delta+list.length)%list.length:Math.max(0,Math.min(list.length-1,index+delta));list[next].focus()
}
onMounted(()=>{if(!parent){const list=buttons();list.forEach((el,i)=>el.tabIndex=i===0?0:-1)}})
</script>
<template><div ref="root" :role="parent?'group':'toolbar'" :aria-label="label" :aria-orientation="orientation" :aria-disabled="disabled||undefined" :data-glass-host="separate()?undefined:''" :data-glass-fill="popup&&material==='tinted'&&!separate()?'':undefined" :data-glass-tempo="tempo" class="vetra-button-group" :class="[`vetra-group-${size}`,`vetra-${material}`,{'vetra-group-vertical':vertical,'vetra-group-separate':separate()}]" @keydown="keydown" @focusin="focus"><canvas v-if="!separate()&&popup" :ref="el=>{popup!.anchor.value=el as HTMLCanvasElement}" aria-hidden="true" class="vetra-popup-canvas"/><GlassLayer v-else-if="!separate()" :material="material" :tint="tint" :optics="vertical?{shadowOffset:.35,shadowSoftness:.35}:undefined"/><slot/></div></template>
