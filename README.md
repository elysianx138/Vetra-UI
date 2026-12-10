# Vetra UI

基于 [Liquid Glass](https://github.com/bilalgursen/liquid-glass) 渲染底座的原生 Vue 3 液态玻璃组件库。

保留原版 WebGL2 着色器、弹簧与运动逻辑，把 React 组件层迁移到 Vue。运行时依赖 Vue，不包含 React、React DOM、Three.js，也没有把原版 React 组件嵌入 Vue。

**当前版本：`0.1.0-alpha.0`。这是首批组件迁移版本，尚未覆盖原版完整目录，也尚未发布 npm。** `vetra-ui` 是本地包名，暂时不要运行 `pnpm add vetra-ui` 从公共注册表安装。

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
pnpm add /path/to/vetra-ui-0.1.0-alpha.0.tgz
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

## 首版迁移内容

| 导出 | 原版效果与 Vue 接口 |
| --- | --- |
| `GlassButton` | 原版悬停膨胀、按压、橡皮筋拖拽拉伸；`material`、`size`、`tint`、`pull`，默认插槽、`icon-start` / `icon-end` 插槽、`@click`；传入 `action` 可锁定异步重复提交并通过 `@error` 接收失败 |
| `GlassActionButton` | 原版分离液滴、融合、成功脉冲、逐字标签与图标动画；`action`、`label`、`pendingLabel`、`successLabel`、`errorLabel`、`resetAfter`、`resetKey`、`@success`、`@error`；`sweep` 接原版页面转场 |
| `GlassTabs` | 原版运动镜片、折射、按住拖选；`v-model`、`options`、`label`、`orientation`、`name`、键盘方向键和 Home / End；`option` 插槽 |
| `GlassCard` | 原版径向边缘折射、材质参数与阴影；`material`、`tint`、`blur`、`live`、`optics`、默认插槽 |
| `GlassBadge` | 原版玻璃内流动文字与父容器悬停加速；`text`、`dotColor`、`speed`、`tint` |
| `GlassLayer` / `GlassLens` | 可复用的 Vue 渲染层，非 React 桥接 |
| `GlassSwap` | 文本变更后的原版逐字模糊入场；`value` 接收字符串或数字。本版尚未支持原版任意节点的自动识别替换 |
| `sweepPage` / `sweepFrom` | 原版波浪转场函数，可在 `change` 回调内更新 Vue 状态；异步变化应返回 Promise 并等待 Vue `nextTick()` |
| `setGlassTempo` / `lightGlass` / `followGlass` | 原版节奏、落地光和布局跟随辅助函数 |

完整范围与差异见 [MIGRATION.md](./MIGRATION.md)。不能用这张首版表推断原版其余组件已经可用。

## 效果和性能

共享原版 WebGL2 上下文；静态表面休眠，离屏表面不绘制。`live` 只用于背景确实逐帧变化的场景，会持续产生采样与绘制成本。Vue 本身不会消除 WebGL 的 GPU 开销。

原版页面采样器支持普通 DOM、文字、平面色块等。CSS 渐变、滤镜、遮罩、旋转等背景不能保证被准确采样；建议像演示一样使用纯色与普通 DOM 元素。没有 WebGL2 或上下文丢失时退回 CSS；减少动态效果设置沿用原版降级。

`GlassBadge` 的文字流动是持续动效，会在可见时持续绘制。页面级 Sweep / Gather 使用自己的上下文，沿用原版设计，不属于组件共用的那个上下文。

源码级引擎与渲染逻辑校验不等于所有场景已经逐帧视觉一致。当前验收覆盖本仓库演示、输入交互与降级；后续按组件增加原版与 Vue 版的视觉对照。

## 检查与构建

```sh
pnpm build
pnpm test
pnpm build:playground
pnpm test:package
# 启动 pnpm dev 后，在另一终端运行：
pnpm test:browser
```

浏览器检查使用 Playwright。Windows 默认使用已安装的 Chrome；其他系统先运行 `pnpm exec playwright install chromium`。也可用 `CHROME` 指定可执行文件。浏览器截图与报告输出到忽略跟踪的 `artifacts/`。

## 来源与许可

原版作者：Bilal Abdullah Gürşen。原版项目 MIT。Vetra UI 对原版引擎、材质与运动逻辑进行 Vue 适配，独立维护组件接口和发布；不是原作者的官方 Vue 发行版。

[LICENSE](./LICENSE) 保留原作者许可；[THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) 说明继承代码与波浪转场来源；[UPSTREAM.json](./UPSTREAM.json) 记录源代码版本、未改动文件与迁移渲染逻辑的校验值。
