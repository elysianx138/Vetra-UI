<script setup lang="ts">
import { ref,computed,onMounted,onBeforeUnmount,watch } from 'vue'
import GlassLayer from './GlassLayer.vue'
import { OPTICS,DARK,SLACK,ARRIVE,LEAVE,LEAD,springEasing } from '../core/toast'
import { gatherPage,canGather,GATHER } from '../core/glass-gather'
import { getGlassEngine } from '../core/engine'
import type { GlassToastData } from '../toaster'
const props=defineProps<{item:GlassToastData;index:number;count:number;open:boolean;side:'top'|'bottom';offset:number;total:number;frontHeight:number;gather:boolean;paused:boolean;dismissLabel?:string}>()
const emit=defineEmits<{height:[height:number];dismiss:[];expand:[];error:[error:unknown]}>()
const host=ref<HTMLElement>(),content=ref<HTMLElement>(),height=ref(68),swipe=ref({x:0,y:0}),swiping=ref(false),leaving=ref(false),pending=ref(false)
const optics={...OPTICS,dark:DARK}
const y=computed(()=>props.side==='top'?(props.open?props.offset+props.index*10+(props.count>1?54:0):props.index*10):-(props.open?props.total-props.offset-height.value+(props.count-1-props.index)*10:(props.count-1-props.index)*10))
const style=computed(()=>({zIndex:100-props.index,height:`${props.index===0||props.open?height.value:props.frontHeight}px`,translate:`${swipe.value.x}px ${y.value+swipe.value.y}px`,scale:String(1-(props.open?0:props.index*.05)), '--toast-y':`${y.value}px`}))
let alive=true
let resize:ResizeObserver|undefined,arrival:Animation|undefined,release:(()=>void)|undefined,begin:ReturnType<typeof setTimeout>|undefined,timer:ReturnType<typeof setTimeout>|undefined,last:number|undefined,remaining=0,down:{x:number;y:number;axis?:'x'|'y';samples:{x:number;y:number;t:number}[]}|undefined
function follow(){release?.();const engine=getGlassEngine();if(!engine)return;let still=0,at='';release=engine.drive(dt=>{const b=host.value?.getBoundingClientRect();if(!b)return false;const next=`${b.x}|${b.y}|${b.width}|${b.height}`;still=next===at?still+dt:0;at=next;host.value?.dispatchEvent(new Event('glass-measure'));return still<.25})}
function schedule(){clearTimeout(timer);if(props.paused||pending.value||swiping.value||props.item.duration===0||leaving.value)return;last=performance.now();timer=setTimeout(()=>dismiss(),Math.max(0,remaining))}
watch(()=>props.paused||pending.value||swiping.value,p=>{if(last!==undefined){remaining-=performance.now()-last;last=undefined}clearTimeout(timer);if(!p)schedule()})
watch(()=>props.item,(next,before)=>{if(next===before)return;clearTimeout(timer);last=undefined;remaining=next.duration??5000;schedule()})
watch(()=>props.index,index=>{if(index>0)arrival?.cancel()})
watch(()=>[props.index,props.open,props.offset,props.total],follow,{flush:'post'})
onMounted(()=>{remaining=props.item.duration??5000;schedule();resize=new ResizeObserver(()=>{height.value=content.value?.offsetHeight??68;emit('height',height.value);follow()});if(content.value)resize.observe(content.value);const el=host.value!;const met=props.gather&&props.index===0&&canGather();begin=setTimeout(()=>{if(met&&el.isConnected){const b=el.getBoundingClientRect();gatherPage({x:b.x+b.width/2,y:b.y+b.height/2},{skip:e=>!!e.closest('.vetra-toaster'),haze:ARRIVE.haze})}},LEAD);const spring=springEasing(ARRIVE),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;arrival=el.animate(props.index===0?[{opacity:0,scale:reduced?'1':String(ARRIVE.from)},{opacity:1,scale:'1'}]:[{opacity:0},{opacity:1}],{duration:reduced?200:spring.time*1000,delay:met?LEAD+GATHER.in*ARRIVE.wait:0,easing:reduced?'ease-out':spring.easing,fill:'backwards'});follow()})
onBeforeUnmount(()=>{alive=false;clearTimeout(timer);clearTimeout(begin);resize?.disconnect();arrival?.cancel();release?.()})
function dismiss(direction?:'left'|'right'|'up'|'down'){
 if(leaving.value)return;leaving.value=true;clearTimeout(timer);arrival?.cancel()
 if(host.value&&direction)host.value.dataset.swipeDirection=direction
 emit('dismiss')
}
function pointerDown(e:PointerEvent){
 if(e.button!==0||(e.target as Element).closest('button,a,input,textarea,select'))return
 down={x:e.clientX,y:e.clientY,samples:[{x:e.clientX,y:e.clientY,t:e.timeStamp}]}
}
function move(e:PointerEvent){
 if(!down)return
 const dx=e.clientX-down.x,dy=e.clientY-down.y
 if(!down.axis){if(Math.hypot(dx,dy)<8)return;down.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';host.value?.setPointerCapture(e.pointerId);swiping.value=true}
 down.samples.push({x:e.clientX,y:e.clientY,t:e.timeStamp});if(down.samples.length>2)down.samples.shift()
 swipe.value=down.axis==='x'?{x:dx,y:0}:{x:0,y:dy};follow()
}
function up(e:PointerEvent){
 if(!down)return
 const state=down;down=undefined
 const a=state.samples[0],b=state.samples[state.samples.length-1],elapsed=Math.max(1,b.t-a.t)
 const dx=e.clientX-state.x,dy=e.clientY-state.y,d=state.axis==='x'?dx:dy,v=state.axis==='x'?(b.x-a.x)/elapsed:(b.y-a.y)/elapsed
 if(state.axis&&(Math.abs(d)>=40||(Math.abs(d)>8&&Math.sign(d)*v>=.3)))dismiss(state.axis==='x'?(d<0?'left':'right'):(d<0?'up':'down'))
 else{if(!state.axis)emit('expand');swipe.value={x:0,y:0}}
 swiping.value=false;follow()
}
function cancel(){if(leaving.value)return;down=undefined;swiping.value=false;swipe.value={x:0,y:0};follow()}
async function action(){if(pending.value)return;pending.value=true;try{await props.item.action?.onClick();if(alive)dismiss()}catch(error){if(alive)emit('error',error)}finally{if(alive)pending.value=false}}
</script>
<template><article ref="host" data-glass-host data-glass-toast :role="item.type==='error'?'alert':'status'" :aria-live="item.type==='error'?'assertive':'polite'" class="vetra-toast" :style="style" :data-type="item.type" :data-swiping="swiping?'':undefined" @transitionrun="follow" @pointerdown="pointerDown" @pointermove="move" @pointerup="up" @pointercancel="cancel" @lostpointercapture="cancel">
 <GlassLayer :tint=".6" :blur="10.25" :swell="false" :slack="SLACK" :optics="optics"/><div ref="content" class="vetra-toast-content" :style="{opacity:index===0||open?1:0}"><svg v-if="item.type" class="vetra-toast-type" :data-glass-spin="item.type==='loading'?'':undefined" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path v-if="item.type==='warning'" d="M12 4.5l8.5 14.5h-17z" opacity=".35"/><circle v-else cx="12" cy="12" r="9" opacity=".35"/><path :d="{success:'M8 12.5l2.75 2.75L16 9.5',info:'M12 11v5.5M12 7.75v.01',warning:'M12 10.5v3.75M12 16.9v.01',error:'M9 9l6 6M15 9l-6 6',loading:'M21 12a9 9 0 0 0-9-9'}[item.type]"/></svg><div><strong>{{item.title}}</strong><p v-if="item.description">{{item.description}}</p></div><button v-if="item.action" :tabindex="index===0||open?0:-1" :disabled="pending" @click="action">{{item.action.label}}</button><button :tabindex="index===0||open?0:-1" :aria-label="dismissLabel??'Dismiss'" @click="dismiss()">×</button></div>
</article></template>
