<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount, useSlots } from 'vue'
import { mountSlide, type GlassSlideState } from '../core/slide'
const props=withDefaults(defineProps<{
  label:string;confirm:()=>unknown;pendingLabel?:string;successLabel?:string;errorLabel?:string
  threshold?:number;resetAfter?:number;hint?:boolean;shimmer?:boolean;size?:'sm'|'md'|'lg'|'xl'
  fill?:boolean;mirror?:boolean;disabled?:boolean;color?:string
}>(),{threshold:.9,resetAfter:0,hint:true,shimmer:true,size:'md',fill:true,mirror:false,color:'#3291ff'})
const emit=defineEmits<{success:[];error:[error:unknown]}>()
const root=ref<HTMLDivElement>(),canvas=ref<HTMLCanvasElement>(),state=ref<GlassSlideState>('idle'),failed=ref(false),touched=ref(false)
const slots=useSlots(),initialPath='M9.5 5.5L16 12L9.5 18.5'
const text=computed(()=>failed.value?props.errorLabel??props.label:props.label)
const shimmers=computed(()=>props.shimmer&&!failed.value&&!props.disabled)
const status=computed(()=>state.value==='pending'?props.pendingLabel??'':state.value==='success'?props.successLabel??'':'')
const lastStatus=ref('')
watch(status,value=>{if(value)lastStatus.value=value},{flush:'sync'})
const h=computed(()=>({sm:40,md:48,lg:56,xl:96})[props.size])
const band=computed(()=>({mask:`linear-gradient(90deg,#0000,#000,#0000) center / ${4*text.value.length}px 100% no-repeat`,WebkitMask:`linear-gradient(90deg,#0000,#000,#0000) center / ${4*text.value.length}px 100% no-repeat`}))
let controller:ReturnType<typeof mountSlide>|undefined,alive=true,runId=0,timer:ReturnType<typeof setTimeout>|undefined
function reset(){runId++;clearTimeout(timer);state.value='idle';failed.value=false;controller?.unlock()}
async function run(){
  if(state.value!=='idle'||props.disabled)return
  const id=++runId;touched.value=true;failed.value=false;state.value='pending'
  try{await props.confirm();if(alive&&id===runId){state.value='success';emit('success')}}
  catch(error){if(alive&&id===runId){state.value='idle';failed.value=true;controller?.unlock();emit('error',error)}}
}
onMounted(()=>{if(root.value&&canvas.value)controller=mountSlide(root.value,canvas.value,()=>({run,threshold:props.threshold,hint:props.hint,disabled:props.disabled,state:state.value,fill:props.fill,mirror:props.mirror,shimmers:shimmers.value}))})
watch(()=>[state.value,shimmers.value,props.disabled],()=>controller?.wake(),{flush:'post'})
watch(()=>[state.value,props.resetAfter],()=>{clearTimeout(timer);if(state.value==='success'&&props.resetAfter)timer=setTimeout(reset,props.resetAfter)})
onBeforeUnmount(()=>{alive=false;runId++;clearTimeout(timer);controller?.dispose()})
defineExpose({reset})
</script>
<template>
  <div ref="root" role="slider" :tabindex="disabled?-1:0" :aria-label="label" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="state==='idle'?0:100" :aria-valuetext="status||undefined" :aria-busy="state==='pending'" :aria-disabled="disabled||state!=='idle'||undefined" data-glass-host="" :data-state="state" :data-disabled="disabled?'':undefined" class="vetra-slide" :class="[`vetra-slide-${size}`,{'vetra-slide-mirror':mirror,'vetra-slide-filled':fill}]" :style="{height:`${h}px`,'--vetra-slide-height':`${h}px`,'--vetra-slide-color':color}">
    <canvas ref="canvas" aria-hidden="true" style="position:absolute;z-index:30;max-width:none;pointer-events:none;width:0;height:0" />
    <span aria-hidden="true" data-glass-slide="track"><span data-glass-slide="bed" /><span data-glass-slide="done" /><span data-glass-slide="status"><span :key="lastStatus" :data-glass-in="touched?'':undefined">{{lastStatus}}</span></span></span>
    <span aria-hidden="true" data-glass-slide="label" :class="{'vetra-slide-error':failed}"><span v-if="shimmers" class="vetra-slide-shimmer"><span>{{text}}</span><span data-glass-slide="band" :style="band"><span>{{text}}</span></span></span><template v-else>{{text}}</template></span>
    <span aria-hidden="true" data-glass-slide="fill"><span data-glass-slide="copy">{{text}}</span></span>
    <span aria-hidden="true" data-glass-slide="thumb"><span data-glass-slide="disc" /><span data-glass-slide="mark"><span data-glass-slide="glyph"><slot name="icon"><svg viewBox="0 0 24 24"><path data-glass-slide="ink" :d="initialPath" /></svg></slot></span></span><span data-glass-slide="spinner"><svg viewBox="0 0 24 24" data-glass-spin=""><path d="M21 12a9 9 0 1 1-6.22-8.56" /></svg></span><span data-glass-slide="check"><svg viewBox="0 0 24 24" :style="{strokeWidth:slots.icon?2.5:2.25}"><path d="M4.5 12.75L10.5 18.75L19.5 5.25" /></svg></span></span>
    <span role="status" class="vetra-sr-only">{{status||(failed?errorLabel:'')}}</span>
  </div>
</template>
