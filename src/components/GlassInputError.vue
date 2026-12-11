<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, nextTick, useId } from 'vue'
import { INPUT_ERROR, springCurve, reduced, now } from '../core/input'
const props=withDefaults(defineProps<{show?:boolean;match?:keyof ValidityState;hideAfter?:number}>(),{hideAfter:2000})
const emit=defineEmits<{'shownChange':[shown:boolean]}>()
const id=useId(),active=ref(props.show??false),anchor=ref<HTMLElement>(),pills=ref<{id:number;leaving:boolean}[]>([])
const nodes=new Map<number,HTMLElement>(),animations=new Map<number,Animation>()
let replacing=false,alive=true,born=-Infinity,count=0,timer:ReturnType<typeof setTimeout>|undefined,control:HTMLInputElement|null=null
function leave(id:number){const p=pills.value.find(p=>p.id===id),el=nodes.get(id);if(!p||p.leaving||!el)return;p.leaving=true;if(!replacing&&!pills.value.some(p=>!p.leaving))emit('shownChange',false);const arrival=animations.get(id);if(arrival?.playState==='running')arrival.commitStyles();arrival?.cancel();const l=INPUT_ERROR.leave;const a=now(el.animate(reduced()?[{opacity:0}]:[{opacity:0,transform:`translateY(${l.y}px) scale(${l.scale})`,filter:`blur(${l.blur}px)`}],{duration:reduced()?150:l.ms,easing:l.ease,fill:'forwards'}));animations.set(id,a);a.onfinish=()=>{pills.value=pills.value.filter(p=>p.id!==id);animations.delete(id);nodes.delete(id)}}
async function show(){if(!alive)return;born=performance.now();active.value=true;clearTimeout(timer);replacing=true;for(const p of pills.value)leave(p.id);replacing=false;const id=++count;pills.value.push({id,leaving:false});emit('shownChange',true);await nextTick();if(!alive)return;const el=nodes.get(id);if(!el)return;const f=INPUT_ERROR.from,c=springCurve(INPUT_ERROR.spring);animations.set(id,now(el.animate(reduced()?[{opacity:0},{opacity:1}]:[{opacity:0,transform:`translateY(${f.y}px) scale(${f.scale})`,filter:`blur(${f.blur}px)`},{opacity:1,transform:'translateY(0px) scale(1)',filter:'blur(0px)'}],{duration:reduced()?150:c.ms,easing:reduced()?'ease-out':c.easing})));if(props.hideAfter)timer=setTimeout(()=>leave(id),props.hideAfter)}
function matches(){return !!control&&(props.match?control.validity[props.match]:!control.validity.valid)}
function changed(){if(!matches()){active.value=false;clearTimeout(timer);for(const p of pills.value)leave(p.id)}}
function failed(){if(matches()&&performance.now()-born>100)void show()}
function reset(){active.value=false;clearTimeout(timer);for(const p of pills.value)leave(p.id)}
watch(()=>props.show,v=>{if(v)void show();else{active.value=false;clearTimeout(timer);for(const p of pills.value)leave(p.id)}})
onMounted(()=>{control=anchor.value?.closest('[data-slot="field"]')?.querySelector('input')??null;control?.addEventListener('invalid',failed);control?.addEventListener('input',changed);control?.addEventListener('vetra-reset',reset);if(control)control.setAttribute('aria-describedby',`${control.getAttribute('aria-describedby')??''} ${id}`.trim());if(props.show)void show()})
onBeforeUnmount(()=>{alive=false;clearTimeout(timer);control?.removeEventListener('invalid',failed);control?.removeEventListener('input',changed);control?.removeEventListener('vetra-reset',reset);if(control){const ids=(control.getAttribute('aria-describedby')??'').split(' ').filter(v=>v!==id).join(' ');if(ids)control.setAttribute('aria-describedby',ids);else control.removeAttribute('aria-describedby');}for(const a of animations.values())a.cancel();nodes.clear()})
defineExpose({show})
</script>
<template><div ref="anchor" class="vetra-input-error"><span :role="active?'alert':undefined" :id="id" class="vetra-sr-only"><slot v-if="active" /></span><div aria-hidden="true" class="vetra-input-pills"><span v-for="p in pills" :key="p.id" :ref="el=>{if(el)nodes.set(p.id,el as HTMLElement)}" class="vetra-input-pill"><slot /></span></div></div></template>
