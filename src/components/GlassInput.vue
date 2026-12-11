<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount, useAttrs, nextTick, type HTMLAttributes, type StyleValue } from 'vue'
import GlassLayer from './GlassLayer.vue'
import type { GlassMaterial, GlassOptics } from '../core/layer'
import { INPUT_SHAKE, reduced, now } from '../core/input'
defineOptions({ inheritAttrs: false })
const attrs=useAttrs()
function nativeAttrs(){const {class:rootClass,style:rootStyle,...inputAttrs}=attrs;return inputAttrs}
const composing=ref(false),reportedInvalid=ref(false)
const ariaInvalid=computed(()=>(attrs['aria-invalid'] as HTMLAttributes['aria-invalid'])??(reportedInvalid.value?true:undefined))
const props = withDefaults(defineProps<{ modelValue?: string; defaultValue?: string; size?: 'sm'|'md'|'lg'; clearable?: boolean; clearLabel?: string; shake?: boolean; disabled?: boolean; readonly?: boolean; material?: GlassMaterial; tint?: number; blur?: number; optics?: GlassOptics; inputClass?: string }>(), { defaultValue:'', size:'md', clearable:true, clearLabel:'Clear', shake:true, material:'clear', tint:.74, blur:3.5 })
const emit=defineEmits<{ 'update:modelValue':[value:string]; clear:[];change:[value:string] }>()
const own=ref(props.defaultValue), host=ref<HTMLElement>(), input=ref<HTMLInputElement>()
const value=computed(()=>props.modelValue ?? own.value)
const out=computed(()=>props.clearable && value.value!=='' && !props.disabled && !props.readonly)
const size=computed(()=>({sm:{h:32,pad:12},md:{h:40,pad:16},lg:{h:48,pad:18}}[props.size]))
const optics=computed<GlassOptics>(()=>({outlineColor:'#000000',outlineAlpha:.13,outlineWidth:.85,inner:.25,reflection:.25,caustic:.25,rim:.75,mirror:.25,saturation:2,shadow:1.74,shadowSoftness:4.17,shadowOffset:1.82,shadowFlush:true,...props.optics}))
function update(next:string){own.value=next;emit('update:modelValue',next);if(reportedInvalid.value&&input.value?.validity.valid)reportedInvalid.value=false}
function clear(){if(!out.value||!input.value)return;input.value.value='';input.value.dispatchEvent(new Event('input',{bubbles:true}));emit('clear');input.value.focus()}
let running:Animation|undefined, observer:MutationObserver|undefined,form:HTMLFormElement|null=null,alive=true
const initial=props.modelValue??props.defaultValue
function reset(event:Event){queueMicrotask(()=>{if(!alive||event.defaultPrevented)return;reportedInvalid.value=false;update(initial);void nextTick(()=>input.value?.dispatchEvent(new Event('vetra-reset')))})}
function invalid(){
 reportedInvalid.value=true
 if(!props.shake || reduced() || !host.value)return
 if(running?.playState==='running' && Number(running.currentTime??0)<60)return
 running?.cancel()
 const el=host.value.closest<HTMLElement>('[data-slot="field"]')??host.value
 running=now(el.animate(INPUT_SHAKE.x.map(x=>({transform:`translateX(${x}px)`,easing:INPUT_SHAKE.ease})),{duration:INPUT_SHAKE.ms}))
}
onMounted(()=>{form=input.value?.form??null;form?.addEventListener('reset',reset);let was=input.value?.getAttribute('aria-invalid')==='true';observer=new MutationObserver(()=>{const next=input.value?.getAttribute('aria-invalid')==='true';if(next&&!was)invalid();was=next});if(input.value)observer.observe(input.value,{attributes:true,attributeFilter:['aria-invalid']})})
onBeforeUnmount(()=>{alive=false;form?.removeEventListener('reset',reset);observer?.disconnect();running?.cancel()})
defineExpose({ focus:()=>input.value?.focus(), input, clear })
</script>
<template>
 <div ref="host" data-glass-host class="vetra-input" :class="[$attrs.class,`vetra-${material}`,`vetra-input-${props.size}`,{'vetra-input-disabled':disabled}]" :style="[$attrs.style as StyleValue,{height:`${size.h}px`,paddingLeft:`${size.pad}px`,paddingRight:`${size.pad}px`}]" @click.self="input?.focus()">
  <GlassLayer :material="material" :tint="tint" :blur="blur" :swell="false" :droplet="clearable?(out?'apart':'merged'):'none'" :optics="optics" />
  <span v-if="$slots.start" class="vetra-input-affix" @click="input?.focus()"><slot name="start" /></span>
  <input ref="input" v-bind="nativeAttrs()" :aria-invalid="ariaInvalid" :class="inputClass" :value="value" :disabled="disabled" :readonly="readonly" @compositionstart="composing=true" @compositionend="event=>{composing=false;update((event.target as HTMLInputElement).value)}" @input="event=>{if(!composing)update((event.target as HTMLInputElement).value)}" @change="emit('change',($event.target as HTMLInputElement).value)" @invalid="invalid" />
  <span v-if="$slots.end" class="vetra-input-affix" @click="input?.focus()"><slot name="end" /></span>
  <span v-if="clearable" aria-hidden="true" class="vetra-input-room" :style="{width:`${out?size.h*1.25-size.pad/2:0}px`}" />
  <button v-if="clearable" type="button" data-glass-drop :aria-label="clearLabel" :aria-hidden="!out||undefined" :tabindex="out?0:-1" :disabled="!out" class="vetra-input-clear" :class="{'is-out':out}" :style="{width:`${size.h}px`,height:`${size.h}px`}" @click="clear"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" /></svg></span></button>
 </div>
</template>
