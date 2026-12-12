<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { defineAsyncComponent } from 'vue'
const Player = defineAsyncComponent(() => import('../music/Player.vue'))
import ApplicationTemplates from './ApplicationTemplates.vue'
import FourthScenes from '../FourthScenes.vue'
import Showcase from '../App.en.vue'
import ReferenceGrid from '../ReferenceGrid.vue'
import { GlassSlideToConfirm, GlassButton, GlassDropdownMenu, GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator, sweepPage, sweepFrom } from '../../src'
import type { GlassMenuEntry } from '../../src'
import CodeExample from './CodeExample.en.vue'
import { catalog, buttonProps, dropdownProps } from './catalog.en'
import { componentDocs } from './componentDocs.en'
import { buttonCode, dropdownCode, groupCode, aiCode } from './examples.en'
import './site.css'
import { locale, setLocale } from './locale'
const previewCode = ref(false)
const route = ref('/'), drawer = ref(false), filter = ref(''), saved = ref(false), selected = ref('Not selected yet')
const items: GlassMenuEntry[] = [{ id: 'copy', label: 'Copy' }, { id: 'duplicate', label: 'Create a copy' }, { id: 'delete', label: 'Delete', destructive: true }]
const filtered = computed(() => catalog.filter(c => (c.name + c.use).toLowerCase().includes(filter.value.toLowerCase())))
const currentDoc = computed(() => componentDocs.find(doc => route.value === '/components/' + doc.slug))
const isButton = computed(() => route.value === '/components/button')
const isDropdown = computed(() => route.value === '/components/dropdown')
const title = computed(() => ({ '/templates': 'Application Templates', '/music': 'Music', '/': 'Glass that moves with you.', '/components': 'Find the right glass component for you', '/guide': 'Start with the first button', '/faq': 'If you encounter a problem, troubleshoot it here', '/ai': 'Use Vetra UI with AI', '/compatibility': 'Compatibility, performance and sources' }[route.value] || (isButton.value ? 'Button' : isDropdown.value ? 'Dropdown Menu' : currentDoc.value?.name ?? 'This page does not exist yet')))
async function syncRoute() {
  const hash = window.location.hash.slice(1)
  route.value = hash.startsWith('/') ? hash.split('?')[0] : hash ? '/components' : '/'
  previewCode.value = false
  drawer.value = false
  document.title = `${title.value} · Vetra UI`
  await nextTick()
  if (hash && !hash.startsWith('/')) document.getElementById(hash)?.scrollIntoView()
  else { window.scrollTo(0, 0); document.getElementById('content')?.focus({ preventScroll: true }) }
}
onMounted(() => { void syncRoute(); window.addEventListener('hashchange', syncRoute) })
onBeforeUnmount(() => window.removeEventListener('hashchange', syncRoute))
async function explore() {
  const change = async () => { window.location.hash = '/components'; await nextTick() }
  const host = document.querySelector<HTMLElement>('.landing-slide')
  if (!host || !sweepPage({ ...sweepFrom(host, 'right'), work: Promise.resolve(), change })) await change()
}
function tabKey(event: KeyboardEvent) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  previewCode.value = event.key === 'End' || (event.key !== 'Home' && !previewCode.value)
  void nextTick(() => document.getElementById(previewCode.value ? 'code-tab' : 'preview-tab')?.focus())
}
function focusContent() { document.getElementById('content')?.focus() }
function scrollSection(id: string) { document.getElementById(id)?.scrollIntoView() }
const logoUrl = `${import.meta.env.BASE_URL}favicon.svg`
const repo = 'https://github.com/elysianx138/Vetra-UI'
</script>
<template>
  <a class="skip-link" href="#content" @click.prevent="focusContent()">Skip to main content</a>
  <header class="site-header"><a class="brand" href="#/"><img class="brand-icon" :src="logoUrl" width="24" height="24" alt="" aria-hidden="true"><span class="brand-name">Vetra<strong>UI</strong></span><small>VUE 3</small></a><nav aria-label="Main navigation"><a href="#/components" :aria-current="route === '/components' ? 'page' : undefined">components</a><a href="#/templates" @click="drawer = false" :aria-current="['/templates', '/music'].includes(route) ? 'page' : undefined">Application Templates</a><a href="#/guide" :aria-current="route === '/guide' ? 'page' : undefined">Instructions for use</a><a href="#/ai">AI Access</a><a :href="repo">GitHub</a></nav><button class="language-toggle" type="button" @click="setLocale(locale === 'en' ? 'zh-CN' : 'en')" :aria-label="locale === 'en' ? 'Switch to Chinese' : 'Switch to English'">{{ locale === 'en' ? '中文' : 'English' }}</button><button class="mobile-toggle" :aria-expanded="drawer" aria-controls="site-directory" @click="drawer = !drawer">Directory</button></header>
  <Player v-if="route === '/music'" id="content" tabindex="-1" embedded :english="locale === 'en'" />
  <div v-show="route !== '/music' || drawer" class="site-layout" :class="{ 'home-layout': route === '/', 'catalog-layout': route === '/components', 'article-layout': isButton || isDropdown || currentDoc }">
    <aside v-if="route !== '/' || drawer" id="site-directory" class="site-sidebar" :class="{ 'drawer-open': drawer }" aria-label="Document directory">
      <p class="nav-label">Get started</p><a href="#/templates" @click="drawer = false" :aria-current="['/templates', '/music'].includes(route) ? 'page' : undefined">Application Templates</a><a href="#/guide">Installation and first component</a><a href="#/faq">FAQ</a><a href="#/ai">AI Access</a><a href="#/compatibility">Compatibility and licensing</a>
      <p class="nav-label">components</p><a v-for="c in catalog" :key="c.slug" :href="c.detail ? '#/components/' + c.slug : '#' + c.slug" :aria-current="route === '/components/' + c.slug ? 'page' : undefined">{{ c.name }}</a>

    </aside>
    <main v-if="route !== '/music'" id="content" class="site-content" tabindex="-1">
      <template v-if="route === '/'">
        <section class="site-hero"><span class="version-pill">0.3.0 Alpha · Native Vue</span><h1>Glass that moves with you.</h1><p class="hero-copy">Vue 3 components with WebGL2 refraction, fluid shapes, and spring motion.</p><div class="landing-slide"><GlassSlideToConfirm label="Slide to explore components" pending-label="Opening" success-label="Start exploring" :confirm="explore" :hint="false" :shimmer="false" size="xl" /></div><a class="hero-text-link" href="#/guide">New here? Start with the guide</a></section>
        <section class="landing-section"><div class="landing-section-heading"><h2>Glass components for every interaction.</h2><p>Press, drag, merge, and expand. Pick a component and try it.</p></div><div class="component-name-list"><a v-for="c in catalog" :key="c.slug" :href="c.detail ? '#/components/' + c.slug : '#' + c.slug">{{ c.name }}</a></div><a class="secondary-link" href="#/components">All components</a></section>
        <section class="landing-section"><h2>Bring glass into your project.</h2><div class="principle-grid"><div><strong>Vue</strong><h3>Native component interface</h3><p>Use familiar v-model bindings, events, and slots. Vue handles state and lifecycle.</p></div><div><strong>WebGL2</strong><h3>Original rendering and motion</h3><p>Built on Liquid Glass refraction and spring motion. Static surfaces rest; continuous animation still uses the GPU.</p></div><div><strong>CSS</strong><h3>A usable fallback</h3><p>When WebGL2 is unavailable, components fall back to a usable CSS appearance.</p></div></div></section>
        <section class="landing-section landing-start"><h2>Start with your first button.</h2><p>Set up your environment, install the local package, and copy a Vue example.</p><div class="hero-actions"><a class="primary-link" href="#/guide">Installation and use</a><a class="secondary-link" href="#/ai">Use with AI</a></div></section>
      </template>
      <template v-else>
        <p class="eyebrow">{{ isButton || isDropdown || currentDoc ? 'COMPONENTS / Native VUE' : 'VETRA UI / DOCUMENTATION' }}</p><h1>{{ title }}</h1>
        <ApplicationTemplates v-if="route === '/templates'" :english="locale === 'en'" />
        <template v-else-if="route === '/components'">
          <p class="lead">Click, drag, and type to find the interaction that suits your interface.</p>
          <label class="catalog-search">Search component<input v-model="filter" type="search" placeholder="For example: button, Search, drop down" /></label>
          <nav class="component-name-list compact-list" aria-label="Filter results"><a v-for="c in filtered" :key="c.slug" :href="c.detail ? '#/components/' + c.slug : '#' + c.slug">{{ c.name }}</a></nav><div v-show="!filter" class="component-live-grid"><Showcase /></div><p v-if="!filtered.length" role="status">No matching component, please try English name or usage.</p>

        </template>
        <template v-else-if="isButton || isDropdown">
          <p class="lead">{{ isButton ? 'A glass button that expands, presses and stretches with the pointer. Suitable for saving, favorites and main actions in pages.' : 'The operation menu unfolds from the button or the entire set of glass, retaining the original stretch with morph movement.' }}</p>
          <div class="doc-tools"><a :href="repo + '/blob/main/src/components/' + (isButton ? 'GlassButton.vue' : 'GlassDropdownMenu.vue')">View Vue Source code</a><a href="#/guide">Installation guide</a></div>
          <nav class="section-links" aria-label="Chapters on this page"><a href="#" @click.prevent="scrollSection('demo')">Live demo</a><a href="#" @click.prevent="scrollSection('usage')">Vue Usage</a><a href="#" @click.prevent="scrollSection('api')">API</a></nav>
          <div id="demo" class="preview-panel"><div class="preview-toolbar" role="tablist" aria-label="Demo and code" @keydown="tabKey"><button id="preview-tab" role="tab" :tabindex="previewCode ? -1 : 0" :aria-selected="!previewCode" aria-controls="preview-content" @click="previewCode = false">Preview</button><button id="code-tab" role="tab" :tabindex="previewCode ? 0 : -1" :aria-selected="previewCode" aria-controls="code-content" @click="previewCode = true">Code</button><span>{{ isButton ? 'ButtonDemo.vue' : 'DropdownDemo.vue' }}</span></div><div id="code-content" v-if="previewCode" role="tabpanel" aria-labelledby="code-tab"><CodeExample :code="isButton ? buttonCode : dropdownCode" /></div><div id="preview-content" v-else role="tabpanel" aria-labelledby="preview-tab">
          <div class="doc-demo"><ReferenceGrid /><div class="demo-controls" v-if="isButton"><GlassButton size="lg" @click="saved = !saved">{{ saved ? 'Collected' : 'Collection inspiration' }}</GlassButton></div><GlassDropdownMenu v-else label="Work operation" :items="items" @select="selected = $event.label ?? $event.id" /></div>
          <p class="demo-caption" role="status">{{ isButton ? 'Hover, press, or drag outward while holding the button. Collection button to switch text.' : 'Current selection: ' + selected + '.Only selection feedback is demonstrated here, and deletion or copying services are not performed..' }}</p></div></div><div class="when-grid"><div><h3>Suitable for</h3><p>{{ isButton ? 'Save, favorite, single action in toolbar.' : 'Expand a set of related actions from a trigger, keeping selections in the current context.' }}</p></div><div><h3>Other scenes</h3><p>{{ isButton ? 'Asynchronous loading and success feedback use Action Button; Use when you need to slide to confirm Slide to Confirm.' : 'Free layout content usage Popover; Consider when growing outlines or complex submenus are required Menu.' }}</p></div></div>
          <h2 id="usage">put in your Vue Page</h2><p>Press first<a href="#/guide">Get started</a>Install real tgz, Then put the complete example below into <code>src/App.vue</code>.Business functions are accessed by you.</p><CodeExample :code="isButton ? buttonCode : dropdownCode" />
          <template v-if="isButton"><h2>Common variations</h2><div class="doc-demo variant-demo"><GlassButton size="sm">small button</GlassButton><GlassButton :pull="false">Turn off drag</GlassButton><GlassButton disabled>disabled state</GlassButton></div><p>Dimensions used size, Turn off stretch using :pull="false"; icon on icon-start / icon-end in the slot. Please note when you need to link elements: the current button is rendered as native button.</p></template>
          <template v-else><h2>Three ways to expand</h2><div class="doc-demo variant-demo"><GlassDropdownMenu label="Stretch" :items="items" /><GlassDropdownMenu label="Center morph" :items="items" over="center" /><GlassDropdownMenu label="Edge morph" :items="items" over="edge" /></div><h2>Expand from the entire set of glass</h2><div class="doc-demo"><GlassDropdownMenu label="More actions" :items="items" over="center"><template #control><GlassButtonGroup label="Work operation"><GlassButtonGroupItem @click="selected = 'save(demo）'">save</GlassButtonGroupItem><GlassButtonGroupSeparator /><GlassButtonGroupItem popup-trigger label="More actions">⌄</GlassButtonGroupItem></GlassButtonGroup></template></GlassDropdownMenu></div><CodeExample :code="groupCode" /><p>control The slot carries the entire trigger surface, popup-trigger Mark menu switch item.trigger The slot only replaces the content of the button, do not put any more buttons in it..</p></template>
          <h2 id="api">Props</h2><div class="table-scroll"><table><thead><tr><th>Properties</th><th>Type</th><th>Default value</th><th>Purpose</th></tr></thead><tbody><tr v-for="row in isButton ? buttonProps : dropdownProps" :key="row[0]"><td v-for="cell in row" :key="cell">{{ cell }}</td></tr></tbody></table></div>
          <h2>States, events and slots</h2><template v-if="isButton"><p><code>@click</code> receive MouseEvent; <code>@error</code> receive action Error thrown.action The button is disabled while waiting. Please pass the asynchronous status action provide, @click of Promise Will not enter automatically pending.</p><p>The default slot is button text; icon-start with icon-end They are located before and after the text. When you need droplet fusion, loading and successful copywriting, use Action Button.</p></template><template v-else><p><code>v-model:open</code> Control opening and closing; <code>v-model:checked</code> To check id array; <code>v-model:radio-values</code> for group → value object.</p><p><code>@select</code> receive GlassMenuEntry; <code>@action-error</code> Receive errors and corresponding entries. Entries may contain id, label, type, action Wait; id Must be unique within the list.action Can return Promise, Preserve menu on failure and report error.</p><p>trigger: Button content; control: Customize the entire trigger surface; item: receive { item } menu content. Normal items are closed after selection, checkbox / radio Keep by default, closeOnSelect Coverable.</p></template>
          <h2>Keyboard and usage boundaries</h2><p>{{ isButton ? 'Tab focus, Enter or Space trigger. No action is performed while disabled. It’s appropriate for actions; text input, navigation links, and swipe confirmations should use their respective elements or components.' : 'After focusing on the trigger, use the arrow keys to expand and the arrow keys to move., Enter Choose, Escape Close and return the trigger. Native Popover Use when unavailable fixed Downgrade; for complex nested pop-up layers, please check the positioning and focus on the target page..' }}</p>
        </template>
        <template v-else-if="currentDoc">
          <p class="lead">{{ currentDoc.summary }}</p>
          <div v-if="['input','dialog','accordion','toast','date-reel'].includes(currentDoc.slug)" class="showcase fourth-detail"><FourthScenes :key="currentDoc.slug" :only="currentDoc.slug" english /></div>
          <div class="doc-tools"><a :href="'#' + currentDoc.slug">View live demo</a><a href="#/guide">Installation guide</a></div>
          <div class="notice">{{ currentDoc.note }} <a :href="'#' + currentDoc.slug">Demo operation in the component catalog</a></div>
          <h2 id="usage">put in your Vue Page</h2><p>Press first<a href="#/guide">Get started</a>Install the component package and put the example into Vue single file component.</p><CodeExample :code="currentDoc.code" />
          <h2 id="api">Main interface</h2><ul class="doc-api"><li v-for="entry in currentDoc.api" :key="entry">{{ entry }}</li></ul>
          <p>The complete property type can be viewed in the component declaration in the editor.<a href="#/compatibility">Learn about compatibility and usage recommendations</a></p>
        </template>
        <template v-else-if="route === '/guide'">
          <p class="lead">You do not need to know WebGL to get started. First run a button locally, then connect it to your project.</p>
          <div class="notice">Vetra UI has not been published to npm. Clone the repository and build a local package before installing it.</div>
          <h2>Prepare your environment</h2><p>Install Node.js 20.19+ or 22.12+ from <a href="https://nodejs.org/">nodejs.org</a>, then open a terminal (PowerShell on Windows or Terminal on macOS) and install pnpm 10.8.1:</p><CodeExample title="Terminal · Install pnpm" code="npm install --global pnpm@10.8.1" /><CodeExample title="Terminal · Check versions" code="node --version&#10;pnpm --version" />
          <h2>Build the package</h2><p>Open a terminal in the cloned Vetra UI repository and run the following commands. Note the full path to the resulting file in artifacts.</p><CodeExample title="Terminal · Vetra UI repository" code="pnpm install --frozen-lockfile&#10;pnpm pack --pack-destination artifacts" />
          <h2>Create a Vue project</h2><p>For a new project, run the following commands. If you already have a Vue project, check that it uses Vue ^3.5.0 and skip this step.</p><CodeExample title="Terminal · Projects folder" code="pnpm create vite my-glass-app --template vue-ts&#10;cd my-glass-app&#10;pnpm install" />
          <h2>Install Vetra UI</h2><p>From your Vue project, replace the example path with the actual tgz file you built. Keep the quotation marks if the path contains spaces.</p><CodeExample title="Terminal · Your Vue project" code='pnpm add "/path/to/Vetra-UI/artifacts/vetra-ui-0.3.0-alpha.0.tgz"' />
          <h2>Show your first button</h2><p>Replace src/App.vue in a new project with this example. In an existing project, add the component to your page while keeping your business logic.</p><CodeExample :code="buttonCode" /><CodeExample title="Terminal · Your Vue project" code="pnpm dev" /><p>Open the local address shown in your terminal. Click “Save idea” to change it to “Saved”. Place text or flat colors behind the button to see the refraction.</p>
          <h2>Next steps</h2><p>Explore the <a href="#/components/button">button</a> and <a href="#/components/dropdown">dropdown menu</a>. Demo actions do not send requests; connect your own functions to save data.</p><p>Need help? Visit the <a href="#/faq">FAQ</a> or copy the <a href="#/ai">AI integration instructions</a>.</p>
        </template>
        <template v-else-if="route === '/faq'">
          <p class="lead">Start with the symptoms you can see.</p><details open><summary>Why are my components unstyled?</summary><p>Install the package you built and import vetra-ui/style.css at your application entry point. Restart the dev server and check the browser console for import errors.</p></details><details><summary>Why can't I run pnpm add vetra-ui?</summary><p>The package is not published to npm. Install the local tgz described in the getting started guide.</p></details><details><summary>Why is there no visible refraction?</summary><p>Glass needs content behind it. Try plain text, flat colors, and grids. Gradients, filters, masks, and rotated backgrounds may not be sampled accurately. Check WebGL2 support and your reduced-motion settings. Static surfaces sleeping is expected.</p></details><details><summary>What if the page is slow?</summary><p>Reduce the number of visible effects and collapse unused variants. Avoid live for static backgrounds. Flowing badges continue to draw and use GPU resources. We do not promise a stable 60 fps across the library.</p></details><details><summary>Does it work with Nuxt or mobile WebViews?</summary><p>The package has SSR checks, but Nuxt hydration and individual mobile WebViews have not been certified. Test input, popovers, scrolling, and fallbacks in your target environment.</p></details><details><summary>Why is a menu behind another popup?</summary><p>Native Popover uses the top layer where available. The fixed-position fallback cannot always appear above other top-layer popups. Reproduce the problem in a minimal page and record your browser and device.</p></details>
        </template>
        <template v-else-if="route === '/ai'">
          <p class="lead">Give these instructions to your AI assistant along with your project path, local package path, and target page.</p><CodeExample title="Instructions for your AI assistant" :code="aiCode" /><h2>Provide enough context</h2><p>Describe the action you want, such as saving an item through an API, and include your Vue version. Start with a minimal working page before adding more effects.</p><p>For the full integration guidance, see <a :href="repo + '/blob/main/AI.md'">AI.md</a>. Consult the Vue component documentation and exports for available APIs.</p>
        </template>
        <template v-else-if="route === '/compatibility'">
          <p class="lead">Understand the runtime requirements and recommended usage.</p><h2>Runtime requirements</h2><p>Vetra UI supports Vue 3.5+ web projects. The full glass effect requires WebGL2; components fall back to a CSS appearance when it is unavailable. Test input, popovers, and scrolling in your actual Nuxt or in-app browser environment.</p><h2>Backgrounds and performance</h2><p>Background sampling follows the original engine's limitations. Plain DOM, text, and flat colors work well; gradients, filters, masks, and rotated backgrounds may not be sampled accurately. Without WebGL2 or after context loss, components use a CSS fallback. Limit continuous effects on complex pages and test performance on your target devices.</p><h2>MIT license and attribution</h2><p>Vetra UI is an independently maintained native Vue adaptation of <a href="https://github.com/bilalgursen/liquid-glass">Liquid Glass</a> by Bilal Abdullah Gürşen. Inherited rendering, optics, and motion code retain the original and third-party attribution.</p><p>The project is licensed under MIT. Retain applicable copyright and license notices when using or redistributing it. See <a :href="repo + '/blob/main/LICENSE'">LICENSE</a> and <a :href="repo + '/blob/main/THIRD_PARTY_NOTICES.md'">third-party notices</a>.</p>
        </template>
        <template v-else><p class="lead">Links may have changed. You can return to the component directory to continue browsing.</p><a class="primary-link" href="#/components">Browse components</a></template>
      </template>
    </main><aside v-if="isButton || isDropdown" class="page-toc" aria-label="Chapters on this page"><p>Contents of this page</p><a href="#" @click.prevent="scrollSection('demo')">Demo and code</a><a href="#" @click.prevent="scrollSection('usage')">Installation and usage</a><a href="#" @click.prevent="scrollSection('api')">API Reference</a><a href="#" @click.prevent="focusContent(); scrollSection('content')">Back to top</a><div class="toc-help"><strong>First time using Vue?</strong><p>Follow the guide and put the first button into the project.</p><a href="#/guide">Get started</a></div></aside>
  </div>
  <footer v-if="route !== '/music'" class="site-footer"><div><a class="brand" href="#/">Vetra<span>UI</span></a><p>Native Vue liquid glass components.<br>0.3.0-alpha.0 · MIT</p></div><nav aria-label="Guide"><strong>Documentation</strong><a href="#/guide">Get started</a><a href="#/faq">FAQ</a><a href="#/ai">AI Access</a></nav><nav aria-label="Component link"><strong>components</strong><a v-for="c in catalog" :key="c.slug" :href="c.detail ? '#/components/' + c.slug : '#' + c.slug">{{ c.name }}</a></nav><nav aria-label="Source"><strong>Resources and Sources</strong><a href="#/compatibility">Compatible with MIT permission</a><a href="https://github.com/bilalgursen/liquid-glass">Liquid Glass · Original</a><a :href="repo">GitHub</a><p>Based on Bilal Abdullah Gürşen<br>Open source rendering and motion base.</p></nav></footer>
</template>
