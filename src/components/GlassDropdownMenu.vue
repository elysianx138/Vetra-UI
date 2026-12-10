<script setup lang="ts">
import GlassPopupFrame from './GlassPopupFrame.vue'
import GlassMenuList from './GlassMenuList.vue'
import type{GlassMenuEntry}from'../menuTypes'
import type{GlassTempo}from'../core/engine'
const props=withDefaults(defineProps<{label:string;triggerClass?:string;items:readonly GlassMenuEntry[];over?:'center'|'edge';from?:'top'|'bottom';tempo?:GlassTempo;disabled?:boolean;side?:'top'|'bottom';align?:'start'|'center'|'end';width?:number}>(),{from:'top',align:'center',width:176})
const open=defineModel<boolean>('open',{default:false}),checked=defineModel<string[]>('checked',{default:()=>[]}),radioValues=defineModel<Record<string,string>>('radioValues',{default:()=>({})})
const emit=defineEmits<{select:[item:GlassMenuEntry];'action-error':[error:unknown,item:GlassMenuEntry]}>()
</script>
<template><GlassPopupFrame :key="`${over??'stretch'}-${from}`" v-model:open="open" v-bind="props" :opening="over?'morph':'stretch'" kind="menu" class="vetra-dropdown"><template v-if="$slots.control" #control><slot name="control"/></template><template v-if="$slots.trigger" #trigger><slot name="trigger"/></template><template #default="{close,owner,open:shown}"><GlassMenuList v-model:checked="checked" v-model:radio-values="radioValues" :items="items" :visible="shown" :label="label" :owner="owner" @select="emit('select',$event)" @request-close="close($event)" @action-error="(error,item)=>emit('action-error',error,item)"><template #item="slot"><slot name="item" :item="slot.item"><span>{{slot.item.label??slot.item.id}}</span></slot></template></GlassMenuList></template></GlassPopupFrame></template>
