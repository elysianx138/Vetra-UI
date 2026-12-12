<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { defineAsyncComponent } from 'vue'
const Player = defineAsyncComponent(() => import('../music/Player.vue'))
import ApplicationTemplates from './ApplicationTemplates.vue'
import FourthScenes from '../FourthScenes.vue'
import Showcase from '../App.vue'
import ReferenceGrid from '../ReferenceGrid.vue'
import { GlassSlideToConfirm, GlassButton, GlassDropdownMenu, GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator, sweepPage, sweepFrom } from '../../src'
import type { GlassMenuEntry } from '../../src'
import CodeExample from './CodeExample.vue'
import { catalog, buttonProps, dropdownProps } from './catalog'
import { componentDocs } from './componentDocs'
import { buttonCode, dropdownCode, groupCode, aiCode } from './examples'
import './site.css'
import { locale, setLocale } from './locale'
const previewCode = ref(false)
const route = ref('/'), drawer = ref(false), filter = ref(''), saved = ref(false), selected = ref('尚未选择')
const items: GlassMenuEntry[] = [{ id: 'copy', label: '复制' }, { id: 'duplicate', label: '创建副本' }, { id: 'delete', label: '删除', destructive: true }]
const filtered = computed(() => catalog.filter(c => (c.name + c.use).toLowerCase().includes(filter.value.toLowerCase())))
const currentDoc = computed(() => componentDocs.find(doc => route.value === '/components/' + doc.slug))
const isButton = computed(() => route.value === '/components/button')
const isDropdown = computed(() => route.value === '/components/dropdown')
const title = computed(() => ({ '/templates': '应用模板', '/music': '音乐播放器', '/': '让玻璃，折射整个页面。', '/components': '找到适合你的玻璃组件', '/guide': '从第一个按钮开始', '/faq': '遇到问题，从这里排查', '/ai': '让 AI 用对组件', '/compatibility': '兼容、性能与来源' }[route.value] || (isButton.value ? 'Button' : isDropdown.value ? 'Dropdown Menu' : currentDoc.value?.name ?? '这个页面还不存在')))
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
  <a class="skip-link" href="#content" @click.prevent="focusContent()">跳到主要内容</a>
  <header class="site-header"><a class="brand" href="#/"><img class="brand-icon" :src="logoUrl" width="24" height="24" alt="" aria-hidden="true"><span class="brand-name">Vetra<strong>UI</strong></span><small>VUE 3</small></a><nav aria-label="主导航"><a href="#/components" :aria-current="route === '/components' ? 'page' : undefined">组件</a><a href="#/templates" @click="drawer = false" :aria-current="['/templates', '/music'].includes(route) ? 'page' : undefined">应用模板</a><a href="#/guide" :aria-current="route === '/guide' ? 'page' : undefined">使用说明</a><a href="#/ai">AI 接入</a><a :href="repo">GitHub</a></nav><button class="language-toggle" type="button" @click="setLocale(locale === 'en' ? 'zh-CN' : 'en')" :aria-label="locale === 'en' ? 'Switch to Chinese' : 'Switch to English'">{{ locale === 'en' ? '中文' : 'English' }}</button><button class="mobile-toggle" :aria-expanded="drawer" aria-controls="site-directory" @click="drawer = !drawer">目录</button></header>
  <Player v-if="route === '/music'" id="content" tabindex="-1" embedded :english="locale === 'en'" />
  <div v-show="route !== '/music' || drawer" class="site-layout" :class="{ 'home-layout': route === '/', 'catalog-layout': route === '/components', 'article-layout': isButton || isDropdown || currentDoc }">
    <aside v-if="route !== '/' || drawer" id="site-directory" class="site-sidebar" :class="{ 'drawer-open': drawer }" aria-label="文档目录">
      <p class="nav-label">开始使用</p><a href="#/templates" @click="drawer = false" :aria-current="['/templates', '/music'].includes(route) ? 'page' : undefined">应用模板</a><a href="#/guide">安装与第一个组件</a><a href="#/faq">常见问题</a><a href="#/ai">AI 接入</a><a href="#/compatibility">兼容与许可</a>
      <p class="nav-label">组件</p><a v-for="c in catalog" :key="c.slug" :href="c.detail ? '#/components/' + c.slug : '#' + c.slug" :aria-current="route === '/components/' + c.slug ? 'page' : undefined">{{ c.name }}</a>

    </aside>
    <main v-if="route !== '/music'" id="content" class="site-content" tabindex="-1">
      <template v-if="route === '/'">
        <section class="site-hero"><span class="version-pill">0.3.0 Alpha · 原生 Vue</span><h1>让玻璃，折射整个页面。</h1><p class="hero-copy">Vue 3 组件，WebGL2 绘制。保留真实的液态形变与弹簧运动。</p><div class="landing-slide"><GlassSlideToConfirm label="滑动，探索组件" pending-label="正在打开" success-label="开始探索" :confirm="explore" :hint="false" :shimmer="false" size="xl" /></div><a class="hero-text-link" href="#/guide">第一次使用？从这里开始</a></section>
        <section class="landing-section"><div class="landing-section-heading"><h2>各司其职的玻璃组件。</h2><p>按压、融合、游走、展开。选一个，亲手试试。</p></div><div class="component-name-list"><a v-for="c in catalog" :key="c.slug" :href="c.detail ? '#/components/' + c.slug : '#' + c.slug">{{ c.name }}</a></div><a class="secondary-link" href="#/components">所有组件</a></section>
        <section class="landing-section"><h2>让效果融入你的项目。</h2><div class="principle-grid"><div><strong>Vue</strong><h3>原生组件接口</h3><p>用熟悉的 v-model、事件和插槽接入，状态与生命周期交给 Vue。</p></div><div><strong>WebGL2</strong><h3>原版渲染与运动</h3><p>保留 Liquid Glass 的折射与弹簧。静态表面休眠，持续动效仍有 GPU 成本。</p></div><div><strong>CSS</strong><h3>有可用的降级路径</h3><p>WebGL2 不可用时使用 CSS 外观，交互依然可用。</p></div></div></section>
        <section class="landing-section landing-start"><h2>从第一个按钮开始。</h2><p>准备环境、安装真实组件包、复制 Vue 示例。每一步都有文件位置和预期结果。</p><div class="hero-actions"><a class="primary-link" href="#/guide">安装与使用</a><a class="secondary-link" href="#/ai">交给 AI 接入</a></div></section>
      </template>
      <template v-else>
        <p class="eyebrow">{{ isButton || isDropdown || currentDoc ? 'COMPONENTS / 原生 VUE' : 'VETRA UI / DOCUMENTATION' }}</p><h1>{{ title }}</h1>
        <ApplicationTemplates v-if="route === '/templates'" :english="locale === 'en'" />
        <template v-else-if="route === '/components'">
          <p class="lead">点击、拖动、输入，找到适合你界面的交互。</p>
          <label class="catalog-search">搜索组件<input v-model="filter" type="search" placeholder="例如：按钮、Search、下拉" /></label>
          <nav class="component-name-list compact-list" aria-label="筛选结果"><a v-for="c in filtered" :key="c.slug" :href="c.detail ? '#/components/' + c.slug : '#' + c.slug">{{ c.name }}</a></nav><div v-show="!filter" class="component-live-grid"><Showcase /></div><p v-if="!filtered.length" role="status">没有匹配的组件，请尝试英文名称或用途。</p>

        </template>
        <template v-else-if="isButton || isDropdown">
          <p class="lead">{{ isButton ? '会随指针膨胀、按压并拉伸的玻璃按钮。适合保存、收藏和页面中的主要操作。' : '操作菜单从按钮或整组玻璃中展开，保留原版 stretch 与 morph 的运动。' }}</p>
          <div class="doc-tools"><a :href="repo + '/blob/main/src/components/' + (isButton ? 'GlassButton.vue' : 'GlassDropdownMenu.vue')">查看 Vue 源码</a><a href="#/guide">安装指南</a></div>
          <nav class="section-links" aria-label="本页章节"><a href="#" @click.prevent="scrollSection('demo')">实时演示</a><a href="#" @click.prevent="scrollSection('usage')">Vue 用法</a><a href="#" @click.prevent="scrollSection('api')">API</a></nav>
          <div id="demo" class="preview-panel"><div class="preview-toolbar" role="tablist" aria-label="演示与代码" @keydown="tabKey"><button id="preview-tab" role="tab" :tabindex="previewCode ? -1 : 0" :aria-selected="!previewCode" aria-controls="preview-content" @click="previewCode = false">Preview</button><button id="code-tab" role="tab" :tabindex="previewCode ? 0 : -1" :aria-selected="previewCode" aria-controls="code-content" @click="previewCode = true">Code</button><span>{{ isButton ? 'ButtonDemo.vue' : 'DropdownDemo.vue' }}</span></div><div id="code-content" v-if="previewCode" role="tabpanel" aria-labelledby="code-tab"><CodeExample :code="isButton ? buttonCode : dropdownCode" /></div><div id="preview-content" v-else role="tabpanel" aria-labelledby="preview-tab">
          <div class="doc-demo"><ReferenceGrid /><div class="demo-controls" v-if="isButton"><GlassButton size="lg" @click="saved = !saved">{{ saved ? '已收藏' : '收藏灵感' }}</GlassButton></div><GlassDropdownMenu v-else label="作品操作" :items="items" @select="selected = $event.label ?? $event.id" /></div>
          <p class="demo-caption" role="status">{{ isButton ? '悬停、按压，或按住按钮向外拖动。收藏按钮可切换文字。' : '当前选择：' + selected + '。此处只演示选择反馈，不执行删除或复制业务。' }}</p></div></div><div class="when-grid"><div><h3>适合用来</h3><p>{{ isButton ? '保存、收藏、工具栏中的单次操作。' : '从触发器展开一组相关操作，让选择留在当前上下文。' }}</p></div><div><h3>其他场景</h3><p>{{ isButton ? '异步加载与成功反馈使用 Action Button；需要滑动确认时使用 Slide to Confirm。' : '自由布局内容使用 Popover；需要生长轮廓或复杂子菜单时考虑 Menu。' }}</p></div></div>
          <h2 id="usage">放进你的 Vue 页面</h2><p>先按<a href="#/guide">开始使用</a>安装真实 tgz，再把下方完整示例放进 <code>src/App.vue</code>。业务函数由你接入。</p><CodeExample :code="isButton ? buttonCode : dropdownCode" />
          <template v-if="isButton"><h2>常用变体</h2><div class="doc-demo variant-demo"><GlassButton size="sm">小按钮</GlassButton><GlassButton :pull="false">关闭拖拽</GlassButton><GlassButton disabled>禁用状态</GlassButton></div><p>尺寸使用 size，关闭拉伸使用 :pull="false"；图标放在 icon-start / icon-end 插槽中。需要链接元素时请留意：当前按钮渲染为原生 button。</p></template>
          <template v-else><h2>三种展开方式</h2><div class="doc-demo variant-demo"><GlassDropdownMenu label="Stretch" :items="items" /><GlassDropdownMenu label="Center morph" :items="items" over="center" /><GlassDropdownMenu label="Edge morph" :items="items" over="edge" /></div><h2>从整组玻璃展开</h2><div class="doc-demo"><GlassDropdownMenu label="更多操作" :items="items" over="center"><template #control><GlassButtonGroup label="作品操作"><GlassButtonGroupItem @click="selected = '保存（演示）'">保存</GlassButtonGroupItem><GlassButtonGroupSeparator /><GlassButtonGroupItem popup-trigger label="更多操作">⌄</GlassButtonGroupItem></GlassButtonGroup></template></GlassDropdownMenu></div><CodeExample :code="groupCode" /><p>control 插槽承载整个触发面，popup-trigger 标记菜单开关项。trigger 插槽仅替换按钮内容，里面不要再放按钮。</p></template>
          <h2 id="api">Props</h2><div class="table-scroll"><table><thead><tr><th>属性</th><th>类型</th><th>默认值</th><th>用途</th></tr></thead><tbody><tr v-for="row in isButton ? buttonProps : dropdownProps" :key="row[0]"><td v-for="cell in row" :key="cell">{{ cell }}</td></tr></tbody></table></div>
          <h2>状态、事件与插槽</h2><template v-if="isButton"><p><code>@click</code> 接收 MouseEvent；<code>@error</code> 接收 action 抛出的错误。action 等待期间会禁用按钮。异步状态请通过 action 提供，@click 的 Promise 不会自动进入 pending。</p><p>默认插槽是按钮文字；icon-start 与 icon-end 分别位于文字前后。需要液滴融合、加载与成功文案时，使用 Action Button。</p></template><template v-else><p><code>v-model:open</code> 控制开合；<code>v-model:checked</code> 为勾选 id 数组；<code>v-model:radio-values</code> 为 group → value 对象。</p><p><code>@select</code> 接收 GlassMenuEntry；<code>@action-error</code> 接收错误和对应条目。条目可包含 id、label、type、action 等；id 在列表内必须唯一。action 可返回 Promise，失败时保留菜单并报告错误。</p><p>trigger：按钮内容；control：自定义整个触发面；item：接收 { item } 的菜单内容。普通项选择后关闭，checkbox / radio 默认保留，closeOnSelect 可覆盖。</p></template>
          <h2>键盘与使用边界</h2><p>{{ isButton ? 'Tab 聚焦，Enter 或 Space 触发。禁用期间不执行动作。它适合操作；文本输入、导航链接和滑动确认应使用各自对应的元素或组件。' : '聚焦触发器后用方向键展开，方向键移动，Enter 选择，Escape 关闭并返回触发器。原生 Popover 不可用时使用 fixed 降级；复杂嵌套弹层请在目标页面中检查定位与焦点。' }}</p>
        </template>
        <template v-else-if="currentDoc">
          <p class="lead">{{ currentDoc.summary }}</p>
          <div v-if="['input','dialog','accordion','toast','date-reel'].includes(currentDoc.slug)" class="showcase fourth-detail"><FourthScenes :key="currentDoc.slug" :only="currentDoc.slug" /></div>
          <div class="doc-tools"><a :href="'#' + currentDoc.slug">查看实时演示</a><a href="#/guide">安装指南</a></div>
          <div class="notice">{{ currentDoc.note }} <a :href="'#' + currentDoc.slug">在组件目录中操作演示</a></div>
          <h2 id="usage">放进你的 Vue 页面</h2><p>先按<a href="#/guide">开始使用</a>安装组件包，然后将示例放进 Vue 单文件组件。</p><CodeExample :code="currentDoc.code" />
          <h2 id="api">主要接口</h2><ul class="doc-api"><li v-for="entry in currentDoc.api" :key="entry">{{ entry }}</li></ul>
          <p>完整属性类型可以在编辑器中查看组件声明。<a href="#/compatibility">了解兼容与使用建议</a></p>
        </template>
        <template v-else-if="route === '/guide'">
          <p class="lead">不需要先理解 WebGL。先让一个按钮在本地跑起来，再接入你的业务。</p><div class="notice">当前 npm 和公共安装包尚未发布。在线演示不等于可从公共 npm 安装；请先从 GitHub 下载或克隆仓库，按下面的步骤生成 tgz 安装包。</div>
          <h2>准备环境</h2><p>需要 Node.js 20.19+ 或 22.12+，以及 pnpm 10.8.1。Node 负责运行开发工具，pnpm 负责安装依赖。终端是输入命令的窗口：Windows 可使用 PowerShell，macOS 可使用终端。</p><p>尚未安装 Node.js？先从 <a href="https://nodejs.org/">Node.js 官网</a>安装符合上述要求的版本，重开终端。然后运行下方命令安装本项目使用的 pnpm。</p><CodeExample title="终端 · 安装 pnpm" code="npm install --global pnpm@10.8.1" /><CodeExample title="终端 · 查看版本" code="node --version&#10;pnpm --version" />
          <h2>先获得组件安装包</h2><p>打开 Vetra-UI 仓库文件夹中的终端，依次运行下列命令。最后会在 artifacts 中生成 vetra-ui-0.3.0-alpha.0.tgz，记录它的完整路径。</p><CodeExample title="终端 · Vetra-UI 仓库目录" code="pnpm install --frozen-lockfile&#10;pnpm pack --pack-destination artifacts" />
          <h2>新项目：创建一个 Vue 页面</h2><p>在放置个人项目的文件夹中运行以下命令。创建向导选择 Vue 和 TypeScript；如果出现是否使用实验功能，选否。</p><CodeExample title="终端 · 个人项目所在目录" code="pnpm create vite my-glass-app --template vue-ts&#10;cd my-glass-app&#10;pnpm install" /><p>已有 Vue 项目可以跳过创建步骤。在项目的 package.json 中确认 Vue 满足 ^3.5.0，然后打开该项目根目录的终端。</p>
          <h2>安装 Vetra UI</h2><p>将路径换成你实际生成的 tgz。路径包含空格时保留引号；Windows 也可以使用正斜杠路径。</p><CodeExample title="终端 · 你的 Vue 项目目录" code='pnpm add "C:/你的路径/Vetra-UI/artifacts/vetra-ui-0.3.0-alpha.0.tgz"' />
          <h2>显示第一个按钮</h2><p>在新项目中，将 src/App.vue 替换成下方内容。已有项目将组件放进目标页面，保留自己的业务代码。App.vue 是描述页面状态、内容和样式的 Vue 单文件组件。</p><CodeExample :code="buttonCode" /><CodeExample title="终端 · 你的 Vue 项目目录" code="pnpm dev" /><p>打开终端显示的 Local 地址。你应该看到“收藏灵感”按钮，点击会变成“已收藏”。把按钮放在有文字或色块的页面背景上，更容易观察折射。</p>
          <h2>接下来做什么</h2><p><a href="#/components/button">修改按钮尺寸与材质</a>，或试试<a href="#/components/dropdown">液态菜单</a>。加载演示中的成功反馈不会替你发送后台请求，真正保存数据需要接入你自己的函数。</p><p>出现问题？先看<a href="#/faq">常见问题</a>。使用 AI 帮你改项目？复制<a href="#/ai">AI 接入约束</a>。</p>
        </template>
        <template v-else-if="route === '/faq'">
          <p class="lead">从看得见的现象开始检查。</p><details open><summary>只有普通文字或按钮，没有样式？</summary><p>确认安装的是实际生成的 tgz，并在页面入口导入 vetra-ui/style.css。重新启动开发服务，检查浏览器控制台是否有导入错误。</p></details><details><summary>为什么不能直接 pnpm add vetra-ui？</summary><p>npm 包尚未发布。请用开始使用中的真实本地 tgz 路径，避免安装到同名的其他项目。</p></details><details><summary>玻璃看不出折射，或效果静止？</summary><p>透明玻璃需要背后有可采样内容。先使用普通文字、平面色块和网格；CSS 渐变、滤镜、遮罩和旋转背景不保证准确采样。再检查 WebGL2 和系统减少动态效果设置。静止表面休眠是预期行为。</p></details><details><summary>页面卡顿怎么办？</summary><p>减少同时可见的复杂效果，折叠不用的变体。不要为静态背景开启 live。持续流动 Badge 会持续绘制；Vue 不会消除 GPU 成本。当前没有整库稳定 60fps 的实测承诺。</p></details><details><summary>能用在 Nuxt 或手机 App WebView 吗？</summary><p>包有 SSR 检查，但这不等于 Nuxt hydration 已认证。真实 iOS、微信、小红书 WebView 仍需真机验证。先在自己的部署环境中验证输入、弹层、滚动与降级。</p></details><details><summary>菜单被其他弹窗遮住？</summary><p>支持原生 Popover 时使用顶层；降级为 fixed 后不能保证跨越其他原生顶层弹窗。先用独立页面复现，再提供浏览器、设备和最小示例。</p></details>
        </template>
        <template v-else-if="route === '/ai'">
          <p class="lead">把以下说明交给 AI，再附上你的项目路径、真实安装包路径和目标页面。</p><CodeExample title="给 AI 的接入说明" :code="aiCode" /><h2>先给 AI 足够的信息</h2><p>说明你要做的动作，例如“点击收藏并保存到接口”，以及当前使用的 Vue 版本。让 AI 先完成最小页面，再增加组合效果。</p><p>完整接入约束见仓库 <a :href="repo + '/blob/main/AI.md'">AI.md</a>。组件接口以对应 Vue 文档和真实导出为准。</p>
        </template>
        <template v-else-if="route === '/compatibility'">
          <p class="lead">了解运行环境与使用建议。</p><h2>运行环境</h2><p>适用于 Vue 3.5+ Web 项目。完整玻璃效果需要 WebGL2，不可用时使用 CSS 外观。Nuxt 和 App 内置浏览器请先在实际页面中检查输入、弹层和滚动。</p><h2>背景与性能</h2><p>背景采样沿用原版能力边界。普通 DOM、文本和平面色块适合演示；渐变、滤镜、遮罩和旋转不能保证准确采样。没有 WebGL2 或上下文丢失时退回 CSS。复杂页面建议减少同时运行的持续动效，并在目标设备上检查流畅度。</p><h2>MIT 许可与来源</h2><p>Vetra UI 基于 Bilal Abdullah Gürşen 的 <a href="https://github.com/bilalgursen/liquid-glass">Liquid Glass</a>，独立维护原生 Vue 适配。继承的渲染、光学与运动代码保留原作者及第三方署名。</p><p>项目采用 MIT 许可。使用与再分发须保留适用的版权及许可声明，完整条款见 <a :href="repo + '/blob/main/LICENSE'">LICENSE</a> 和 <a :href="repo + '/blob/main/THIRD_PARTY_NOTICES.md'">第三方说明</a>。</p>
        </template>
        <template v-else><p class="lead">链接可能已改变。你可以回到组件目录继续浏览。</p><a class="primary-link" href="#/components">浏览组件</a></template>
      </template>
    </main><aside v-if="isButton || isDropdown" class="page-toc" aria-label="本页章节"><p>本页内容</p><a href="#" @click.prevent="scrollSection('demo')">演示与代码</a><a href="#" @click.prevent="scrollSection('usage')">安装与用法</a><a href="#" @click.prevent="scrollSection('api')">API 参考</a><a href="#" @click.prevent="focusContent(); scrollSection('content')">返回顶部</a><div class="toc-help"><strong>第一次用 Vue？</strong><p>跟着指南，把第一个按钮放进项目。</p><a href="#/guide">开始使用</a></div></aside>
  </div>
  <footer v-if="route !== '/music'" class="site-footer"><div><a class="brand" href="#/">Vetra<span>UI</span></a><p>原生 Vue 液态玻璃组件。<br>0.3.0-alpha.0 · MIT</p></div><nav aria-label="指南"><strong>文档</strong><a href="#/guide">开始使用</a><a href="#/faq">常见问题</a><a href="#/ai">AI 接入</a></nav><nav aria-label="组件链接"><strong>组件</strong><a v-for="c in catalog" :key="c.slug" :href="c.detail ? '#/components/' + c.slug : '#' + c.slug">{{ c.name }}</a></nav><nav aria-label="来源"><strong>资源与来源</strong><a href="#/compatibility">兼容与 MIT 许可</a><a href="https://github.com/bilalgursen/liquid-glass">Liquid Glass · 原版</a><a :href="repo">GitHub</a><p>基于 Bilal Abdullah Gürşen<br>的开源渲染与运动底座。</p></nav></footer>
</template>
