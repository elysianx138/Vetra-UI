<script setup lang="ts">
import {ref,watch,nextTick,onBeforeUnmount,type ComponentPublicInstance,type VNode} from 'vue'
import GlassCard from './GlassCard.vue'
import {SURFACE_CARD} from '../core/popup'
import type {GlassMenuEntry} from '../menuTypes'
const props=withDefaults(defineProps<{items:readonly GlassMenuEntry[];label:string;owner:string;nested?:boolean;visible?:boolean}>(),{visible:true})
defineSlots<{item?:(props:{item:GlassMenuEntry})=>VNode[]}>()
const checked=defineModel<string[]>('checked',{default:()=>[]}),radioValues=defineModel<Record<string,string>>('radioValues',{default:()=>({})})
const emit=defineEmits<{select:[item:GlassMenuEntry];'request-close':[restore:boolean];back:[];'action-error':[error:unknown,item:GlassMenuEntry]}>()
const root=ref<HTMLElement>(),active=ref<string>(),sub=ref<string|null>(null),pending=ref<string|null>(null)
const rowRefs=new Map<string,HTMLElement>(),subRefs=new Map<string,HTMLElement>()
let alive=true,hoverTimer:ReturnType<typeof setTimeout>|undefined
function registerRow(id:string,value:unknown){if(value)rowRefs.set(id,value as HTMLElement);else rowRefs.delete(id)}
function registerSub(id:string,value:unknown){if(value)subRefs.set(id,(value as ComponentPublicInstance).$el);else subRefs.delete(id)}
function enabled(){return props.items.filter(item=>!item.disabled&&item.type!=='separator'&&item.type!=='label')}
function mark(item:GlassMenuEntry){return item.type==='checkbox'?checked.value.includes(item.id):item.type==='radio'?radioValues.value[item.group??'default']===(item.value??item.id):undefined}
function focusItem(item:GlassMenuEntry|undefined){if(!item)return;active.value=item.id;rowRefs.get(item.id)?.focus({preventScroll:true})}
function focusEdge(last=false){const list=enabled();focusItem(last?list.at(-1):list[0])}
async function showSub(item:GlassMenuEntry,focus=false){
  if(item.disabled||!item.children?.length)return
  clearTimeout(hoverTimer);sub.value=item.id;await nextTick();if(!alive||sub.value!==item.id)return
  const pane=subRefs.get(item.id),row=rowRefs.get(item.id);if(!pane||!row)return
  if(typeof pane.showPopover==='function'){if(!pane.matches(':popover-open'))pane.showPopover()}else pane.style.display='block'
  const rect=row.getBoundingClientRect(),w=Math.min(224,innerWidth-24)
  pane.style.width=`${w}px`;pane.style.maxHeight=`${innerHeight-24}px`
  const height=Math.min(pane.offsetHeight,innerHeight-24)
  pane.style.left=`${Math.max(12,rect.right+14+w<=innerWidth-12?rect.right+14:rect.left-w-14)}px`;pane.style.top=`${Math.max(12,Math.min(innerHeight-height-12,rect.top-6))}px`
  if(focus) pane.querySelector<HTMLElement>('[data-vetra-menu-row]:not([aria-disabled=true])')?.focus({preventScroll:true})
}
function hideSub(focus=false){const old=sub.value;sub.value=null;if(focus&&old)rowRefs.get(old)?.focus({preventScroll:true})}
function hover(item:GlassMenuEntry,event:PointerEvent){if(event.pointerType!=='mouse'||item.disabled)return;clearTimeout(hoverTimer);active.value=item.id;if(item.type==='submenu')void showSub(item);else hideSub()}
function cancelHover(){clearTimeout(hoverTimer)}
function leave(){if(sub.value)hoverTimer=setTimeout(()=>hideSub(),300)}
async function select(item:GlassMenuEntry){
  if(item.disabled||pending.value)return
  if(item.type==='submenu'){await showSub(item,true);return}
  if(item.type==='checkbox')checked.value=checked.value.includes(item.id)?checked.value.filter(id=>id!==item.id):[...checked.value,item.id]
  if(item.type==='radio')radioValues.value={...radioValues.value,[item.group??'default']:item.value??item.id}
  pending.value=item.id
  try{await item.action?.();if(!alive)return;emit('select',item);if(item.closeOnSelect??(item.type!=='checkbox'&&item.type!=='radio'))emit('request-close',true)}
  catch(error){if(alive)emit('action-error',error,item)}finally{if(alive)pending.value=null}
}
function keydown(event:KeyboardEvent){
  const list=enabled(),target=(event.target as HTMLElement).closest<HTMLElement>('[data-vetra-menu-row]'),index=list.findIndex(item=>item.id===target?.dataset.vetraMenuRow)
  if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){event.preventDefault();event.stopPropagation();focusItem(event.key==='Home'?list[0]:event.key==='End'?list.at(-1):list[(index+(event.key==='ArrowDown'?1:-1)+list.length)%list.length]);return}
  const rtl=root.value&&getComputedStyle(root.value).direction==='rtl'
  if(event.key===(rtl?'ArrowLeft':'ArrowRight')&&list[index]?.type==='submenu'){event.preventDefault();event.stopPropagation();void showSub(list[index],true);return}
  if(props.nested&&(event.key==='Escape'||event.key===(rtl?'ArrowRight':'ArrowLeft'))){event.preventDefault();event.stopPropagation();emit('back');return}
  if(event.key==='Tab'){event.stopPropagation();emit('request-close',true);return}
  if(event.key.length===1&&!event.ctrlKey&&!event.altKey&&!event.metaKey&&event.key!==' '){
    const ordered=[...list.slice(index+1),...list.slice(0,index+1)],item=ordered.find(item=>(item.label??item.id).toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase()));if(item){event.preventDefault();focusItem(item)}
  }
}
watch(()=>props.visible,value=>{if(!value)hideSub()})
watch(()=>props.items,()=>{if(sub.value&&!props.items.some(item=>item.id===sub.value))hideSub()})
onBeforeUnmount(()=>{alive=false;clearTimeout(hoverTimer)})
defineExpose({focusEdge})
</script>
<template>
  <div ref="root" role="menu" :aria-label="label" data-glass-list="" class="vetra-menu-list" @keydown="keydown" @pointerleave="leave" @pointerenter="cancelHover">
    <template v-for="(item,i) in items" :key="item.id">
      <span v-if="item.type==='separator'" role="separator" data-glass-item="" class="vetra-menu-separator" :style="{'--glass-i':i}"/>
      <span v-else-if="item.type==='label'" class="vetra-menu-label">{{item.label}}</span>
      <button v-else :ref="el=>registerRow(item.id,el)" type="button" :role="item.type==='checkbox'?'menuitemcheckbox':item.type==='radio'?'menuitemradio':'menuitem'" tabindex="-1" :data-vetra-menu-row="item.id" data-glass-item="" :data-disabled="item.disabled?'':undefined" :aria-disabled="item.disabled||undefined" :aria-checked="mark(item)" :aria-busy="pending===item.id||undefined" :aria-haspopup="item.type==='submenu'?'menu':undefined" :aria-expanded="item.type==='submenu'?sub===item.id:undefined" :data-highlighted="active===item.id?'':undefined" :data-destructive="item.destructive?'':undefined" :data-open="sub===item.id?'':undefined" :style="{'--glass-i':i}" class="vetra-menu-item" @focus="active=item.id" @pointermove="hover(item,$event)" @click="select(item)">
        <slot name="item" :item="item"><span>{{item.label??item.id}}</span></slot><span v-if="item.shortcut" class="vetra-menu-shortcut">{{item.shortcut}}</span><span v-if="mark(item)" aria-hidden="true" class="vetra-menu-indicator">{{item.type==='radio'?'●':'✓'}}</span><span v-if="item.type==='submenu'" class="vetra-menu-indicator" aria-hidden="true">›</span>
      </button>
      <Teleport v-if="item.type==='submenu'" to="body"><Transition name="vetra-submenu"><GlassCard v-if="sub===item.id" :ref="el=>registerSub(item.id,el)" v-bind="SURFACE_CARD" popover="manual" data-glass-skip="" :data-vetra-popup-owner="owner" class="vetra-submenu" @pointerenter="cancelHover" @pointerleave="leave"><GlassMenuList v-model:checked="checked" v-model:radio-values="radioValues" :items="item.children??[]" :label="item.label??item.id" :owner="owner" nested @select="emit('select',$event)" @request-close="emit('request-close',$event)" @back="hideSub(true)" @action-error="(error,entry)=>emit('action-error',error,entry)"><template #item="slot"><slot name="item" :item="slot.item"><span>{{slot.item.label??slot.item.id}}</span></slot></template></GlassMenuList></GlassCard></Transition></Teleport>
    </template>
  </div>
</template>
