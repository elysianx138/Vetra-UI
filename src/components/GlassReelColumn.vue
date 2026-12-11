<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import { rubberBand } from '../core/engine'
import { DATE_REEL, specOf, index, valueAt, type Reels, type Reel, type DateInputSegmentData } from '../core/date-reel'
const props=defineProps<{segment:DateInputSegmentData;reels:Reels;locale?:string;step:number;years:[number,number];disabled?:boolean;readonly?:boolean;order:number;playing?:boolean}>()
const emit=defineEmits<{change:[type:DateInputSegmentData['type'],value:number]}>()
const el=ref<HTMLElement>(),drum=ref<HTMLElement>(),lens=ref<HTMLElement>()
const height=2*DATE_REEL.radius*DATE_REEL.row
const spec=computed(()=>specOf(props.segment,props.locale,props.step,props.years))
function sync(){const s=spec.value,raw=props.segment.value===null?0:index(s,props.segment.value),at=s.cyclic?raw:Math.max(0,Math.min(s.count-1,raw));let reel=props.reels.reels.get(s.type)
 if(!reel){reel={spec:s,pos:at,target:at,value:props.segment.value,motion:'rest',spring:{x:at,v:0},pace:DATE_REEL.spring,rate:DATE_REEL.friction,wait:0,commit:false,wheelTarget:at,wheelIdle:0,drag:null,el:el.value??null,drum:[],lens:[],shown:[]};props.reels.reels.set(s.type,reel)}
 reel.spec=s;reel.drum=Array.from(drum.value?.children??[]) as HTMLElement[];reel.lens=Array.from(lens.value?.children??[]) as HTMLElement[];reel.shown=[]
 if(reel.value!==props.segment.value&&reel.motion!=='drag'){reel.value=props.segment.value;let d=at-((reel.target%s.count+s.count)%s.count);if(s.cyclic){if(d>s.count/2)d-=s.count;if(d< -s.count/2)d+=s.count}props.reels.settle(reel,s.cyclic?reel.target+d:at,{pace:performance.now()-props.reels.keyAt<250?DATE_REEL.spring:DATE_REEL.set,wait:props.order*DATE_REEL.stagger})}props.reels.draw(reel)
}
function wheel(e:WheelEvent){const reel=props.reels.reels.get(props.segment.type);if(!reel||props.disabled||props.readonly)return;e.preventDefault();const dy=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*height:e.deltaY;if(reel.motion!=='wheel'){reel.wheelTarget=reel.motion==='rest'?reel.target:reel.pos;reel.spring.x=reel.pos}reel.motion='wheel';reel.commit=true;reel.wait=0;reel.wheelIdle=0;reel.wheelTarget+=dy/DATE_REEL.wheel;if(!reel.spec.cyclic)reel.wheelTarget=Math.max(0,Math.min(reel.spec.count-1,reel.wheelTarget));props.reels.wake()}
let typed='',typedAt=0
function key(e:KeyboardEvent){
 if(e.target instanceof HTMLElement)delete e.target.dataset.pressed
 if(props.disabled||props.readonly)return
 props.reels.keyAt=performance.now()
 const r=props.reels.reels.get(props.segment.type);if(!r)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){const inputs=Array.from(el.value?.closest('[data-slot="date-reel"]')?.querySelectorAll<HTMLInputElement>('[role="spinbutton"]')??[]),at=inputs.indexOf(e.target as HTMLInputElement);inputs[at+(e.key==='ArrowRight'?1:-1)]?.focus();e.preventDefault();return}
 const by:Record<string,number>={ArrowUp:1,ArrowDown:-1,PageUp:props.segment.type==='year'?5:3,PageDown:props.segment.type==='year'?-5:-3}
 let to=by[e.key]===undefined?null:props.reels.land(r,r.target+by[e.key])
 if(e.key==='Home')to=0;if(e.key==='End')to=r.spec.count-1
 if(/^\d$/.test(e.key)){
  const now=performance.now();if(now-typedAt>1000)typed='';typedAt=now
  const limit=props.segment.type==='year'?4:2
  typed=(typed+e.key).slice(-limit);const raw=Number(typed)
  const value=Math.max(r.spec.min,Math.min(r.spec.min+(r.spec.count-1)*r.spec.step,raw));to=index(r.spec,value)
 }
 if(to!==null){e.preventDefault();emit('change',r.spec.type,valueAt(r.spec,to))}
}
onMounted(()=>{sync();el.value?.addEventListener('wheel',wheel,{passive:false})});watch(()=>[props.segment,props.locale,props.step,props.years],sync,{deep:true,flush:'post'});onBeforeUnmount(()=>{el.value?.removeEventListener('wheel',wheel);props.reels.reels.delete(props.segment.type)})
  const rowPx = DATE_REEL.drag

  const onPointerDown = (e: PointerEvent) => {
    const reel = props.reels.reels.get(props.segment.type)
    if (!reel || props.disabled || e.button !== 0) return
    // The press focuses the reel's input (for the keyboard) without placing a caret or selecting,
    // and without the focus ring: an input shows it however it was focused, so a press marks it
    // (`data-pressed`) and the ring waits for a key.
    e.preventDefault()
    const input = (e.currentTarget as HTMLDivElement).querySelector('input') as HTMLInputElement | null
    if (input) {
      input.dataset.pressed = ''
      input.focus({ preventScroll: true })
    }
    if (props.readonly) return
    ;(e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId)
    // A reel caught while it turns stops where it is.
    reel.motion = 'drag'
    reel.wait = 0
    reel.drag = { y0: e.clientY, pos0: reel.pos, samples: [{ t: performance.now(), y: e.clientY }], moved: 0, pointer: e.pointerId }
    ;(e.currentTarget as HTMLDivElement).closest('[data-slot]')?.setAttribute('data-dragging', '')
  }

  const onPointerMove = (e: PointerEvent) => {
    const reel = props.reels.reels.get(props.segment.type)
    const drag = reel?.drag
    if (!reel || !drag || drag.pointer !== e.pointerId) return
    drag.moved = Math.max(drag.moved, Math.abs(e.clientY - drag.y0))
    drag.samples.push({ t: performance.now(), y: e.clientY })
    if (drag.samples.length > 8) drag.samples.shift()
    // One row per row of arc at the band: the drum's face moves with the finger.
    const raw = drag.pos0 - (e.clientY - drag.y0) / rowPx
    const { limit, resistance } = DATE_REEL.stretch
    const last = reel.spec.count - 1
    reel.pos = reel.spec.cyclic ? raw : raw < 0 ? -rubberBand(-raw, limit, resistance) : raw > last ? last + rubberBand(raw - last, limit, resistance) : raw
    props.reels.draw(reel)
  }

  const onPointerUp = (e: PointerEvent) => {
    const reel = props.reels.reels.get(props.segment.type)
    const drag = reel?.drag
    if (!reel || !drag || drag.pointer !== e.pointerId) return
    reel.drag = null
    ;(e.currentTarget as HTMLDivElement).closest('[data-slot]')?.removeAttribute('data-dragging')
    const { spec } = reel
    // A tap off the band turns the entry that was tapped in.
    if (drag.moved < 4 && e.type === 'pointerup') {
      const box = (e.currentTarget as HTMLDivElement).getBoundingClientRect()
      const R = DATE_REEL.radius * DATE_REEL.row
      const y = Math.max(-1, Math.min(1, (e.clientY - (box.top + box.height / 2)) / R))
      const rows = Math.asin(y) / DATE_REEL.angle
      props.reels.settle(reel, props.reels.land(reel, reel.pos + rows), { commit: true })
      return
    }
    // The finger's speed over its last moves (60 ms), in entries a second: none if it had stopped.
    const now = performance.now()
    const recent = drag.samples.filter((s) => now - s.t < 60)
    const first = recent[0]
    const end = recent[recent.length - 1]
    const span = first && end ? (end.t - first.t) / 1000 : 0
    const v = span > 0.004 ? -((end.y - first.y) / rowPx) / span : 0
    reel.spring.v = v
    const past = !spec.cyclic && (reel.pos < 0 || reel.pos > spec.count - 1)
    if (!past && Math.abs(v) > 0.5) {
      // A flick glides on and slows by friction; it lands on the entry it reaches, and the glide is
      // reshaped a little so that it ends there exactly.
      const target = props.reels.land(reel, reel.pos + v / DATE_REEL.friction)
      const rate = v / (target - reel.pos)
      if (rate > 1 && rate < 8) {
        reel.target = target
        reel.rate = rate
        reel.motion = 'glide'
        reel.commit = true
        reel.wait = 0
        props.reels.wake()
        return
      }
      props.reels.settle(reel, target, { commit: true })
      reel.spring.v = v
      return
    }
    props.reels.settle(reel, props.reels.land(reel, reel.pos), { commit: true })
  }


