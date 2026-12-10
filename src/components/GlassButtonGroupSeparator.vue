<script setup lang="ts">import{inject}from'vue';import{buttonGroupKey}from'../buttonGroupContext';const group=inject(buttonGroupKey,undefined)</script>
<template><span role="separator" :aria-orientation="group?.vertical.value?'horizontal':'vertical'" class="vetra-group-separator" :class="{'vetra-group-separator-horizontal':group?.vertical.value}"/></template>
