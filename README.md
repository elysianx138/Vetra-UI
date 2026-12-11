# Vetra UI

[在线演示](https://vetra-ui.pages.dev/) · 简体中文 · [English](./README.en.md) · [兼容范围](./COMPATIBILITY.md) · [迁移进度](./MIGRATION.md) · [验证记录](./VALIDATION.md)

![Vetra UI 的真实 Vue 渲染预览](./docs/assets/showcase.png)

Vetra UI 是基于 [Liquid Glass](https://github.com/bilalgursen/liquid-glass) 的原生 Vue 3 液态玻璃组件库，面向希望在 Vue Web 项目中直接使用交互式玻璃效果的开发者和设计师。

项目保留并适配原版的 WebGL2 渲染、折射、弹簧和运动逻辑，由 Vue 组件负责状态、事件、表单和生命周期。它是独立维护的 Vue 适配项目，不是上游作者发布的官方 Vue 版本；组件运行不依赖 React、React DOM、Three.js 或 Tailwind。

**当前版本：`0.3.0-alpha.0`，处于迁移中的 Alpha 阶段。** 组件库尚未覆盖原版完整目录，npm 包尚未发布，公共演示站已上线。`vetra-ui` 目前是本地包名，尚未确认公共注册表名称可用；请使用下方的本地安装包方式，暂不要从公共注册表安装。

Button、Tabs、表单控件、菜单和 Search 等已接入；Input、Dialog、Accordion、Toast 和 Date Reel 等仍待迁移。已接入不表示所有原版 API、无障碍场景或逐帧效果均已完成对齐。详见 [迁移清单](./MIGRATION.md) 和 [兼容范围](./COMPATIBILITY.md)。

[本地开发](#本地开发) · [安装与使用](#安装到自己的-vue-项目) · [组件列表](#已接入的组件与效果) · [来源与许可](#来源与许可) · [项目路线](./ROADMAP.md)

## 本地开发

需要 Node.js 20.19+ 或 22.12+，使用 pnpm。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开终端显示的本地地址，默认 `http://127.0.0.1:5182/`。`playground/` 是演示与文档站的本地入口，提供组件目录、Button / Dropdown 详情、新手指南、FAQ 和 AI 接入说明；其余组件详情仍在补齐。组件源代码在 `src/`，可独立打包使用。

## 安装到自己的 Vue 项目

先在本仓库构建安装包：

```sh
pnpm pack --pack-destination artifacts
```

然后在 Vue 3.5 或更高兼容版本的项目中安装这个真实文件（替换成自己的绝对路径）：

```sh
pnpm add /path/to/vetra-ui-0.3.0-alpha.0.tgz
```

```vue
<script setup lang="ts">
import { GlassButton } from 'vetra-ui'
import 'vetra-ui/style.css'

function save() {
  console.log('收藏灵感')
}
</script>

<template>
  <GlassButton @click="save">收藏灵感</GlassButton>
</template>
```

**样式需要显式导入 `vetra-ui/style.css`。** 不需要 Tailwind 或全局注册插件。尺寸、属性和事件类型来自 Vue 源码生成的声明文件。

## 已接入的组件与效果

| 导出 | 原版效果与 Vue 接口 |
| --- | --- |
| `GlassButton` | 原版悬停膨胀、按压、橡皮筋拖拽拉伸；`material`、`size`、`tint`、`pull`，默认插槽、`icon-start` / `icon-end` 插槽、`@click`；传入 `action` 可锁定异步重复提交并通过 `@error` 接收失败 |
| `GlassActionButton` | 原版分离液滴、融合、成功脉冲、逐字标签与图标动画；`action`、`label`、`pendingLabel`、`successLabel`、`errorLabel`、`resetAfter`、`resetKey`、`@success`、`@error`；`sweep` 接原版页面转场 |
| `GlassTabs` | 原版运动镜片、折射、按住拖选；`v-model`、`options`、`label`、`orientation`、`name`、键盘方向键和 Home / End；`option` 插槽 |
| `GlassCard` | 原版径向边缘折射、材质参数与阴影；`material`、`tint`、`blur`、`live`、`optics`、默认插槽 |
| `GlassBadge` | 原版玻璃内流动文字与父容器悬停加速；`text`、`dotColor`、`speed`、`tint` |
| `GlassSlideToConfirm` | 原版液态拖动、提前松手回弹、膜形变、确认收拢与成功图标；`label`、`confirm`、`threshold`、`pendingLabel`、`successLabel`、`errorLabel`、`resetAfter`、`hint`、`shimmer`、`size`、`fill`、`mirror`、`color`；实例 `reset()`，`@success` / `@error` |
| `GlassSlider` | 原 controls 透明镜片、速度拉伸与弹簧；数字 `v-model`、`label`、`min` / `max` / `step`、`size`、`color`、`theme`、`name`、`disabled`，`lensScale` / `restFrost` / 光学与运动参数；`start-icon` / `end-icon` 插槽 |
| `GlassSwitch` | 原 controls 白色胶囊、拖动甩动与镜片膨胀；布尔 `v-model`、`label`、`description`、`size`、`color`、`theme`、`labelSide`、`name`、`required`、`disabled`、`lensScale` / `refraction` / `knobBounce` |
| `GlassCheckbox` | 原 controls 玻璃盖帽、勾线绘制与按压；布尔 `v-model`、`label`、`description`、`shape`、`size`、`color`、`theme`、`name`、`required`、`disabled`、`swell` |
| `GlassSelect` | 原版触发器与列表之间的伸展、细颈分离与回融；字符串或 null `v-model`、`label`、`options`、`placeholder`、`name`、`required`、`disabled`、`tempo`；原生 Popover 顶层与键盘 / 输入首字母查找 / 禁用项跳过，`option` 插槽 |
| `GlassButtonGroup` | 原版共享玻璃、Toolbar 漫游焦点、文字替换；`label`、`size`、`orientation`、`material`、`tint`、`disabled`、`loop`、`tempo`；`GlassButtonGroupItem`、`Separator`、`Text`，Item 的 `reveal` 保留原版词语展开与触屏停留 |
| `GlassDropdownMenu` | 原版 stretch 及 `over="center" / "edge"` morph；`label`、`items`、`v-model:open`、`from`、`tempo`、`side`、`align`、`width`、`disabled`；`@select`、`@action-error`、`trigger` / `item` 内容插槽；`control` 插槽可接入整组玻璃 |
| `GlassPopover` | 原版原位变形与标签归位；`label`、`title`、`description`、`v-model:open`、`over`、`from`、`side`、`align`、`width`；默认插槽提供 `{ close, open }`，触发器内容插槽为 `trigger` |
| `GlassMenu` | 原版 grow 轮廓生长；`items` 支持 action / checkbox / radio / separator / label / submenu；`v-model:checked` 是选中 id 数组，`v-model:radio-values` 是 group → value 对象；支持键盘子菜单、关闭层级与方向定位 |
| `GlassSearch` | 原版液滴链、磨砂、排名、补全及结果高度弹簧；字符串 `v-model`、`v-model:layer`、`layers`、`label`、`placeholder`、`action`、`layersAfter`、`arrive`、`limit`、`material`、`tint`、`blur`、`optics`、`tempo`、`disabled`；支持 IME、AbortSignal、远端取消、异步失败保留查询，`icon` / `layer-icon` / `empty` 插槽 |
| `GlassLayer` / `GlassLens` | 可复用的 Vue 渲染层，非 React 桥接 |
| `GlassSwap` | 文本变更后的原版逐字模糊入场；`value` 接收字符串或数字。本版尚未支持原版任意节点的自动识别替换 |
| `sweepPage` / `sweepFrom` | 原版波浪转场函数，可在 `change` 回调内更新 Vue 状态；异步变化应返回 Promise 并等待 Vue `nextTick()` |
| `setGlassTempo` / `lightGlass` / `followGlass` | 原版节奏、落地光和布局跟随辅助函数 |

完整范围与差异见 [MIGRATION.md](./MIGRATION.md)。尚未列出的原版组件仍不能导入使用。


## 变体展示

展示页中展开组件下方的“更多变体”。Button 提供材质、颜色、透明度、尺寸、前后图标、纯图标、拖拽和禁用示例；Action Button、Tabs、Card、Badge 也有对应参数展示。Slider、Switch、Checkbox、Select 可以调整镜片、回弹、形状或节奏。展开前不挂载额外演示，避免让未查看的变体占用渲染资源。

## 新组件调用示例

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { GlassSlider, GlassSwitch, GlassCheckbox, GlassSelect, GlassSlideToConfirm } from 'vetra-ui'
import 'vetra-ui/style.css'
const volume = ref(50)
const enabled = ref(false)
const checked = ref(true)
const role = ref<string | null>('designer')
const roles = [{ value: 'designer', label: '设计师' }, { value: 'developer', label: '开发者' }]
async function confirm() {
  // 返回真实异步工作；reject 时组件恢复到可重试状态。
}
</script>
<template>
  <GlassSlider v-model="volume" label="音量" name="volume" />
  <GlassSwitch v-model="enabled" label="专注模式" name="focus" />
  <GlassCheckbox v-model="checked" label="记住选择" name="remember" />
  <GlassSelect v-model="role" label="身份" :options="roles" name="role" />
  <GlassSlideToConfirm label="滑动确认" :confirm="confirm" pending-label="处理中" success-label="完成" />
</template>
```

Slider 默认值为 50，Switch 为 false，Checkbox 为 true，Select 为 null；都可以不传 v-model 作为非受控控件使用。表单重置恢复到组件挂载时的初始值。`@change` 供观察交互使用，双向绑定使用 `v-model`。Slide 的 `confirm` 必须返回异步工作的 Promise；动作只在拇指到达终点后开始。

Select 使用原版液态弹层控制器，Vue 层负责原生 Popover、定位、键盘与表单连接。支持原生 Popover 的浏览器中弹层位于顶层；旧浏览器退回固定定位，不承诺跨越其他原生顶层弹窗。当前文字标签通过字符串选项提供，`option` 插槽可自定义选项内容。


## 按钮组、弹层与搜索

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { GlassButtonGroup, GlassButtonGroupItem, GlassDropdownMenu, GlassPopover, GlassMenu, GlassSearch } from 'vetra-ui'
import 'vetra-ui/style.css'
const query = ref('')
const checked = ref<string[]>(['guides'])
const radioValues = ref<Record<string, string>>({ view: 'grid' })
const actions = [{ id: 'copy', label: '复制' }, { id: 'delete', label: '删除', destructive: true }]
const settings = [
  { id: 'guides', label: '显示参考线', type: 'checkbox' as const },
  { id: 'grid', label: '网格', type: 'radio' as const, group: 'view', value: 'grid' },
  { id: 'export', label: '导出', type: 'submenu' as const, children: [{ id: 'png', label: 'PNG' }] },
]
const layers = [{ value: 'local', label: '本地', icon: '◈', items: [{ value: 'button', label: 'Glass Button', keywords: ['按钮'] }] }]
</script>
<template>
  <GlassButtonGroup label="作品操作">
    <GlassButtonGroupItem reveal="返回">←</GlassButtonGroupItem>
    <GlassButtonGroupItem>保存</GlassButtonGroupItem>
  </GlassButtonGroup>
  <GlassDropdownMenu label="管理作品" :items="actions" @select="console.log($event.id)" />
  <GlassPopover label="提醒我" title="什么时候？">
    <template #default="{ close }"><button data-glass-pick="" @click="close()">明天上午</button></template>
  </GlassPopover>
  <GlassMenu v-model:checked="checked" v-model:radio-values="radioValues" label="设置" :items="settings" />
  <GlassSearch v-model="query" label="搜索" :layers="layers" />
</template>
```

`GlassMenuEntry` 的 id 必须在所在列表唯一。菜单项 `action` 可返回 Promise，处理期间防止重复选择；失败通过 `action-error` 发出，菜单保留。普通项默认选择后关闭，checkbox / radio 默认保留，`closeOnSelect` 可覆盖。`trigger` 插槽替换按钮内容，不是在里面再放一个按钮。

远端 Search layer 提供 `search(query, signal)`，查询变化和卸载会 abort 旧请求。`action(item, layer)` 返回真实异步工作；失败保留查询并发出 `error`，成功后清空未被用户再次修改的文本。`search-error` 报告 provider 错误。`icon` / `layer-icon` 插槽可放 Vue 图标；数据中的 icon 使用字符串。

嵌套 Button Group 时，外层自动只排布间距，内层各有自己的玻璃；也可显式设置 `separate`。让整组玻璃成为菜单的触发面：

```vue
<GlassDropdownMenu label="更多操作" :items="items" over="center">
  <template #control>
    <GlassButtonGroup>
      <GlassButtonGroupItem @click="publish">发布</GlassButtonGroupItem>
      <GlassButtonGroupSeparator />
      <GlassButtonGroupItem popup-trigger label="更多操作">⌄</GlassButtonGroupItem>
    </GlassButtonGroup>
  </template>
</GlassDropdownMenu>
```

菜单从整组的玻璃展开；`popup-trigger` 项负责开关、键盘与焦点返回。通用 `asChild` 仍待迁移，见迁移清单。

## 兼容与宣传入口

目标为 Vue 3.5+ Web 项目。真实安装包已经验证 Vue 3.5.0、3.5.26；Chromium 和 Playwright WebKit 基础交互与绘制通过。Nuxt、真实 iPhone、国内 App WebView 和其他 UI 框架混用尚未认证，详见 [COMPATIBILITY.md](./COMPATIBILITY.md)。

中英文 README 与 GitHub Pages 手动工作流已准备，`pnpm build:site` 构建只含展示页的静态站点。仓库已公开，演示站通过 Cloudflare Pages 上线：[vetra-ui.pages.dev](https://vetra-ui.pages.dev/)。GitHub Pages 工作流仍受到 GitHub 账户付款 / spending limit 限制；npm 尚未发布，宣传顺序见 [LAUNCH.md](./LAUNCH.md)。

## 效果和性能

基础玻璃共享原版 WebGL2 上下文；Slider、Switch、Checkbox 保留原版 controls 的另一个共享上下文与原样着色器。静态表面休眠，离屏表面不绘制。`live` 只用于背景确实逐帧变化的场景，会持续产生采样与绘制成本。Vue 本身不会消除 WebGL 的 GPU 开销。

原版页面采样器支持普通 DOM、文字、平面色块等。CSS 渐变、滤镜、遮罩、旋转等背景不能保证被准确采样；建议像演示一样使用纯色与普通 DOM 元素。没有 WebGL2 或上下文丢失时退回 CSS；减少动态效果设置沿用原版降级。

`GlassBadge` 的文字流动是持续动效，会在可见时持续绘制。页面级 Sweep / Gather 使用自己的上下文，沿用原版设计，不属于组件共用的那个上下文。

源码级引擎与渲染逻辑校验不等于所有场景已经逐帧视觉一致。当前验收覆盖本仓库演示、输入交互、表单重置、原生表单提交值与降级；后续按组件增加原版与 Vue 版的视觉对照。

## 检查与构建

```sh
pnpm build
pnpm test
pnpm build:playground
pnpm test:package
# 可选：手机视口、CPU 6 倍减速的 Select 场景记录
pnpm perf:phone
# 启动 pnpm dev 后，在另一终端运行：
pnpm test:browser
```

浏览器检查使用 Playwright。Windows 默认使用已安装的 Chrome；其他系统先运行 `pnpm exec playwright install chromium`。也可用 `CHROME` 指定可执行文件。浏览器截图与报告输出到忽略跟踪的 `artifacts/`。

本轮结果与限制见 [VALIDATION.md](./VALIDATION.md)。手机减速场景已确认静止后停止绘制，但仍记录到长帧，不能据此宣称低端设备流畅。

## 来源与许可

Vetra UI 采用 [MIT 许可证](./LICENSE)。MIT 允许使用、复制、修改、分发、再许可和商业使用；分发软件或其主要部分时，须保留原有版权声明和许可声明。软件按“现状”提供，不附带许可证中所述的保证；完整条款以 [LICENSE](./LICENSE) 原文为准。

本项目基于 [Liquid Glass](https://github.com/bilalgursen/liquid-glass)，原作者为 **Bilal Abdullah Gürşen**，其原版代码采用 MIT 许可。Vetra UI 保留了上游渲染、光学和运动代码及相关署名；Vue 适配、组件集成、打包、演示和验证工作同样按 MIT 条款分发。Vetra UI 不声称继承的引擎或运动代码由本项目原创。

代码中还包含上游保留的第三方效果署名和许可说明，演示使用 Hugeicons Free。复制或再分发时，请同时保留适用的版权、许可和源码内声明；具体来源见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。[UPSTREAM.json](./UPSTREAM.json) 记录上游参考版本及源码完整性校验。