</script>
<template><div ref="el" class="vetra-reel-column" :style="{height:`${height}px`,'--reel-i':playing?order:0}" @pointerdown="onPointerDown" @pointermove="onPointerMove" @pointerup="onPointerUp" @pointercancel="onPointerUp" @lostpointercapture="onPointerUp" @keydown="key">
<span class="vetra-reel-width" aria-hidden="true"><span v-for="n in Math.min(spec.count,400)" :key="n">{{spec.label(spec.min+(n-1)*spec.step)}}</span></span>
<span ref="drum" aria-hidden="true" class="vetra-reel-drum"><span v-for="n in 11" :key="n" class="vetra-reel-item" /></span>
<span ref="lens" aria-hidden="true" class="vetra-reel-window" :style="{top:`${height/2-18}px`}"><span v-for="n in 11" :key="n" class="vetra-reel-item" /></span>
<input role="spinbutton" inputmode="none" readonly :disabled="disabled" :aria-readonly="readonly" @blur="event=>{typed='';delete (event.target as HTMLElement).dataset.pressed}" :aria-label="segment.type" :aria-valuemin="segment.min" :aria-valuemax="segment.max" :aria-valuenow="segment.value??undefined" :aria-valuetext="segment.value===null?undefined:spec.label(segment.value)" class="vetra-reel-input" />
</div></template>
