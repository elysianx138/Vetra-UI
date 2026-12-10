<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { checkboxSpec, createCheckboxState } from '../core/controls/checkbox'
import { useControlCanvas } from '../useControlCanvas'
import { useFormReset } from '../useFormReset'
const model = defineModel<boolean>({ default:true })
const props = withDefaults(defineProps<{
  label:string;description?:string;theme?:'light'|'dark';color?:string;shape?:'rounded'|'circle'
  size?:'sm'|'md'|'lg';disabled?:boolean;name?:string;required?:boolean;swell?:number
}>(),{shape:'rounded',size:'md',swell:1.18})
const emit = defineEmits<{change:[value:boolean]}>()
const id = useId(),canvas=ref<HTMLCanvasElement>(),input=ref<HTMLInputElement>(),pressed=ref(false)
const initial=model.value,state=createCheckboxState(model.value)
const box=computed(()=>({sm:18,md:22,lg:28})[props.size])
const glass=computed(()=>checkboxSpec({box:box.value,radius:props.shape==='circle'?50:30,on:model.value,pressed:()=>pressed.value,swell:props.swell,color:props.color},state))
const {ready}=useControlCanvas(canvas,()=>{ pressed.value; return glass.value.spec })
function change(event:Event){model.value=(event.target as HTMLInputElement).checked;emit('change',model.value)}
useFormReset(input,()=>{model.value=initial})
</script>
<template>
  <div class="vetra-control-label vetra-checkbox" :data-theme="theme">
    <span class="vetra-checkbox-control" :class="{ 'vetra-control-ready':ready }" :style="{ width:`${box}px`,height:`${box}px`,borderRadius:shape==='circle'?'50%':'30%', '--vetra-control-color':color }">
      <span class="vetra-checkbox-fallback" :class="{ checked:model }">{{ model ? '✓' : '' }}</span>
      <input :id="id" ref="input" type="checkbox" :aria-label="label" :aria-describedby="description?`${id}-description`:undefined" :checked="model" :name="name" :disabled="disabled" :required="required" @change="change" @pointerdown="pressed=true" @pointerup="pressed=false" @pointerleave="pressed=false" @pointercancel="pressed=false" @keydown.space="pressed=true" @keyup.space="pressed=false" @blur="pressed=false" />
      <canvas ref="canvas" aria-hidden="true" class="vetra-control-canvas" :style="{left:`${-40*glass.unit}px`,top:`${-40*glass.unit}px`,width:`${glass.size.width}px`,height:`${glass.size.height}px`}" />
    </span>
    <label :for="id" :style="{minHeight:`${box}px`}"><span>{{ label }}</span><small v-if="description" :id="`${id}-description`">{{ description }}</small></label>
  </div>
</template>
