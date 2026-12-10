<script setup lang="ts">
import{ref,computed}from'vue'
import{GlassButtonGroup,GlassButtonGroupItem,GlassButtonGroupSeparator,GlassDropdownMenu,GlassPopover,GlassMenu,GlassSearch,type GlassMenuEntry,type GlassSearchLayer}from'../src'
const groupedDisabled=ref(false)
const mounted=ref(true),chosen=ref(''),checked=ref<string[]>([]),radios=ref<Record<string,string>>({view:'grid'}),query=ref(''),layer=ref<string|null>(null),actions=ref(0),errors=ref(0),fail=ref(false)
const items:GlassMenuEntry[]=[{id:'copy',label:'Copy'},{id:'disabled',label:'Unavailable',disabled:true},{id:'separator',type:'separator'},{id:'delete',label:'Delete',destructive:true}]
const menu:GlassMenuEntry[]=[{id:'guides',label:'Guides',type:'checkbox'},{id:'grid',label:'Grid',type:'radio',group:'view',value:'grid'},{id:'list',label:'List',type:'radio',group:'view',value:'list'},{id:'export',label:'Export',type:'submenu',children:[{id:'png',label:'PNG'},{id:'svg',label:'SVG'}]}]
const layers:GlassSearchLayer[]=[{value:'local',label:'Local',icon:'L',items:[{value:'glass',label:'Glass Button',keywords:['按钮']},{value:'accent',label:'Şikâyet'},{value:'blocked',label:'Glass Disabled',disabled:true}]},{value:'docs',label:'Docs',icon:'D',items:[{value:'vue',label:'Vue Guide',keywords:['文档']}]},{value:'remote',label:'Remote',icon:'R',search:(q,signal)=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>resolve(q?[{value:q,label:`Remote ${q}`}]:[]),q==='slow'?700:120);signal.addEventListener('abort',()=>{clearTimeout(timer);reject(new DOMException('Aborted','AbortError'))},{once:true})})}]
const state=computed(()=>JSON.stringify({chosen:chosen.value,checked:checked.value,radios:radios.value,query:query.value,layer:layer.value,actions:actions.value,errors:errors.value}))
async function action(item:{label:string}){actions.value++;await new Promise(resolve=>setTimeout(resolve,400));if(fail.value)throw new Error('expected rejection');chosen.value=item.label}
</script>
<template><main style="max-width:760px;margin:30px auto;padding:20px;font-family:system-ui"><button type="button" @click="mounted=!mounted">Toggle mount</button><label><input v-model="fail" type="checkbox">Fail action</label><output data-third-state>{{state}}</output><div v-if="mounted" style="display:flex;flex-direction:column;align-items:flex-start;gap:42px;margin-top:25px">
<GlassButtonGroup label="Toolbar"><GlassButtonGroupItem label="Back" reveal="Back">←</GlassButtonGroupItem><GlassButtonGroupItem disabled @click="chosen='bad'">Disabled</GlassButtonGroupItem><GlassButtonGroupSeparator/><GlassButtonGroupItem @click="chosen='saved'">{{chosen==='saved'?'Saved':'Save'}}</GlassButtonGroupItem></GlassButtonGroup>
<button type="button" @click="groupedDisabled=!groupedDisabled">Toggle grouped disabled</button><GlassDropdownMenu :disabled="groupedDisabled" label="Grouped actions" :items="items" over="center"><template #control><GlassButtonGroup><GlassButtonGroupItem>Publish</GlassButtonGroupItem><GlassButtonGroupSeparator/><GlassButtonGroupItem popup-trigger label="Grouped actions">⌄</GlassButtonGroupItem></GlassButtonGroup></template></GlassDropdownMenu>
<GlassDropdownMenu label="Actions" :items="items" @select="chosen=$event.id"/>
<GlassDropdownMenu label="Morph actions" :items="items" over="center"/>
<GlassPopover label="Reminder" title="Reminder settings" description="Choose when"><template #default="{close}"><button data-glass-pick="" class="vetra-popover-action" @click="chosen='tomorrow';close()">Tomorrow</button><button data-glass-pick="" class="vetra-popover-action" @click="close()">Cancel</button></template></GlassPopover>
<GlassMenu v-model:checked="checked" v-model:radio-values="radios" label="Settings" :items="menu" @select="chosen=$event.id"/>
<GlassSearch v-model="query" v-model:layer="layer" label="Find" placeholder="Find anything" :layers="layers" :layers-after="0" :action="action" style="width:420px" @error="errors++"/>
<button type="button">Next focus</button></div></main></template>
