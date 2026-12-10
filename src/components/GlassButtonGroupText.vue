<script setup lang="ts">import{inject}from'vue';import{buttonGroupKey}from'../buttonGroupContext';const group=inject(buttonGroupKey,undefined)</script>
<template><span class="vetra-group-text" :class="`vetra-group-item-${group?.size.value??'md'}`"><slot/></span></template>
