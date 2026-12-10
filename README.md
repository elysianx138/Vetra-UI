# Vetra UI

[English](./README.en.md) · 简体中文 · [兼容范围](./COMPATIBILITY.md) · [GitHub 与宣传准备](./LAUNCH.md)

维护与接手：[项目现状](./HANDOFF.md) · [GitHub 与演示站下一阶段计划](./ROADMAP.md)

![Vetra UI 的真实 Vue 渲染预览](./docs/assets/showcase.png)

基于 [Liquid Glass](https://github.com/bilalgursen/liquid-glass) 渲染底座的原生 Vue 3 液态玻璃组件库。

保留原版 WebGL2 着色器、弹簧与运动逻辑，把 React 组件层迁移到 Vue。运行时依赖 Vue，不包含 React、React DOM、Three.js，也没有把原版 React 组件嵌入 Vue。

**当前版本：`0.3.0-alpha.0`。这是持续迁移中的 Alpha 版本，尚未覆盖原版完整目录，也尚未发布 npm。** `vetra-ui` 是本地包名，暂时不要运行 `pnpm add vetra-ui` 从公共注册表安装。

## 本地开发

需要 Node.js 20.19+ 或 22.12+，使用 pnpm。

```sh
pnpm install
pnpm dev
```

打开终端显示的本地地址，默认 `http://127.0.0.1:5182/`。`playground/` 是组件演示与验证入口，组件源代码在 `src/`，可独立打包使用。

## 安装到自己的 Vue 项目

先在本仓库构建安装包：

```sh
pnpm pack --pack-destination artifacts
```

然后在自己的 Vue 项目安装这个真实文件（替换成自己的绝对路径）：

```sh
pnpm add /path/to/vetra-ui-0.3.0-alpha.0.tgz
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { GlassButton, GlassActionButton, GlassTabs } from 'vetra-ui'
import 'vetra-ui/style.css'

const range = ref<string | null>('week')
const options = [
  { value: 'day', label: '日' },
  { value: 'week', label: '周' },
  { value: 'month', label: '月' },
]
async function publish() {
  const response = await fetch('/api/publish', { method: 'POST' })
  if (!response.ok) throw new Error('发布失败')
}
</script>

<template>
  <GlassButton @click="console.log('clicked')">收藏灵感</GlassButton>
  <GlassActionButton
    :action="publish"
    label="发布作品"
    pending-label="正在发布"
    success-label="发布成功"
    error-label="重试"
  />
  <GlassTabs v-model="range" :options="options" label="日历范围" />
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

中英文 README 与 GitHub Pages 手动工作流已准备，`pnpm build:site` 构建只含展示页的静态站点。当前仓库仍私有，在线站点和 npm 均未公开发布，宣传顺序见 [LAUNCH.md](./LAUNCH.md)。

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

原版作者：Bilal Abdullah Gürşen。原版项目 MIT。Vetra UI 对原版引擎、材质与运动逻辑进行 Vue 适配，独立维护组件接口和发布；不是原作者的官方 Vue 发行版。

[LICENSE](./LICENSE) 保留原作者许可；[THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) 说明继承代码与波浪转场来源；[UPSTREAM.json](./UPSTREAM.json) 记录源代码版本、未改动文件与迁移渲染逻辑的校验值。
