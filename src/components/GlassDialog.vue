<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, useId } from 'vue'
import GlassCard from './GlassCard.vue'
import type { GlassOptics } from '../core/layer'
const props=withDefaults(defineProps<{modelValue?:boolean;alert?:boolean;title:string;description?:string;dim?:number;tint?:number;blur?:number;optics?:GlassOptics;closeLabel?:string;dismissible?:boolean;closeOnOutsidePress?:boolean;modal?:boolean;initialFocus?:string}>(),{dim:.3,tint:.6,blur:10.25,closeLabel:'Close',dismissible:true,closeOnOutsidePress:true,modal:true})
const emit=defineEmits<{'update:modelValue':[value:boolean];close:[]}>()
const dialog=ref<HTMLDialogElement>(),pane=ref<InstanceType<typeof GlassCard>>(),id=useId()
const optics=computed<GlassOptics>(()=>({borderColor:'#000000',borderAlpha:.08,borderWidth:.3,frostMix:.89,frostEdge:1.15,bendDepth:.7,bendCurve:12,...props.optics,dark:{tintColor:'#000000',borderColor:props.optics?.borderColor??'#ffffff',borderAlpha:props.optics?.borderAlpha??.79,...props.optics?.dark}}))
let animation:Animation|undefined,fade:Animation|undefined,previous:HTMLElement|null=null,revision=0
function close(){emit('update:modelValue',false)}
async function sync(){
 const el=dialog.value,node=pane.value?.$el as HTMLElement|undefined;if(!el||!node)return
 const version=++revision,computedStyle=getComputedStyle(node),fromScale=computedStyle.scale==='none'?'1':computedStyle.scale,fromOpacity=computedStyle.opacity
 const wasOpen=el.open;animation?.cancel();fade?.cancel()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(props.modelValue){
  el.removeAttribute('data-ending-style')
  if(!wasOpen){previous=document.activeElement as HTMLElement;if(props.modal)el.showModal();else el.show();const target=props.initialFocus?el.querySelector<HTMLElement>(props.initialFocus):null;target?.focus({preventScroll:true});if(target instanceof HTMLInputElement)target.select()}
  animation=node.animate([{scale:reduced?'1':wasOpen?fromScale:'.92'},{scale:'1'}],{duration:reduced?0:600,easing:'linear(0,0.094,0.303,0.54,0.752,0.914,1.02,1.076,1.094,1.089,1.07,1.048,1.027,1.011,1,0.993,0.991,0.991,0.993,0.995,1)'})
  fade=node.animate([{opacity:wasOpen?fromOpacity:0},{opacity:1}],{duration:200,easing:'ease-out'})
 }else if(wasOpen){
  el.setAttribute('data-ending-style','')
  animation=node.animate([{opacity:fromOpacity,scale:fromScale},{opacity:0,scale:reduced?'1':'.97'}],{duration:150,easing:'cubic-bezier(0.23,1,0.32,1)'})
  try{await animation.finished}catch{return}
  if(version===revision){el.close();if(previous?.isConnected)previous.focus({preventScroll:true});emit('close')}
 }
}
onMounted(sync);watch(()=>props.modelValue,sync,{flush:'post'});onBeforeUnmount(()=>{revision++;animation?.cancel();fade?.cancel();const wasOpen=dialog.value?.open;dialog.value?.close();if(wasOpen&&previous?.isConnected)previous.focus({preventScroll:true})})
function cancel(e:Event){e.preventDefault();if(props.dismissible)close()}
function backdrop(e:MouseEvent){if(e.target===dialog.value&&!props.alert&&props.dismissible&&props.closeOnOutsidePress)close()}
defineExpose({close,dialog})
</script>
<template><dialog ref="dialog" data-glass-skip class="vetra-dialog" :class="{'vetra-alert':alert}" :style="{'--vetra-dialog-dim':modal?Math.min(1,Math.max(0,dim)):0}" :aria-labelledby="`${id}-title`" :aria-describedby="description?`${id}-description`:undefined" :aria-modal="modal||undefined" :role="alert?'alertdialog':'dialog'" @close="()=>{if(modelValue)close()}" @cancel="cancel" @click="backdrop" @keydown="e=>{if(e.metaKey&&e.key==='.'){e.preventDefault();if(dismissible)close()}}">
 <GlassCard ref="pane" :tint="tint" :blur="blur" :optics="optics" class="vetra-dialog-pane"><span aria-hidden="true" class="vetra-dialog-shadow"/><slot name="icon"/><h2 :id="`${id}-title`">{{title}}</h2><p v-if="description" :id="`${id}-description`">{{description}}</p><slot :close="close"/><footer><slot name="footer" :close="close"><button type="button" @click="close">{{closeLabel}}</button></slot></footer></GlassCard>
</dialog></template>
