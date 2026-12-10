<script setup lang="ts">
import { computed, ref, useId, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { createMorph, POPUP_CSS, type GlassPopup } from '../core/popup'
import { getGlassEngine, type GlassTempo } from '../core/engine'
import { useFormReset } from '../useFormReset'
export type GlassSelectOption={value:string;label:string;disabled?:boolean}
const model=defineModel<string|null>({default:null})
const props=withDefaults(defineProps<{label:string;options:readonly GlassSelectOption[];placeholder?:string;disabled?:boolean;name?:string;required?:boolean;tempo?:GlassTempo}>(),{placeholder:'请选择'})
const emit=defineEmits<{change:[value:string|null];'update:open':[value:boolean]}>()
const id=useId(),trigger=ref<HTMLButtonElement>(),anchor=ref<HTMLCanvasElement>(),panel=ref<HTMLDivElement>(),surface=ref<HTMLCanvasElement>(),hold=ref<HTMLElement>(),shadow=ref<HTMLElement>(),list=ref<HTMLElement>(),native=ref<HTMLSelectElement>()
const hydrated=ref(false),open=ref(false),closing=ref(false),active=ref(-1),side=ref<'top'|'bottom'>('bottom')
const selected=computed(()=>props.options.find(o=>o.value===model.value)),initial=model.value
let popup:GlassPopup|undefined,untrigger:(()=>void)|undefined,unpanel:(()=>void)|undefined,unfollow:(()=>void)|undefined,observer:ResizeObserver|undefined
let closeTimer:ReturnType<typeof setTimeout>|undefined,typeTimer:ReturnType<typeof setTimeout>|undefined,typeBuffer='',generation=0,alive=true
const hasPopover=()=>!!panel.value&&typeof panel.value.showPopover==='function'
function position(){
  if(!open.value&&!closing.value)return
  const button=trigger.value,box=panel.value;if(!button||!box)return
  const rect=button.getBoundingClientRect(),width=Math.min(button.offsetWidth,innerWidth-24)
  const desired=Math.min(props.options.length*40+12,300),below=innerHeight-rect.bottom-24,above=rect.top-24
  side.value=below<desired&&above>below?'top':'bottom'
  const height=Math.min(desired,Math.max(52,side.value==='bottom'?below:above))
  const left=Math.max(12,Math.min(innerWidth-width-12,rect.left)),top=side.value==='bottom'?rect.bottom+12:rect.top-height-12
  const values={left:`${left}px`,top:`${Math.max(12,top)}px`,width:`${width}px`,maxHeight:`${height}px`}
  for(const [key,value]of Object.entries(values))if(box.style[key as 'left']!==value)box.style[key as 'left']=value
  const listHeight=`${height-12}px`;if(box.style.getPropertyValue('--vetra-select-list-height')!==listHeight)box.style.setProperty('--vetra-select-list-height',listHeight)
  box.dataset.side=side.value
}
function enabled(){return props.options.map((o,i)=>!o.disabled?i:-1).filter(i=>i>=0)}
function highlight(index:number){active.value=index;void nextTick(()=>document.getElementById(`${id}-option-${index}`)?.scrollIntoView({block:'nearest'}))}
async function show(last=false){
  if(props.disabled||!alive)return
  generation++;clearTimeout(closeTimer);closing.value=false;open.value=true;emit('update:open',true)
  await nextTick();if(!alive||!open.value||!panel.value)return
  if(hasPopover()&&!panel.value.matches(':popover-open'))panel.value.showPopover()
  else if(!hasPopover())panel.value.style.display='block'
  position()
  if(!unpanel&&popup&&surface.value&&hold.value&&shadow.value)unpanel=popup.setPanel(surface.value,hold.value,shadow.value)
  unfollow?.();let still=0,previous=''
  unfollow=getGlassEngine()?.drive(dt=>{
    if(!open.value&&!closing.value)return false
    const rect=trigger.value?.getBoundingClientRect(),key=rect?`${rect.left.toFixed(2)}:${rect.top.toFixed(2)}:${rect.width.toFixed(2)}:${rect.height.toFixed(2)}`:''
    still=key===previous?still+dt:0;previous=key;position()
    return still<.25
  })
  const choices=enabled(),current=props.options.findIndex(o=>o.value===model.value&&!o.disabled)
  highlight(current>=0?current:(last?choices.at(-1):choices[0])??-1)
  list.value?.focus({preventScroll:true})
}
function finishClose(turn:number){
  if(!alive||turn!==generation||open.value)return
  closing.value=false;clearTimeout(closeTimer);unfollow?.();unfollow=undefined
  if(hasPopover()&&panel.value?.matches(':popover-open'))panel.value.hidePopover()
  else if(panel.value&&!hasPopover())panel.value.style.display='none'
}
async function close(restore=true){
  if(!open.value)return
  open.value=false;closing.value=true;emit('update:open',false);const turn=++generation
  if(restore)trigger.value?.focus({preventScroll:true})
  await nextTick();if(!alive||turn!==generation||open.value)return
  const animations=hold.value?.getAnimations()??[]
  if(animations.length)void Promise.allSettled(animations.map(a=>a.finished)).then(()=>finishClose(turn))
  else closeTimer=setTimeout(()=>finishClose(turn),matchMedia('(prefers-reduced-motion: reduce)').matches?0:180)
  // The original controller finishes its hold when the glass has returned (including context loss).
  // Keep that lifetime instead of truncating the animation with a separate timeout.
}
function choose(index:number){const option=props.options[index];if(props.disabled||!option||option.disabled)return;model.value=option.value;emit('change',model.value);void close()}
function typeahead(char:string){
  clearTimeout(typeTimer);typeBuffer+=char.toLocaleLowerCase();typeTimer=setTimeout(()=>{typeBuffer=''},700)
  const choices=enabled(),start=choices.indexOf(active.value),rotated=[...choices.slice(start+1),...choices.slice(0,start+1)]
  const search=Array.from(typeBuffer).every(c=>c===typeBuffer[0])?typeBuffer[0]:typeBuffer
  const found=rotated.find(i=>props.options[i].label.toLocaleLowerCase().startsWith(search));if(found!==undefined)highlight(found)
}
function keydown(event:KeyboardEvent){
  if(props.disabled)return
  if(event.key==='Escape'&&open.value){event.preventDefault();event.stopPropagation();void close();return}
  if(event.key==='Tab'&&open.value){void close(false);trigger.value?.focus({preventScroll:true});return}
  if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
    event.preventDefault();if(!open.value){void show(event.key==='ArrowUp'||event.key==='End');return}
    const choices=enabled();if(!choices.length)return
    const index=choices.indexOf(active.value)
    highlight(event.key==='Home'?choices[0]:event.key==='End'?choices[choices.length-1]:choices[(index+(event.key==='ArrowDown'?1:-1)+choices.length)%choices.length]);return
  }
  if(event.key==='Enter'||event.key===' '){event.preventDefault();if(open.value)choose(active.value);else void show();return}
  if(event.key.length===1&&!event.ctrlKey&&!event.altKey&&!event.metaKey){event.preventDefault();if(!open.value)void show().then(()=>typeahead(event.key));else typeahead(event.key)}
}
function outside(event:Event){const path=event.composedPath();if(open.value&&!path.includes(trigger.value!)&&!path.includes(panel.value!))void close(false)}
watch(()=>props.tempo,value=>popup?.setTempo(value))
watch(()=>props.disabled,value=>{if(value)void close()})
watch(()=>props.options,()=>{if(open.value){position();if(props.options[active.value]?.disabled||!props.options[active.value])highlight(enabled()[0]??-1)}},{deep:true,flush:'post'})
useFormReset(native,()=>{model.value=initial;void close(false)})
onMounted(async()=>{
  if(!document.querySelector('style[data-vetra-popup]')){const style=document.createElement('style');style.dataset.vetraPopup='';style.textContent=POPUP_CSS;document.head.append(style)}
  popup=createMorph(true,'stretch','top');popup.setTempo(props.tempo)
  if(anchor.value)untrigger=popup.setTrigger(anchor.value)
  hydrated.value=true;await nextTick();if(!alive)return
  observer=new ResizeObserver(()=>{if(open.value||closing.value)position()});if(trigger.value)observer.observe(trigger.value)
  document.addEventListener('pointerdown',outside,true);document.addEventListener('focusin',outside,true)
  window.addEventListener('resize',position);window.addEventListener('scroll',position,true)
})
onBeforeUnmount(()=>{alive=false;generation++;clearTimeout(closeTimer);clearTimeout(typeTimer);observer?.disconnect();unfollow?.();unpanel?.();untrigger?.();document.removeEventListener('pointerdown',outside,true);document.removeEventListener('focusin',outside,true);window.removeEventListener('resize',position);window.removeEventListener('scroll',position,true)})
</script>
<template>
  <div class="vetra-select">
    <label :id="`${id}-label`" :for="`${id}-trigger`">{{label}}</label>
    <button :id="`${id}-trigger`" ref="trigger" type="button" role="combobox" aria-haspopup="listbox" :aria-labelledby="`${id}-label`" :aria-expanded="open" :aria-controls="`${id}-list`" :disabled="disabled" data-glass-host="" class="vetra-select-trigger vetra-clear" @click="open?close():show()" @keydown="keydown">
      <canvas ref="anchor" aria-hidden="true" style="position:absolute;z-index:-1;max-width:none;pointer-events:none;width:0;height:0" />
      <span>{{selected?.label??placeholder}}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
    </button>
    <select ref="native" class="vetra-sr-only" tabindex="-1" aria-hidden="true" :name="name" :value="model??''" :disabled="disabled" :required="required" @change="model=($event.target as HTMLSelectElement).value||null" @invalid.prevent="trigger?.focus()"><option value="" :disabled="required">{{placeholder}}</option><option v-for="option in options" :key="option.value" :value="option.value" :disabled="option.disabled">{{option.label}}</option></select>
    <Teleport v-if="hydrated" to="body">
      <div :id="`${id}-popup`" ref="panel" popover="manual" class="vetra-select-panel" data-glass-popup="" data-glass-skip="" :data-open="open?'':undefined" :data-ending-style="closing?'':undefined" :data-side="side" @keydown="keydown">
        <canvas ref="surface" aria-hidden="true" style="position:absolute;z-index:-1;max-width:none;pointer-events:none;width:0;height:0" /><span ref="hold" aria-hidden="true" data-glass-hold="" /><span ref="shadow" aria-hidden="true" data-glass-card-shadow="" />
        <div :id="`${id}-list`" ref="list" role="listbox" tabindex="-1" :aria-labelledby="`${id}-label`" :aria-activedescendant="active>=0?`${id}-option-${active}`:undefined" class="vetra-select-list">
          <div v-for="(option,index) in options" :id="`${id}-option-${index}`" :key="option.value" role="option" :aria-selected="model===option.value" :aria-disabled="option.disabled||undefined" :data-disabled="option.disabled?'':undefined" :data-selected="model===option.value?'':undefined" :data-highlighted="active===index?'':undefined" :style="{'--glass-i':index}" class="vetra-select-option" @pointermove="!option.disabled&&highlight(index)" @click="choose(index)"><slot name="option" :option="option">{{option.label}}</slot></div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
