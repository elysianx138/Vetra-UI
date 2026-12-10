<script setup lang="ts">
import { computed, ref, useId, onMounted, onBeforeUnmount, watch } from 'vue'
import { sliderBehavior, createSliderState } from '../core/controls/slider'
import { PRESS } from '../core/controls/glass/physics'
import { useControlCanvas } from '../useControlCanvas'
import { useFormReset } from '../useFormReset'
const model=defineModel<number>({default:50})
const props=withDefaults(defineProps<{
  label:string;min?:number;max?:number;step?:number;name?:string;disabled?:boolean;theme?:'light'|'dark';color?:string
  size?:'sm'|'md'|'lg'|'xl';showValue?:boolean;restFrost?:number;lensScale?:number;refraction?:number;dispersion?:number
  rimIntensity?:number;magnification?:number;motionStretch?:number;motionSmoothing?:number;pressSpeed?:number;pressBounce?:number
}>(),{min:0,max:100,step:1,size:'md',showValue:true,restFrost:1,lensScale:1,refraction:37,dispersion:.12,rimIntensity:.55,magnification:0,motionStretch:3,motionSmoothing:30,pressSpeed:PRESS.omega,pressBounce:1-PRESS.zeta})
const emit=defineEmits<{change:[value:number]}>()
const id=useId(),canvas=ref<HTMLCanvasElement>(),area=ref<HTMLDivElement>(),input=ref<HTMLInputElement>(),width=ref(0)
const initial=model.value, state=createSliderState(props.max>props.min?(model.value-props.min)/(props.max-props.min):0)
const maximum=computed(()=>Math.max(props.min,props.max)),step=computed(()=>props.step>0?props.step:1)
function normalize(value:number){return Math.min(maximum.value,Math.max(props.min,Number((props.min+Math.round((value-props.min)/step.value)*step.value).toPrecision(12))))}
function setCurrent(value:number){if(!props.disabled)model.value=normalize(value)}
const behavior=computed(()=>sliderBehavior({...props,min:props.min,max:maximum.value,step:step.value,current:normalize(model.value),setCurrent,areaW:width.value},state))
const {ready,invalidate}=useControlCanvas(canvas,()=>behavior.value.spec)
let observer:ResizeObserver|undefined
onMounted(()=>{if(area.value){width.value=area.value.offsetWidth;observer=new ResizeObserver(()=>{width.value=area.value?.offsetWidth??0});observer.observe(area.value)}})
onBeforeUnmount(()=>observer?.disconnect())
function pointer(event:PointerEvent,phase:'down'|'move'|'up'){
  if(props.disabled)return
  if(phase==='down')input.value?.focus({preventScroll:true})
  const fn=phase==='down'?behavior.value.onPointerDown:phase==='move'?behavior.value.onPointerMove:behavior.value.onPointerUp
  fn(event as Parameters<typeof fn>[0]);invalidate()
  if(phase==='up'&&event.type!=='pointercancel')emit('change',model.value)
}
watch(()=>props.disabled,value=>{if(value){state.drag.current=null;state.sim.current.pressed=false;invalidate()}})
useFormReset(input,()=>{model.value=initial})
</script>
<template>
  <div class="vetra-slider" :data-theme="theme" :class="{'vetra-disabled':disabled}">
    <div class="vetra-slider-heading"><label :for="id">{{label}}</label><span v-if="showValue">{{Math.round(model*100)/100}}</span></div>
    <div class="vetra-slider-row"><slot name="start-icon" /><div ref="area" class="vetra-slider-area" :class="{'vetra-control-ready':ready}" :style="{height:`${behavior.areaH}px`,'--vetra-control-color':color}" @pointerdown="pointer($event,'down')" @pointermove="pointer($event,'move')" @pointerup="pointer($event,'up')" @pointercancel="pointer($event,'up')">
      <span class="vetra-slider-fallback"><span :style="{width:`${behavior.fraction*100}%`}" /><i :style="{left:`${behavior.fraction*100}%`}" /></span>
      <input :id="id" ref="input" type="range" :value="normalize(model)" :min="min" :max="maximum" :step="step" :name="name" :disabled="disabled" :aria-label="label" @input="setCurrent(Number(($event.target as HTMLInputElement).value))" @change="emit('change',model)" />
      <canvas ref="canvas" aria-hidden="true" class="vetra-control-canvas" :style="{left:`${-80*behavior.unit}px`,top:`${behavior.areaH/2-80*behavior.unit}px`,width:`${behavior.spec.width}px`,height:`${behavior.spec.height}px`}" />
    </div><slot name="end-icon" /></div>
  </div>
</template>
