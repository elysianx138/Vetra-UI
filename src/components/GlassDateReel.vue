<script setup lang="ts">
import { computed,ref,watch,nextTick,onMounted,onBeforeUnmount } from 'vue'
import GlassReelColumn from './GlassReelColumn.vue'
import { DATE_REEL,Reels,compose,nowValue,type DateInputSegmentData,type GlassDateReelMode } from '../core/date-reel'
const props=withDefaults(defineProps<{
 modelValue?:string;defaultValue?:string;mode?:GlassDateReelMode;locale?:string;hourCycle?:12|24;seconds?:boolean;intro?:boolean
 minuteStep?:number;years?:[number,number];min?:string;max?:string;unavailable?:(value:string)=>boolean
 disabled?:boolean;readonly?:boolean;required?:boolean;name?:string;label?:string
}>(),{mode:'datetime',minuteStep:1,years:()=>[1900,2100],intro:true,label:'Date and time'})
const emit=defineEmits<{'update:modelValue':[value:string];invalid:[value:string]}>()
const root=ref<HTMLElement>(),carrier=ref<HTMLInputElement>(),own=ref(props.defaultValue??''),pageLocale=ref('en-US'),playing=ref(!props.intro)
const value=computed(()=>props.modelValue??own.value),names=computed(()=>props.locale??pageLocale.value)
const step=computed(()=>Math.max(1,Math.min(59,Math.round(props.minuteStep))))
const years=computed<[number,number]>(()=>[props.min?Number(props.min.slice(0,4))||props.years[0]:props.years[0],props.max?Number(props.max.slice(0,4))||props.years[1]:props.years[1]])
const format=computed(()=>new Intl.DateTimeFormat(names.value,{
 ...(props.mode!=='time'?{year:'numeric',month:'short',day:'numeric'} as const:{}),
 ...(props.mode!=='date'?{hour:'numeric',minute:'2-digit',...(props.seconds?{second:'2-digit'} as const:{}),...(props.hourCycle?{hour12:props.hourCycle===12}:{})} as const:{}),timeZone:'UTC'
}))
const segments=computed<DateInputSegmentData[]>(()=>{
 const [date,time]=props.mode==='time'?['',value.value]:value.value.split('T')
 const [y,m,d]=(date??'').split('-').map(Number),[h,minute,second]=(time??'').split(':').map(Number)
 const days=y&&m?new Date(Date.UTC(y,m,0)).getUTCDate():31,twelve=format.value.resolvedOptions().hour12
 const fields:Record<string,[number|undefined,number,number]>={year:[y,years.value[0],years.value[1]],month:[m,1,12],day:[d,1,days],hour:[twelve?(h%12||12):h,twelve?1:0,twelve?12:23],minute:[minute,0,59],second:[second??0,0,59],dayPeriod:[h>=12?1:0,0,1]}
 return format.value.formatToParts(new Date(Date.UTC(2001,10,22,13,45,56))).filter(part=>fields[part.type]).map(part=>{const [v,min,max]=fields[part.type];return {type:part.type as DateInputSegmentData['type'],value:value.value&&v!==undefined&&Number.isFinite(v)?v:null,min,max,editable:true}})
})
const reels=new Reels()
function update(next:string){
 if(props.min&&next<props.min)next=props.min
 if(props.max&&next>props.max)next=props.max
 if(props.unavailable?.(next)){emit('invalid',next);for(const segment of segments.value){const reel=reels.reels.get(segment.type);if(reel&&segment.value!==null){reel.value=segment.value;reels.settle(reel,Math.round((segment.value-reel.spec.min)/reel.spec.step))}}return}
 own.value=next;emit('update:modelValue',next)
}
reels.commit=(type,v)=>update(compose(segments.value,props.mode,{[type]:v}))
let form:HTMLFormElement|null=null,initial=props.modelValue??props.defaultValue
function reset(event:Event){queueMicrotask(()=>{if(!alive||event.defaultPrevented)return;own.value=initial??'';emit('update:modelValue',own.value)})}
let media:MediaQueryList|undefined,io:IntersectionObserver|undefined,lang:MutationObserver|undefined,alive=true
function reduced(){reels.reduced=media?.matches??false}
function readLanguage(){pageLocale.value=document.documentElement.lang||navigator.language||'en-US'}
function reveal(){
 if(!alive||playing.value)return
 io?.disconnect()
 let order=0
 if(!reels.reduced)for(const reel of reels.reels.values()){
  const {spec}=reel,to=reel.target
  let from=to-DATE_REEL.intro-order
  if(!spec.cyclic&&from<0)from=to+DATE_REEL.intro+order<spec.count?to+DATE_REEL.intro+order:to===0?Math.min(spec.count-1,1):0
  reel.pos=from;reel.motion='glide';reel.rate=DATE_REEL.friction;reel.wait=order*DATE_REEL.stagger+DATE_REEL.reveal.turn;reel.commit=false;reels.draw(reel);order++
 }
 playing.value=true;reels.wake()
}
function validity(){carrier.value?.setCustomValidity(props.unavailable?.(value.value)?'This date is unavailable.':'')}
watch(()=>[value.value,props.unavailable],()=>void nextTick(validity))
onMounted(async()=>{
 media=matchMedia('(prefers-reduced-motion: reduce)');reduced();media.addEventListener('change',reduced)
 readLanguage();lang=new MutationObserver(readLanguage);lang.observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 if(props.modelValue===undefined&&props.defaultValue===undefined)own.value=nowValue(props.mode,step.value)
 await nextTick();if(!alive)return;if(initial===undefined)initial=value.value;form=carrier.value?.form??null;form?.addEventListener('reset',reset);validity()
 if(props.intro&&root.value){io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))reveal()},{threshold:.5});io.observe(root.value)}
})
onBeforeUnmount(()=>{alive=false;form?.removeEventListener('reset',reset);reels.stop();io?.disconnect();lang?.disconnect();media?.removeEventListener('change',reduced)})
</script>
<template><div ref="root" data-slot="date-reel" class="vetra-date-reel" role="group" :aria-label="label" :data-reel-intro="!playing?'':undefined" :data-disabled="disabled?'':undefined" @pointerdown.capture="reveal" @keydown.capture="reveal">
 <div aria-hidden="true" class="vetra-reel-band"/>
 <GlassReelColumn v-for="(segment,i) in segments" :key="segment.type" :segment="segment" :reels="reels" :locale="names" :step="step" :years="years" :order="i" :playing="playing" :disabled="disabled" :readonly="readonly" @change="(type,v)=>update(compose(segments,mode,{[type]:v}))"/>
 <input ref="carrier" class="vetra-sr-only" tabindex="-1" :type="mode==='datetime'?'datetime-local':mode" :name="name" :value="value" :min="min" :max="max" :step="mode==='date'||seconds?1:step*60" :required="required" :disabled="disabled" :readonly="readonly" :aria-label="label" @input="update(($event.target as HTMLInputElement).value)" @invalid="()=>{root?.querySelector<HTMLInputElement>('[role=spinbutton]')?.focus();emit('invalid',value)}"/>
</div></template>
