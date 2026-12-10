# 兼容范围

本库面向 **Vue 3.5+ 的 Web 项目**，使用真实 DOM、Canvas2D 和 WebGL2。以下将已验证结果与待验证目标分开记录，不能把引擎支持等同于所有设备都流畅。

| 项目 | 当前范围与证据 |
| --- | --- |
| Vue | peer 为 `^3.5.0`。真实 tgz 在 Vue 3.5.0、3.5.26 的独立项目中完成类型检查、Vite 生产构建与 Node SSR。`useId()` 是 3.5 引入的 API，因此不承诺 3.4 或 Vue 2 |
| Vite / TypeScript | 当前构建使用 Vite 6.4.1、TypeScript 5.9.3；分发 ESM、CSS 和生成的声明文件。不依赖 Tailwind、React 或 UI SDK React |
| Node | 浏览器运行组件不需要 Node。项目开发环境验证于 Node 24.13.0；仓库 CI 配置使用 Node 22，托管运行仍受账户限制。不要将 CI 配置视为该环境已经执行成功 |
| Chromium | 本地 Headless Chrome 158 上完成交互回归、移动视口与降级测试 |
| WebKit | Playwright WebKit 26.0 的 Dropdown、Popover、Search 及基本玻璃绘制通过；运行在 Windows 自动化环境，不等于真实 macOS/iOS Safari GPU 认证 |
| Firefox / Edge | 尚未单独执行浏览器矩阵。Edge 基于 Chromium 也不能代替实际 Edge 认证 |
| WebGL2 | 完整材质依赖 WebGL2；不可用时退回 CSS，事件、表单和选择行为继续可用。已验证禁用 WebGL2 的降级路径 |
| 原生 Popover API | 支持时弹层进入浏览器顶层；不可用时退回固定定位。已模拟 API 缺失验证基础交互；fallback 不承诺越过其他原生顶层弹窗 |
| SSR | 已验证 Vue 服务端渲染与独立安装包的 SSR；引擎只在 mounted 后创建，Search 不在 SSR 启动远端查询。尚未完成完整 SSR 页面 hydration 回归 |
| Nuxt | Vue SSR 基础已具备，Nuxt 项目级接入与 hydration 尚待实测，不标记为正式认证 |
| Element Plus / Ant Design Vue | 本库样式以 `vetra-` 与 opt-in `data-glass-*` 为边界，不包含演示页的全局 reset。结构上可共存，但尚未做整页混用认证；这是视觉组件补充，不替代它们的复杂表格/表单系统 |
| 国内 App 内置浏览器 | 微信、小红书等 WebView 尚待真机测试；宣传前需在实际落地入口检查 WebGL 与弹层，并保留系统浏览器访问方式 |
| uni-app | uni-app H5 未实测；微信小程序等非 DOM 渲染目标不能直接使用 |
| 旧浏览器 | Vue 2、IE、不支持当前 ESM/DOM 能力的旧浏览器不在目标范围。未提供 legacy/polyfill 构建 |

## 接入约定

- 安装真实本地 tgz，然后从 `vetra-ui` 按需导入组件，并显式导入 `vetra-ui/style.css`。
- `v-model` 接组件状态，插槽放 Vue 内容。菜单使用 `items` 数据 API；与原版 React 的组合 API 不逐字对应，见 README 与 MIGRATION。
- 避免把背景中的 CSS 渐变、滤镜、遮罩、旋转当成可准确采样的内容。原版快照更适合文字、平面色块和普通 DOM。
- `live`、流动 Badge、Search 流动占位符会持续产生动态工作。Vue 框架切换不会消除 GPU 成本。
- 先测试目标设备上的真实数量、尺寸、动态背景和滚动容器；目前不承诺低端设备 60fps。

## 可复现检查

```sh
pnpm test:package
# 在已有当前版本 tgz 后验证最低 Vue 版本：
# PowerShell:
$env:VETRA_VUE_VERSION='3.5.0'
$env:VETRA_SKIP_PACK='1'
pnpm test:package
# 清理上面的环境变量后继续普通开发。

pnpm exec playwright install webkit
pnpm test:engines
```

JSON 和截图输出到忽略跟踪的 `artifacts/`。更广泛的平台支持应在实际验证后添加，不能仅凭包可以安装就宣称兼容。

官方参考：[Vue 3.5 / useId](https://blog.vuejs.org/posts/vue-3-5)、[Vue useId 与 SSR ID 稳定性](https://vuejs.org/api/composition-api-helpers#useid)、[WebGL2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext)、[Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)。
