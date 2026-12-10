<script setup lang="ts">withDefaults(defineProps<{value:string;delay?:number}>(),{delay:0})</script>
<template><span><span class="vetra-sr-only">{{value}}</span><span aria-hidden="true" :style="{'--glass-at':`${delay}s`}"><span v-for="(char,i) in Array.from(value)" :key="i" data-glass-char="" :style="{'--glass-c':i}">{{char}}</span></span></span></template>
