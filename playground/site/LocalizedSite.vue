<script setup lang="ts">
import { locale } from './locale'
import EnglishSite from './SiteApp.en.vue'
import ChineseSite from './SiteApp.vue'
</script>
<template><component :is="locale === 'zh-CN' ? ChineseSite : EnglishSite" /></template>
