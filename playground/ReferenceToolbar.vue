<script setup lang="ts">
import {GlassButtonGroup,GlassButtonGroupItem,GlassMenu,GlassDropdownMenu,type GlassMenuEntry} from '../src'
import Icon from './ReferenceIcon'
withDefaults(defineProps<{dropdown?:boolean}>(),{dropdown:false})
const entries:GlassMenuEntry[]=[{id:'mail',label:'Mark as read'},{id:'tag',label:'Add label'},{id:'mute',label:'Mute thread'},{id:'line',type:'separator'},{id:'delete',label:'Delete',destructive:true}]
</script>
<template>
 <GlassButtonGroup label="Message" class="reference-toolbar">
  <GlassButtonGroup class="reference-dark"><GlassButtonGroupItem reveal="Back"><Icon name="left"/></GlassButtonGroupItem></GlassButtonGroup>
  <GlassButtonGroup><GlassButtonGroupItem reveal="Archive" class="reference-word"><Icon name="archive"/></GlassButtonGroupItem><GlassButtonGroupItem reveal="Report" class="reference-word"><Icon name="flag"/></GlassButtonGroupItem></GlassButtonGroup>
  <GlassButtonGroup material="clear"><GlassButtonGroupItem reveal="Snooze"><Icon name="clock"/></GlassButtonGroupItem></GlassButtonGroup>
  <component :is="dropdown?GlassDropdownMenu:GlassMenu" label="More" :items="entries" :over="dropdown?'center':undefined" align="end">
   <template #control><GlassButtonGroup><GlassButtonGroupItem popup-trigger class="reference-icon-only"><Icon name="more"/></GlassButtonGroupItem></GlassButtonGroup></template>
   <template #item="{item}"><Icon :name="item.id as 'mail'|'tag'|'mute'|'delete'"/><span>{{item.label}}</span></template>
  </component>
 </GlassButtonGroup>
</template>
<style>
.reference-toolbar{max-width:100%}.vetra-button-group.reference-dark{background:#171717;color:white}.reference-icon-only{padding-inline:0!important}.reference-scene{container-type:inline-size}.reference-word{--glass-open:1}@container(max-width:440px){.reference-word{--glass-open:0}}
</style>
