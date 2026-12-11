export const buttonCode = `<script setup lang="ts">
import { ref } from 'vue'
import { GlassButton } from 'vetra-ui'
import 'vetra-ui/style.css'
const saved = ref(false)
</script>

<template>
  <GlassButton size="lg" @click="saved = !saved">
    {{ saved ? 'Saved' : 'Save idea' }}
  </GlassButton>
</template>`
export const dropdownCode = `<script setup lang="ts">
import { ref } from 'vue'
import { GlassDropdownMenu, type GlassMenuEntry } from 'vetra-ui'
import 'vetra-ui/style.css'
const selected = ref('Not selected yet')
const items: GlassMenuEntry[] = [
  { id: 'copy', label: 'Copy' },
  { id: 'duplicate', label: 'Create a copy' },
  { id: 'delete', label: 'Delete', destructive: true },
]
</script>

<template>
  <GlassDropdownMenu label="Project actions" :items="items"
    @select="selected = $event.label ?? $event.id" />
  <p role="status">{{ selected }}</p>
</template>`
export const groupCode = `<script setup lang="ts">
import { GlassDropdownMenu, GlassButtonGroup, GlassButtonGroupItem,
  GlassButtonGroupSeparator } from 'vetra-ui'
import 'vetra-ui/style.css'
const items = [{ id: 'draft', label: 'Save as draft' }, { id: 'preview', label: 'Preview' }]
function save() { console.log('Connect your save logic here') }
</script>

<template>
  <GlassDropdownMenu label="More actions" :items="items" over="center">
    <template #control>
      <GlassButtonGroup label="Project actions">
        <GlassButtonGroupItem @click="save">Save</GlassButtonGroupItem>
        <GlassButtonGroupSeparator />
        <GlassButtonGroupItem popup-trigger label="More actions">⌄</GlassButtonGroupItem>
      </GlassButtonGroup>
    </template>
  </GlassDropdownMenu>
</template>`
export const aiCode = `Integrate Vetra UI into my Vue 3.5 project.
First check the local tgz path I provide and the existing project structure.
Import vetra-ui/style.css alongside the components.
Use only the documented Vue API; do not introduce React or a React bridge.
Start with a working GlassButton example. Do not invent components that are not yet available.
Preserve my existing business logic and connect demo actions to my real functions.
Check types, build, interactions, and cleanup on unmount. Test unverified platforms separately.
Follow the MIT license and retain upstream and third-party notices.`
