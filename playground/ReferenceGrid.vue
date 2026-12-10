<script setup lang="ts">
withDefaults(defineProps<{rows?:number}>(),{rows:7})
function fade(col:number,row:number,rows:number){return Math.min(1,Math.max(0,(1-Math.hypot((col-6)/6.5,(row-(rows-1)/2)/(rows/2)))/.45))}
</script>
<template><div aria-hidden="true" class="reference-grid"><span v-for="i in 13*rows" :key="i" :style="{opacity:fade((i-1)%13,Math.floor((i-1)/13),rows)}"><i/><b/></span></div></template>
<style>
.reference-grid{position:absolute;left:50%;top:50%;z-index:-1;display:grid;grid-template-columns:repeat(13,40px);transform:translate(-50%,-50%);pointer-events:none}.reference-grid>span{position:relative;width:40px;height:40px}.reference-grid i{position:absolute;left:0;right:0;top:0;height:1px;background:rgb(0 0 0/.1)}.reference-grid b{position:absolute;top:0;bottom:0;left:0;width:1px;background:rgb(0 0 0/.1)}
</style>
