<script setup lang="ts">
import { ref, watch } from 'vue'
const props = defineProps<{ value: string | number }>()
const turn = ref(0)
watch(() => props.value, () => turn.value++)
</script>
<template>
  <template v-if="turn === 0">{{ value }}</template>
  <template v-else>
    <span :key="turn" aria-hidden="true"><span v-for="(char, i) in Array.from(String(value))" :key="i" data-glass-letter="" :style="{ '--glass-c': i }">{{ char }}</span></span>
    <span class="vetra-sr-only">{{ value }}</span>
  </template>
</template>
