# Fourth-wave Vue adapters (Alpha)

These adapters are exported locally. Full upstream API and demo parity is still in progress; see MIGRATION.md. Import `vetra-ui/style.css` in consumers.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { GlassInput, GlassInputError, GlassDialog, GlassAccordion, GlassDateReel, GlassToaster, createGlassToaster } from 'vetra-ui'
const email = ref('')
const open = ref(false)
const expanded = ref<string[]>([])
const date = ref('2026-12-11T14:30')
const toaster = createGlassToaster()
const items = [{value: 'intro', title: 'Introduction', content: 'Panel content'}]
</script>
<template>
  <form data-slot="field" @submit.prevent>
    <GlassInput v-model="email" name="email" type="email" required aria-label="Email" />
    <GlassInputError match="typeMismatch">Enter a valid email.</GlassInputError>
    <button>Submit</button>
  </form>
  <button @click="open = true">Open</button>
  <GlassDialog v-model="open" title="Confirm" description="Save your changes?">
    <template #footer="{close}"><button @click="close">Cancel</button></template>
  </GlassDialog>
  <GlassAccordion v-model="expanded" :items="items" variant="pills" />
  <GlassDateReel v-model="date" mode="datetime" name="scheduledAt" />
  <button @click="toaster.push({title:'Saved', duration:5000})">Notify</button>
  <GlassToaster :toaster="toaster" />
</template>
```

- Input: `size`, `clearable`, `clearLabel`, `shake`, `disabled`, `readonly`, `material`, `tint`, `blur`, `optics`; native attributes go to the input. Slots: `start`, `end`. Emits `update:modelValue` and `clear`. `class` and `style` apply to the glass host; `inputClass` styles the native input. Native invalid events activate matching error pills inside a `data-slot="field"` container. Error exposes `show()` and supports `show`, `hideAfter`, `match`, `shownChange`.
- Dialog: controlled boolean model, required `title`, optional `description`, `alert`, `dim`, `tint`, `blur`, `optics`, `closeLabel`. Slots: default, icon, footer; content/footer receive `close`. A dialog uses native browser modal behavior. Alert ignores backdrop dismissal, while Escape cancels by default. `dismissible=false` blocks dismissal; `modal=false` makes a non-modal dialog. `initialFocus` selects a focus target with a CSS selector and selects its text if it is an input.
- Accordion: array model, `items` (`value`, `title`, `content`, `disabled`), `multiple`, `variant` (`pills`/`tiles`), `bounce`, `quick`, `tint`, `blur`, `optics`. Default content slot receives `item`. Arrow/Home/End keys navigate enabled triggers; Escape closes pill panels. `controls` adds previous/next/close, with `previousLabel`, `nextLabel`, `closeLabel`; the `controls` slot exposes these actions. `collapsible=false` keeps the last panel open. `keepMounted` preserves closed content; otherwise it leaves after the exit. `tempo` follows the engine default; `quick` is an optional override.
- Date Reel: ISO string model (`YYYY-MM-DD`, `HH:mm`, or `YYYY-MM-DDTHH:mm`), `mode`, `locale` for segment order and names, `hourCycle` (12/24), `seconds`, `intro`, `min`, `max`, `required`, `unavailable(iso)`, `minuteStep`, `years` tuple, `disabled`, `readonly`, `name`, `label`. Keyboard arrows/page keys and Home/End operate the focused segment. A visually hidden native date/time input carries form value and validity. Arrow keys, numeric keys and left/right focus navigation operate segments; dragging commits when the reel settles.
- Toaster: create one controller per application/request with `createGlassToaster()`. `push({title, description?, duration?, action?})` returns an id; `dismiss(id?)` dismisses one/all. Duration zero persists. Action is `{label,onClick}`. Host props: `side`, `align`, `expanded`, `gather`, `offset`, `label`, `clearLabel`, `lessLabel`. Queues have no module-global shared state. Mounted regions register placement to dismiss another queue at a different position. `maxVisible` defaults to 3. `shortcut` defaults to F6 (false disables it); Escape returns focus. `update(id, patch)` changes a notification in place. `promise(work, {loading, success, error})` updates one notification; it returns the task result and rejects on failure, so handle rejection in your caller. `type` supports success/info/warning/error/loading; errors use an assertive announcement. Multiple pause causes are combined.

Run `pnpm dev`, then open `/fourth-validation.html` for the integration fixture. The local website includes all five adapters at `/#/components`, with individual detail pages. See the current deployment status in VALIDATION.md.
