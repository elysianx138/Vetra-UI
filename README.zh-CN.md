# Vetra UI

原生 Vue 3 液态玻璃组件库，为你的界面带来真实的折射、形变与弹簧交互。

[在线体验](https://vetra-ui.pages.dev/) · [组件演示](https://vetra-ui.pages.dev/#/components) · [开始使用](https://vetra-ui.pages.dev/#/guide) · [English](./README.md)

[![Vetra UI 液态玻璃组件交互演示](./docs/assets/demo-zh.gif)](https://vetra-ui.pages.dev/)

Vetra UI 基于 [Liquid Glass](https://github.com/bilalgursen/liquid-glass) 二次开发，将组件层原生重构为 Vue，保留上游的 WebGL2 渲染与运动效果。用 Vue 的 `v-model`、事件和插槽即可接入，不需要了解 shader 或物理参数。

面向个人开发者与设计师，提供中文使用指南、实时组件演示、可复制的 Vue 示例和 AI 接入说明。运行时使用 Vue，不依赖 React、React DOM、Three.js 或 Tailwind。

> 当前版本为 `0.3.0-alpha.0`。npm 包尚未发布，请使用下方的本地安装包方式。

## 先体验，再使用

- [组件演示](https://vetra-ui.pages.dev/#/components)：亲手体验按压、拖动、液滴融合与菜单展开。
- [Button](https://vetra-ui.pages.dev/#/components/button)：最小 Vue 用法、尺寸与材质设置。
- [Dropdown Menu](https://vetra-ui.pages.dev/#/components/dropdown)：菜单操作、不同展开方式与整组触发。
- [新手指南](https://vetra-ui.pages.dev/#/guide)：环境准备、安装、文件位置和运行步骤。
- [AI 接入](https://vetra-ui.pages.dev/#/ai)：可直接交给 AI 的接入说明。

源码中另已接入 Input / Input Error、Dialog / Alert、Accordion、Toast、Date Reel（含时间模式）的 Alpha 初版，见 [Vue 用法与当前差异](./docs/REMAINING_COMPONENTS.md)。这批已接入网站组件演示与详情页。

## 应用模板

源码现包含音乐播放器模板，组合玻璃控件、真实音频播放、本机导入与鼠标水波。启动本地 playground 后打开 `/#/templates`。替换内容、接入项目及素材说明见[音乐播放器模板指南](./docs/MUSIC_TEMPLATE.md)。当前为仓库内 Alpha 模板。

## 组件

| 用途 | 组件 |
| --- | --- |
| 操作与反馈 | Button、Action Button、Slide to Confirm |
| 选择与表单 | Tabs、Slider、Switch、Checkbox、Select |
| 菜单与浮层 | Button Group、Dropdown Menu、Popover、Menu |
| 搜索 | Search |
| 内容展示 | Card、Badge |
| 页面转场 | Sweep |

还提供 Layer、Lens、文本 Swap 和 Reveal 等构建块。具体用法请查看[组件演示与文档](https://vetra-ui.pages.dev/#/components)。

## 安装与使用

需要 Vue `^3.5.0`，开发工具使用 Node.js 20.19+ 或 22.12+、pnpm 10.8.1。

先获取源码并生成安装包：

```sh
git clone https://github.com/elysianx138/Vetra-UI.git
cd Vetra-UI
pnpm install --frozen-lockfile
pnpm pack --pack-destination artifacts
```

在自己的 Vue 项目根目录中，安装生成的文件。将下面路径替换为你机器上的实际路径：

```sh
pnpm add "/path/to/Vetra-UI/artifacts/vetra-ui-0.3.0-alpha.0.tgz"
```

然后把组件放进 Vue 页面：

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { GlassButton } from 'vetra-ui'
import 'vetra-ui/style.css'

const saved = ref(false)
</script>

<template>
  <GlassButton size="lg" @click="saved = !saved">
    {{ saved ? '已收藏' : '收藏灵感' }}
  </GlassButton>
</template>
```

样式需显式导入 `vetra-ui/style.css`，无需全局注册插件。更多步骤见[开始使用](https://vetra-ui.pages.dev/#/guide)，排错见[常见问题](https://vetra-ui.pages.dev/#/faq)。

## 本地开发

在仓库目录运行：

```sh
pnpm dev
```

默认打开 `http://127.0.0.1:5182/`。修改组件源码使用 `src/`，演示与文档站位于 `playground/`。

```sh
pnpm build              # 构建组件库
pnpm test               # 完整性与 SSR 检查
pnpm build:playground   # 构建演示与测试页面
pnpm build:site         # 构建公共网站，输出 playground-dist
```

## 使用建议

玻璃折射需要背景内容，建议使用普通 DOM、文字和色块。渐变、滤镜、遮罩或旋转背景不保证准确采样。静态背景无需开启 `live`；流动文字等持续动效仍有 GPU 成本。WebGL2 不可用时使用 CSS 外观。

## 来源与许可

Vetra UI 采用 [MIT 许可证](./LICENSE)，允许个人和商业使用、修改与分发；分发软件或其主要部分时，须保留适用的版权与许可声明。软件按“现状”提供，完整条款以许可证原文为准。

感谢 **Bilal Abdullah Gürşen** 创作并开源 [Liquid Glass](https://github.com/bilalgursen/liquid-glass)。Vetra UI 独立维护 Vue 适配与组件接口，不是上游作者的官方 Vue 发行版，也不声称继承的渲染引擎、光学算法或运动代码由本项目原创。

上游及嵌入效果的署名与许可见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。复制和再分发时，请保留相关声明。
