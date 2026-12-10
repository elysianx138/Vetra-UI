<script setup lang="ts">
import GlassPopupFrame from './GlassPopupFrame.vue'
import type{GlassTempo}from'../core/engine'
const props=withDefaults(defineProps<{label:string;triggerClass?:string;title?:string;description?:string;from?:'top'|'bottom';over?:'center'|'edge';side?:'top'|'bottom';align?:'start'|'center'|'end';tempo?:GlassTempo;disabled?:boolean;width?:number}>(),{from:'bottom',over:'center',side:'bottom',align:'center',width:288})
const open=defineModel<boolean>('open',{default:false})
</script>
<template><GlassPopupFrame :key="from" v-model:open="open" v-bind="props" opening="morph" kind="dialog" class="vetra-popover"><template v-if="$slots.control" #control><slot name="control"/></template><template v-if="$slots.trigger" #trigger><slot name="trigger"/></template><template #default="{close,owner}"><div data-glass-list="" class="vetra-popover-content" :data-vetra-popup-owner="owner"><h2 v-if="title">{{title}}</h2><p v-if="description">{{description}}</p><slot :close="close" :open="open"/></div></template></GlassPopupFrame></template>
