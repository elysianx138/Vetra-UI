# Vetra UI

Native Vue 3 liquid-glass components, based on [Liquid Glass](https://github.com/bilalgursen/liquid-glass).

[Live demo](https://vetra-ui.pages.dev/) · [Components](https://vetra-ui.pages.dev/#/components) · [Getting started](https://vetra-ui.pages.dev/#/guide) · [简体中文](./README.zh-CN.md)

[![Vetra UI liquid glass component demo](./docs/assets/demo-zh.gif)](https://vetra-ui.pages.dev/)

Vetra UI adapts Liquid Glass for Vue 3, preserving its WebGL2 rendering, refraction and spring motion while providing native Vue state, events and slots. It is independently maintained and is not an official upstream release. React, React DOM, Three.js and Tailwind are not runtime requirements.

**Alpha: `0.3.0-alpha.0`. The npm package has not been published.** Build and install the local package below; do not assume a package with the same name in the public registry is this project.

## Components

Button, Action Button, Slide to Confirm, Tabs, Slider, Switch, Checkbox, Select, Button Group, Dropdown Menu, Popover, Menu, Search, Card, Badge and the Sweep transition. Layer, Lens, text Swap and Reveal are reusable building blocks. Explore the [live examples](https://vetra-ui.pages.dev/#/components).

The current source also includes Alpha adapters for Input / Input Error, Dialog / Alert, Accordion, Toast and Date Reel (including time mode). See the [Vue usage and current differences](./docs/REMAINING_COMPONENTS.md). They have live examples and detail pages in the website source.

## Getting started

Requires Vue `^3.5.0`, Node.js 20.19+ or 22.12+, and pnpm 10.8.1.

```sh
git clone https://github.com/elysianx138/Vetra-UI.git
cd Vetra-UI
pnpm install --frozen-lockfile
pnpm pack --pack-destination artifacts
```

In your Vue project, install the generated file using its actual path:

```sh
pnpm add "/path/to/Vetra-UI/artifacts/vetra-ui-0.3.0-alpha.0.tgz"
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { GlassButton } from 'vetra-ui'
import 'vetra-ui/style.css'

const saved = ref(false)
</script>

<template>
  <GlassButton size="lg" @click="saved = !saved">
    {{ saved ? 'Saved' : 'Save idea' }}
  </GlassButton>
</template>
```

Import `vetra-ui/style.css` explicitly. No global plugin registration is required.

## Application templates

The source includes a music player template with working audio, local file import and pointer-driven water refraction. Run the playground and open `/#/templates`. See the [music template guide](./docs/MUSIC_TEMPLATE.md) for setup, customization, assets and limits. This is an Alpha template in the repository.

## Local development

```sh
pnpm install --frozen-lockfile
pnpm dev
```

The local playground defaults to `http://127.0.0.1:5182/`. Run `pnpm build`, `pnpm test`, and `pnpm build:playground` to check the package and playground.

Glass works best over ordinary DOM, text and flat colors. The inherited snapshot engine cannot guarantee accurate sampling of gradients, filters, masks or rotated backgrounds. A CSS appearance is used when WebGL2 is unavailable.

## License and attribution

[MIT](./LICENSE). Copyright and permission notices must be preserved when redistributing the software or substantial portions of it.

Liquid Glass was created by **Bilal Abdullah Gürşen**. Vetra UI maintains the Vue adaptation and does not claim authorship of inherited rendering, optics or motion code. See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for upstream and embedded attributions.
