<script setup lang="ts">
import {ref,watch,onMounted,nextTick,provide,computed} from 'vue'
import {popupKey} from '../popupContext'
import {usePopupSurface,type PopupOptions} from '../usePopupSurface'
import GlassPopupLabel from '../GlassPopupLabel'
const props=withDefaults(defineProps<PopupOptions&{label:string;kind?:'menu'|'dialog';description?:string;triggerClass?:string}>(),{kind:'menu'})
const model=defineModel<boolean>('open',{default:false})
const emit=defineEmits<{opened:[];closed:[]}>()
const trigger=ref<HTMLElement>(),anchor=ref<HTMLCanvasElement>(),panel=ref<HTMLDivElement>(),surface=ref<HTMLCanvasElement>(),hold=ref<HTMLElement>(),shadow=ref<HTMLElement>()
const state=usePopupSurface(trigger,anchor,panel,surface,hold,shadow,()=>props,opened=>{model.value=opened;if(!opened)emit('closed')})
const {id,hydrated,open,closing,side}=state
function focus(last=false){
  const items=panel.value?.querySelectorAll<HTMLElement>(props.kind==='menu'?'[data-vetra-menu-row]:not([aria-disabled=true])':'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]')
  const list=Array.from(items??[]).filter(el=>el.getClientRects().length&&el.closest('[aria-hidden=true]')===null)
  ;(last?list.at(-1):list[0])?.focus({preventScroll:true});if(!list.length)panel.value?.focus({preventScroll:true})
}
async function show(last=false){await state.show();if(open.value){focus(last);emit('opened')}}
async function toggle(){if(open.value)await state.close();else await show()}
function keydown(event:KeyboardEvent){
  if(event.key==='Escape'&&open.value){event.preventDefault();event.stopPropagation();void state.close()}
  else if(props.kind==='menu'&&['ArrowDown','ArrowUp'].includes(event.key)&&event.currentTarget===trigger.value){event.preventDefault();void show(event.key==='ArrowUp')}
  else if(event.key==='Tab'&&open.value&&props.kind==='dialog'){
    const controls=Array.from(panel.value?.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input,select,textarea,[tabindex="0"]')??[]).filter(el=>el.getClientRects().length)
    if(event.shiftKey&&event.target===controls[0]){event.preventDefault();void state.close()}
    else if(!event.shiftKey&&event.target===controls.at(-1)){void state.close(false);trigger.value?.focus({preventScroll:true})}
  }
}
watch(model,value=>{if(!hydrated.value)return;if(value&&!open.value)void show();else if(!value&&open.value)void state.close()})
provide(popupKey,{anchor,trigger,open,disabled:computed(()=>!!props.disabled),id,label:props.label,kind:props.kind,toggle,keydown})
onMounted(()=>{if(model.value)void nextTick(()=>show())})
defineExpose({show,close:state.close,toggle,trigger})
</script>
<template>
  <span class="vetra-popup-root">
    <slot name="control"><button ref="trigger" type="button" class="vetra-popup-trigger vetra-clear" :class="triggerClass" data-glass-host="" :aria-label="label" :aria-haspopup="kind" :aria-expanded="open" :aria-controls="`${id}-panel`" :disabled="disabled" @click="toggle" @keydown="keydown">
      <canvas ref="anchor" aria-hidden="true" class="vetra-popup-canvas"/>
      <span class="vetra-popup-trigger-content"><GlassPopupLabel v-if="opening==='morph'"><slot name="trigger">{{label}}</slot></GlassPopupLabel><slot v-else name="trigger">{{label}}</slot></span>
    </button></slot>
    <Teleport v-if="hydrated" to="body"><div :id="`${id}-panel`" ref="panel" popover="manual" :role="kind==='dialog'?'dialog':undefined" :aria-label="label" :aria-describedby="description?`${id}-description`:undefined" :aria-hidden="closing||undefined" :inert="closing||undefined" tabindex="-1" data-glass-popup="" data-glass-skip="" :data-vetra-popup-owner="id" :data-open="open?'':undefined" :data-ending-style="closing?'':undefined" :data-side="side" class="vetra-popup-panel" :class="`vetra-popup-${kind}`" @keydown="keydown">
      <canvas ref="surface" aria-hidden="true" class="vetra-popup-canvas"/><span ref="hold" aria-hidden="true" data-glass-hold=""/><span ref="shadow" aria-hidden="true" data-glass-card-shadow=""/>
      <p v-if="description" :id="`${id}-description`" class="vetra-sr-only">{{description}}</p>
      <slot :close="state.close" :open="open" :owner="id"/>
    </div></Teleport>
  </span>
</template>
