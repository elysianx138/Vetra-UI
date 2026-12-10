<script setup lang="ts">
import {ref,shallowRef,computed,watch,onMounted,onBeforeUnmount,nextTick,useId} from 'vue'
import GlassLayer from './GlassLayer.vue'
import {SEARCH,SEARCH_QUICK,SEARCH_OPTICS,SEARCH_HEIGHT,SEARCH_DROPLETS,fold,rank,resizeSearch,type GlassSearchItem,type GlassSearchLayer} from '../core/search'
import {tempoOf,onGlassTempo,type GlassTempo} from '../core/engine'
import type{GlassMaterial,GlassOptics}from'../core/layer'
const props=withDefaults(defineProps<{
  layers:readonly GlassSearchLayer[];label:string;placeholder?:string;action?:(item:GlassSearchItem,layer:GlassSearchLayer)=>unknown
  layersAfter?:number;arrive?:boolean;empty?:string;limit?:number;material?:GlassMaterial;tint?:number;blur?:number;optics?:GlassOptics;tempo?:GlassTempo;disabled?:boolean
}>(),{layersAfter:2000,arrive:false,empty:'没有匹配结果',limit:50,material:'clear',tint:.74,blur:3.5})
const query=defineModel<string>({default:''}),layer=defineModel<string|null>('layer',{default:null})
const emit=defineEmits<{select:[item:GlassSearchItem,layer:GlassSearchLayer];error:[error:unknown];'search-error':[error:unknown,layer:GlassSearchLayer]}>()
type Row={key:string;item:GlassSearchItem;layer:GlassSearchLayer;score:number}
const id=useId(),root=ref<HTMLElement>(),host=ref<HTMLElement>(),clip=ref<HTMLElement>(),body=ref<HTMLElement>(),input=ref<HTMLInputElement>(),room=ref<HTMLElement>(),sizer=ref<HTMLElement>()
const focused=ref(false),hovered=ref(false),rested=ref(false),melting=ref(false),leaving=ref(false),bodyHeight=ref(0),width=ref(0),flow=ref(0),activeIndex=ref(-1),pending=ref<string|null>(null),waiting=ref(0),remote=shallowRef<Record<string,GlassSearchItem[]>>({})
const client=ref(false)
const tempo=ref<GlassTempo>('default'),chosen=computed(()=>props.layers.find(l=>l.value===layer.value)??null),active=computed(()=>query.value!==''||chosen.value!==null)
const glass=computed<GlassOptics>(()=>({...SEARCH_OPTICS,...props.optics,dark:{...SEARCH_OPTICS.dark,...props.optics?.dark}}))
const time=computed(()=>tempo.value==='quick'?SEARCH_QUICK:SEARCH)
const answered=computed(()=>{
  if(!active.value)return{rows:[] as Row[],layers:new Set<GlassSearchLayer>()}
  const typed=fold(query.value.trim()),seen=new Set<string>(),found:Row[]=[]
  for(const l of props.layers){
    if(chosen.value&&l!==chosen.value)continue
    const own=(l.items??[]).map(item=>({item,score:rank(item,typed)})),sent=(remote.value[l.value]??[]).map(item=>({item,score:Math.max(1,rank(item,typed))}))
    for(const{item,score}of[...own,...sent]){const key=`${l.value}:${item.value}`;if(score<=0||seen.has(key))continue;seen.add(key);found.push({key,item,layer:l,score})}
  }
  return{rows:found.sort((a,b)=>b.score-a.score).slice(0,Math.max(1,props.limit)),layers:new Set(found.map(row=>row.layer))}
})
const rows=computed(()=>answered.value.rows),chips=computed(()=>chosen.value?[]:props.layers.filter(l=>answered.value.layers.has(l))),top=computed(()=>rows.value[0])
const completion=computed(()=>{const t=top.value,q=query.value;return t&&q&&q.length<32&&t.item.label.length>q.length&&fold(t.item.label.slice(0,q.length))===fold(q)?t.item.label.slice(q.length):''})
const open=computed(()=>!props.disabled&&active.value&&(rows.value.length>0||waiting.value===0)),last=shallowRef({rows:[] as Row[],chips:[] as readonly GlassSearchLayer[],root:true})
const shown=computed(()=>open.value?{rows:rows.value,chips:chips.value,root:!chosen.value}:last.value)
watch(()=>[open.value,rows.value,chips.value,chosen.value]as const,()=>{if(open.value)last.value={rows:rows.value,chips:chips.value,root:!chosen.value}},{flush:'sync'})
watch(open,(value,old)=>{if(!value&&old)leaving.value=true},{flush:'sync'})
const droplets=computed(()=>{const fit=Math.min(SEARCH_DROPLETS,Math.floor((width.value-SEARCH.bodyMin)/(SEARCH_HEIGHT+SEARCH.gap)));return props.layers.length>1&&fit>1?props.layers.slice(0,fit):[]})
const waitable=computed(()=>(focused.value||hovered.value)&&!active.value&&!props.disabled&&droplets.value.length>0),apart=computed(()=>waitable.value&&rested.value)
const focus=`(var(--glass-drop-out, 1) - ${SEARCH.iconFrom}) / ${Math.max(.01,SEARCH.iconTo-SEARCH.iconFrom)}`
const roomWidth=computed(()=>droplets.value.length*(SEARCH_HEIGHT+SEARCH.gap))
let alive=true,abort:AbortController|undefined,waitTimer:ReturnType<typeof setTimeout>|undefined,meltTimer:ReturnType<typeof setTimeout>|undefined,observer:ResizeObserver|undefined,unheight:(()=>void)|undefined,untempo:(()=>void)|undefined,actionId=0
const tall={x:SEARCH_HEIGHT,v:0}
watch([query,layer,()=>props.layers,client],()=>{
  if(!client.value)return
  abort?.abort();abort=undefined;waiting.value=0
  if(!active.value){remote.value={};return}
  const asked=props.layers.filter(l=>l.search&&(!layer.value||l.value===layer.value));if(!asked.length)return
  const controller=new AbortController(),askedQuery=query.value;abort=controller;waiting.value=asked.length
  for(const l of asked)Promise.resolve().then(()=>l.search!(askedQuery,controller.signal)).then(items=>{if(alive&&!controller.signal.aborted)remote.value={...remote.value,[l.value]:items}},error=>{if(alive&&!controller.signal.aborted)emit('search-error',error,l)}).finally(()=>{if(alive&&!controller.signal.aborted)waiting.value--})
},{immediate:true})
watch([waitable,()=>props.layersAfter],()=>{clearTimeout(waitTimer);rested.value=false;if(waitable.value)waitTimer=setTimeout(()=>{rested.value=true},Math.max(0,props.layersAfter))})
watch(apart,(value,old)=>{clearTimeout(meltTimer);melting.value=!value&&!!old;if(melting.value)meltTimer=setTimeout(()=>{melting.value=false},SEARCH.meltMs)})
watch(()=>[open.value,melting.value,bodyHeight.value,time.value],()=>{unheight?.();if(host.value&&clip.value){const dispose=resizeSearch(host.value,clip.value,tall,SEARCH_HEIGHT+(open.value&&!melting.value?bodyHeight.value:0),open.value,time.value,value=>{leaving.value=value});unheight=typeof dispose==='function'?dispose:undefined}},{flush:'post'})
watch(rows,()=>{activeIndex.value=rows.value.findIndex(row=>!row.item.disabled)},{immediate:true})
function pick(value:string|null){if(props.disabled||pending.value)return;layer.value=value;input.value?.focus({preventScroll:true})}
async function select(row:Row){
  if(props.disabled||row.item.disabled||pending.value)return
  const turn=++actionId,before=query.value;pending.value=row.key
  try{await props.action?.(row.item,row.layer);if(!alive||turn!==actionId)return;emit('select',row.item,row.layer);if(query.value===before)query.value=''}catch(error){if(alive&&turn===actionId)emit('error',error)}finally{if(alive&&turn===actionId)pending.value=null}
}
function keydown(event:KeyboardEvent){
  if(event.isComposing||event.keyCode===229||props.disabled)return
  const atEnd=input.value?.selectionStart===query.value.length&&input.value?.selectionEnd===query.value.length
  if(completion.value&&top.value&&((event.key==='Tab'&&!event.shiftKey)||(event.key==='ArrowRight'&&atEnd))){event.preventDefault();query.value=top.value.item.label}
  else if(event.key==='Backspace'&&!query.value&&chosen.value){event.preventDefault();pick(null)}
  else if(event.key==='Escape'&&(query.value||chosen.value)){event.preventDefault();event.stopPropagation();if(query.value)query.value='';else pick(null)}
  else if((event.key==='ArrowDown'||event.key==='ArrowUp')&&open.value){
    event.preventDefault();const enabled=rows.value.map((r,i)=>!r.item.disabled?i:-1).filter(i=>i>=0);if(!enabled.length)return
    const index=enabled.indexOf(activeIndex.value);activeIndex.value=enabled[(index+(event.key==='ArrowDown'?1:-1)+enabled.length)%enabled.length]
    void nextTick(()=>document.getElementById(`${id}-result-${activeIndex.value}`)?.scrollIntoView({block:'nearest'}))
  }else if(event.key==='Enter'&&open.value&&rows.value[activeIndex.value]){event.preventDefault();void select(rows.value[activeIndex.value])}
}
function pointer(event:PointerEvent){if(props.disabled||(event.target instanceof Element&&event.target.closest('button,input,[role=option]')))return;event.preventDefault();input.value?.focus()}
function measure(){bodyHeight.value=body.value?.offsetHeight??0;width.value=host.value?.offsetWidth??0;flow.value=sizer.value&&room.value&&sizer.value.offsetWidth>room.value.clientWidth+.5?sizer.value.offsetWidth:0}
onMounted(()=>{client.value=true;tempo.value=tempoOf(props.tempo);untempo=onGlassTempo(()=>{tempo.value=tempoOf(props.tempo)});observer=new ResizeObserver(measure);for(const el of[host.value,body.value,room.value,sizer.value])if(el)observer.observe(el);measure()})
watch(()=>props.tempo,()=>{tempo.value=tempoOf(props.tempo)})
onBeforeUnmount(()=>{alive=false;actionId++;abort?.abort();clearTimeout(waitTimer);clearTimeout(meltTimer);observer?.disconnect();unheight?.();untempo?.()})
</script>
<template>
  <div ref="root" class="vetra-search" :class="{'vetra-search-active':open||leaving,'vetra-search-arrive':arrive}" :style="{'--glass-search-from':SEARCH.arriveScale,'--glass-search-ms':`${SEARCH.arriveMs}ms`}" @focusin="focused=true" @focusout="!root?.contains($event.relatedTarget as Node)&& (focused=false)" @pointerenter="$event.pointerType==='mouse'&&(hovered=true)" @pointerleave="hovered=false">
    <div ref="host" data-glass-host="" :data-state="open?'open':'closed'" class="vetra-search-host" :class="`vetra-${material}`" @pointerdown="pointer">
      <GlassLayer :material="material" :tint="tint" :blur="blur" :swell="false" :droplet="apart?'apart':'merged'" :rest-height="SEARCH_HEIGHT" :optics="glass"/>
      <div ref="clip" class="vetra-search-clip">
        <div class="vetra-search-field" :style="{paddingRight:`${apart?roomWidth+8:14}px`,transitionDuration:`${apart?time.rowMs:time.rowBackMs}ms`}">
          <svg class="vetra-search-lens" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <button v-if="chosen" type="button" class="vetra-search-chip" :aria-label="chosen.label" aria-pressed="true" @click="pick(null)"><slot name="layer-icon" :layer="chosen">{{chosen.icon}}</slot>{{chosen.label}}</button>
          <div ref="room" class="vetra-search-input-room">
            <input ref="input" v-model="query" role="combobox" aria-autocomplete="both" aria-haspopup="listbox" :aria-label="label" :aria-expanded="open" :aria-controls="`${id}-results`" :aria-activedescendant="open&&activeIndex>=0?`${id}-result-${activeIndex}`:undefined" :aria-busy="waiting>0||!!pending" :disabled="disabled" :placeholder="placeholder" autocomplete="off" autocorrect="off" :spellcheck="false" enterkeyhint="search" @keydown="keydown"/>
            <span v-if="placeholder" aria-hidden="true" class="vetra-search-placeholder" :style="flow&&!query?{maskImage:'linear-gradient(to right,transparent,#000 14px,#000 calc(100% - 14px),transparent)'}:undefined"><span ref="sizer" class="vetra-search-sizer">{{placeholder}}</span><template v-if="!query"><span v-if="flow" data-glass-marquee="" class="vetra-search-marquee" :style="{'--glass-marquee-duration':`${((flow+SEARCH.flowGap)/Math.max(1,SEARCH.flowSpeed)).toFixed(2)}s`}"><span v-for="half in [0,1]" :key="half" :style="{paddingRight:`${SEARCH.flowGap}px`}">{{placeholder}}</span></span><template v-else>{{placeholder}}</template></template></span>
            <span v-if="completion" aria-hidden="true" class="vetra-search-completion"><span style="visibility:hidden">{{query}}</span><span>{{completion}}</span><small> — {{top?.layer.label}}</small></span>
          </div>
          <span v-if="open&&top&&!melting" :key="top.key" aria-hidden="true" class="vetra-search-best"><slot name="icon" :item="top.item" :layer="top.layer">{{top.item.icon??top.layer.icon}}</slot></span>
        </div>
        <div ref="body">
          <div v-if="open||leaving" class="vetra-search-rule" aria-hidden="true"/>
          <div v-if="(open||leaving)&&shown.chips.length>1" class="vetra-search-chips"><button v-for="l in shown.chips" :key="l.value" type="button" data-glass-pick="" class="vetra-search-chip" :tabindex="open?0:-1" aria-pressed="false" @click="pick(l.value)"><slot name="layer-icon" :layer="l">{{l.icon}}</slot>{{l.label}}</button></div>
          <div :id="`${id}-results`" role="listbox" :aria-label="label" class="vetra-search-results" :class="{'vetra-search-has-rows':open&&rows.length}"><template v-if="open"><div v-for="(row,i) in rows" :id="`${id}-result-${i}`" :key="row.key" role="option" :aria-selected="activeIndex===i" :aria-disabled="row.item.disabled||undefined" :data-disabled="row.item.disabled?'':undefined" :data-highlighted="activeIndex===i?'':undefined" :data-pending="pending===row.key?'':undefined" data-glass-item="" class="vetra-search-row" @pointermove="!row.item.disabled&&(activeIndex=i)" @pointerdown.prevent @click="select(row)"><span aria-hidden="true" class="vetra-search-row-icon"><slot name="icon" :item="row.item" :layer="row.layer">{{row.item.icon??row.layer.icon}}</slot></span><span class="vetra-search-row-copy"><strong>{{row.item.label}}</strong><small v-if="row.item.description">{{row.item.description}}</small></span><span v-if="shown.root" class="vetra-search-layer-name">{{row.layer.label}}</span></div></template></div>
          <div v-if="leaving&&shown.rows.length" aria-hidden="true" class="vetra-search-closing"><div v-for="(row,i) in shown.rows" :key="row.key" class="vetra-search-row" :data-highlighted="i===0?'':undefined"><span class="vetra-search-row-icon"><slot name="icon" :item="row.item" :layer="row.layer">{{row.item.icon??row.layer.icon}}</slot></span><span class="vetra-search-row-copy"><strong>{{row.item.label}}</strong><small>{{row.item.description}}</small></span><span v-if="shown.root" class="vetra-search-layer-name">{{row.layer.label}}</span></div></div>
          <div v-if="open&&!waiting&&!rows.length" class="vetra-search-empty" role="status"><slot name="empty">{{empty}}</slot></div>
        </div>
      </div>
      <button v-for="(l,i) in droplets" :key="l.value" type="button" data-glass-drop="" :aria-label="l.label" :title="l.label" aria-pressed="false" :aria-hidden="!apart||undefined" :tabindex="apart?0:-1" class="vetra-search-drop" :class="{'vetra-search-drop-hidden':!apart}" :style="{right:`${(droplets.length-1-i)*(SEARCH_HEIGHT+SEARCH.gap)}px`,translate:'var(--glass-drop-x, 0px) 0',scale:'var(--glass-drop-size, 1)'}" @click="pick(l.value)"><span aria-hidden="true" data-glass-fallback="" class="vetra-search-drop-fallback"/><span aria-hidden="true" :style="{opacity:`clamp(0, ${focus}, 1)`,scale:`calc(${SEARCH.iconScale} + ${1-SEARCH.iconScale} * clamp(0, ${focus}, 1))`,filter:`blur(calc((1 - clamp(0, ${focus}, 1)) * ${SEARCH.iconBlur}px))`}"><slot name="layer-icon" :layer="l">{{l.icon}}</slot></span></button>
    </div>
  </div>
</template>
