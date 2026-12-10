# Vetra UI

Native Vue 3 liquid-glass components, based on the original [Liquid Glass](https://github.com/bilalgursen/liquid-glass) rendering and motion foundation.

[简体中文](./README.md) · [Compatibility](./COMPATIBILITY.md) · [Migration status](./MIGRATION.md) · [Validation](./VALIDATION.md)

![Vetra UI components rendered in Vue](./docs/assets/showcase.png)

**0.3.0-alpha.0.** This is an independent Vue adaptation, not an official upstream release. The library preserves upstream shaders, optics and springs, with native Vue state, models, slots and lifecycles. No React runtime, React bridge, Three.js or Tailwind requirement.

The npm package has **not** been published. Do not assume `pnpm add vetra-ui` from the public registry installs this project. The repository and hosted demo are not yet publicly launched.

## Try locally

```sh
pnpm install
pnpm dev
```

Open the address printed by Vite. Expand “更多变体” below each example to explore materials, tint, sizes, icons and interaction variants. The current showcase examples are in Chinese; this English README is the international entry point.

## Use in a Vue app

Create a real package from this repository:

```sh
pnpm pack --pack-destination artifacts
```

Install that file in your application:

```sh
pnpm add /path/to/vetra-ui-0.3.0-alpha.0.tgz
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { GlassButtonGroup, GlassButtonGroupItem, GlassDropdownMenu, GlassPopover, GlassMenu, GlassSearch } from 'vetra-ui'
import 'vetra-ui/style.css'

const query = ref('')
const items = [{ id: 'copy', label: 'Duplicate' }, { id: 'delete', label: 'Delete', destructive: true }]
const layers = [{ value: 'local', label: 'Components', items: [{ value: 'button', label: 'Glass Button' }] }]
</script>

<template>
  <GlassButtonGroup label="Tools">
    <GlassButtonGroupItem>Save</GlassButtonGroupItem>
    <GlassButtonGroupItem>Share</GlassButtonGroupItem>
  </GlassButtonGroup>
  <GlassDropdownMenu label="Actions" :items="items" @select="console.log($event.id)" />
  <GlassPopover label="Remind me" title="When?">
    <template #default="{ close }"><button @click="close()">Tomorrow</button></template>
  </GlassPopover>
  <GlassMenu label="Settings" :items="items" />
  <GlassSearch v-model="query" label="Find" :layers="layers" />
</template>
```

## Available families

Button, Action Button, Button Group, Tabs, Badge, Card, Slide to Confirm, Slider, Switch, Checkbox, Select, Dropdown Menu, Popover, Menu, Search, and the Sweep page-transition function. Layer, Lens, Swap and Reveal are reusable building blocks. See [the Chinese API guide](./README.md) and generated TypeScript declarations for the concrete Vue interfaces.

Menu supports action, checkbox, radio, separator, label and nested submenu entries. Search supports ranked local results, abortable remote providers, layer droplets, completion, keyboard input and Chinese IME. These are native Vue APIs, not a literal copy of the React component signatures.

## Compatibility and limitations

- Vue **3.5+**; actual tarball checks passed with 3.5.0 and 3.5.26, including types, production build and SSR.
- Chromium and Playwright WebKit basic interactions and glass drawing have passed. Real iOS Safari and embedded app browsers still need device testing.
- WebGL2 provides the full material; CSS remains usable without it. Native Popover API uses the browser top layer, with fixed-position fallback when unavailable.
- Vue SSR is verified. Nuxt integration, complete hydration coverage, framework co-use and low-end performance certification are pending.
- The original snapshot engine cannot accurately reproduce every CSS background/filter/mask. Use ordinary DOM, text and flat-color backdrops.

Full migration is ongoing. Input, Dialog, Accordion, Toast and Date Reel are pending. Some migrated advanced APIs differ or remain incomplete; see [MIGRATION.md](./MIGRATION.md). Do not describe this alpha as complete or universally smooth on low-end devices.

## Build and validate

```sh
pnpm build
pnpm test
pnpm build:playground
pnpm test:package
# With the playground running:
pnpm test:browser
pnpm test:engines
```

`pnpm build:site` produces the public-only showcase, excluding integration fixtures. The [manual Pages workflow](./.github/workflows/pages.yml) is prepared but has not been dispatched. See [LAUNCH.md](./LAUNCH.md) for the launch sequence.

## Attribution

Original Liquid Glass by **Bilal Abdullah Gürşen**, MIT. Vetra UI independently maintains the Vue integration and distribution. It does not claim authorship of inherited rendering algorithms or motion. Keep [LICENSE](./LICENSE), [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md), and the embedded notices when redistributing. [UPSTREAM.json](./UPSTREAM.json) records source provenance and integrity checks.
