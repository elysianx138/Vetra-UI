# Vetra UI 接手文档

状态快照：2026-12-10。功能代码基线：`2f9da87`（恢复原版演示与整组菜单联动）。本文记录接手背景；后续组件进度以 [MIGRATION.md](./MIGRATION.md)、验证范围以 [VALIDATION.md](./VALIDATION.md) 为准。

## 先读懂项目要做什么

Vetra UI 是基于 Liquid Glass 原版渲染与运动底座的独立原生 Vue 组件库。面向独立开发者、设计师，以及用 AI 开发但不懂 shader / 复杂前端工程的人。主要使用环境是 Vue Web 项目，包括国内常见的后台项目。

用户已经明确对齐的要求：

- 保留原版折射、液态形变、弹簧、拉伸、回融等实际效果，再把组件层原生迁移到 Vue。
- 独立项目意味着自己的 Vue API、分发、文档与维护；不要擅自重新设计原版材质或运动。
- 不引入 React / React DOM / React bridge；不能通过嵌入原版 React 来交付。
- 产品首先是能直接接入项目的组件。网站负责体验和接入，不能用宣传页面替代组件交付。
- 面向初学者提供可直接复制的 Vue 用法和 AI 使用说明，避免要求使用者理解渲染引擎。
- 宣传渠道是小红书与 X；先有真实效果、接入路径和已验证链接，再宣传。

曾经出现的偏差：新组件演示被换成相似的自定义按钮场景，且工具组与菜单的联动未迁完整，用户明确拒绝。`2f9da87` 恢复了对应原版场景和关键联动。不要再次用“底层共用一个 renderer”证明最终效果一致，也不要仅凭源代码哈希通过就宣称完整迁移。

## 仓库与当前发布状态

| 项目 | 当前状态 |
| --- | --- |
| 工作目录 | `C:/Users/shiko/Desktop/Vetra-UI`；不要把 Vue 项目写进原 React 仓库 |
| 原版本地参考 | `C:/Users/shiko/Desktop/liquid-glass`，主要读 `src/components/liquid-glass/` 与 `src/docs/demos/` |
| GitHub | [elysianx138/Vetra-UI](https://github.com/elysianx138/Vetra-UI)，默认分支 `main`，当前 PUBLIC（用户已授权公开） |
| 版本 | `0.3.0-alpha.0`，仍处于迁移中的 Alpha |
| 包名 | `vetra-ui` 是本地包名；尚未发布 npm，也未确认公共注册表名称可用性 |
| 演示站 | 本地可运行；Cloudflare Pages 已上线：https://vetra-ui.pages.dev/；GitHub Pages 工作流仍受账单限制 |
| 运行依赖 | Vue peer `^3.5.0`；组件不要求 React、Three.js 或 Tailwind |
| 许可证 | MIT，保留原版及嵌入效果的署名；见 LICENSE、THIRD_PARTY_NOTICES.md |

上游参考提交记录在 [UPSTREAM.json](./UPSTREAM.json)：`476bd84cf60d344ce76c76625bfde2ece43bfe4b`。本地原版工作目录可能继续变化；需要对照被迁移的版本，不要直接把最新文件覆盖到 core。

2026-12-10 早期通过 GitHub CLI 复核时：仓库仍私有、About homepage 为空；基线提交对应的 [Validate 运行](https://github.com/elysianx138/Vetra-UI/actions/runs/48563359169) 失败。检查注释表明：账户近期付款失败或 spending limit 需要提高，build 没有执行步骤。**这既不是托管 CI 通过，也不是已证明代码构建失败。** 后续发布前重新检查，不要为了绕开限制擅自公开仓库或更改账户设置。

## 已接入的范围

| 范围 | 已接入内容与重点 |
| --- | --- |
| 基础展示 | Button、Action Button、Tabs、Badge、Card：原版 Layer / Lens / Badge 渲染与相关运动，Vue 状态与生命周期 |
| 拖动与表单 | Slide to Confirm、Slider、Switch、Checkbox、Select：原版拖动、controls renderer 和 popup 控制器；Vue model、原生表单和键盘适配 |
| 工具与弹层 | Button Group、Dropdown Menu、Popover、Menu：共享玻璃、Reveal、stretch / morph / grow；菜单勾选、单选、子菜单和整组触发面 |
| 搜索 | Search：液滴链、原版排名 / 光学参数 / 高度弹簧；Vue 查询状态、补全、中文 IME、远端请求取消和异步 action |
| 页面效果 | Sweep：原版页面转场函数及相关引擎源码 |
| 构建块 | Layer、Lens、文本 Swap、Reveal；构建块不作为额外产品组件充数 |

尚未迁移：Input / Input Error、Dialog / Alert、Accordion、Toast、Date Reel（含时间模式）。

“已接入”表示有 Vue 实现和对应检查，不表示所有原版 API、组合方式、暗色、无障碍或极端布局均已对齐。通用 `asChild`、任意 VNode 的完整 Swap、Select 任意节点标签等仍有缺口；详见 MIGRATION.md。

## 原版效果与 Vue 适配的边界

- `src/core/engine.ts`、DOM snapshot、gather / sweep / wave，以及 controls 的底层文件保留上游源码；受完整性检查保护。
- `layer.ts`、`lens.ts`、`badge.ts`、`slide.ts` 等把原 effect 接入挂载 / 更新 / 释放入口；不要随意改 shader、光学常量、弹簧或时序。
- `core/popup.ts` 保留原 `createMorph`。Vue 的定位、顶层、焦点和生命周期在 `usePopupSurface.ts` 与 `GlassPopupFrame.vue`。
- controls 使用原版独立 renderer，不要未经要求改到共享 engine。
- 原版的 React UI SDK 行为层没有直接进入 Vue 包。目前相应行为由 Vue / 原生 DOM 适配；复杂键盘与辅助技术仍需继续验证。
- 影响玻璃宿主几何的自定义运动使用原 engine 帧驱动，避免另起一套 rAF 导致玻璃与 DOM 错一帧。
- 背景采样遵循原版 DOM snapshot 的能力边界。不要用渐变、滤镜、遮罩、旋转背景测试后，误认为一定能被准确折射。

## 文件导航

| 路径 | 接手时关注什么 |
| --- | --- |
| `src/index.ts` | 真实导出；文档和 AI 示例不能使用尚未导出的组件 |
| `src/components/` | 原生 Vue 组件、模型、事件、插槽与 DOM |
| `src/core/` | 渲染、物理、快照和原版运动；校验范围见 UPSTREAM.json |
| `src/style.css` | 包分发样式；演示页全局 reset 不应进入组件包 |
| `src/popupContext.ts` | Button Group 与 popup 共用触发面、触发项与禁用状态 |
| `src/usePopupSurface.ts` | popup 的定位、顶层、关闭等待、观察与释放 |
| `playground/App.vue` | 原有演示陈列，由新站点壳加载；`playground/site/` 新增首批 Vue 文档页面，尚未公开部署 |
| `playground/ThirdComponents.vue` | 最近一轮恢复的原版对应演示 |
| `playground/ReferenceGrid.vue`、`ReferenceToolbar.vue`、`ReferenceIcon.ts` | 对应原版网格、工具组和相同 Hugeicons 路径；仅演示使用 |
| `playground/validation.html`、`third-validation.html` | 交互测试入口；公共站构建不能包含它们 |
| `tests/` | 完整性、SSR、浏览器、安装包、兼容与性能检查 |
| `scripts/build-site.mjs` | 公共构建、相对资源路径、分享元信息与测试页面排除 |
| `.github/workflows/` | Validate 与手动 Pages 发布；配置存在不代表实际成功运行 |
| `artifacts/` | 本地截图、报告、tgz；gitignored，不作为仓库内永久证据入口 |

## 本地启动与验证

使用 pnpm。当前开发验证环境 Node 24.13.0，CI 配置 Node 22；以 package 与锁文件记录为准。

```powershell
Set-Location C:/Users/shiko/Desktop/Vetra-UI
pnpm install --frozen-lockfile
pnpm dev
```

默认演示地址 `http://127.0.0.1:5182/`；新一轮演示可以从 `/#button-group` 查看。端口已占用时先识别已有服务，不要随意终止进程。

| 命令 | 用途 / 前置条件 |
| --- | --- |
| `pnpm build` | 类型检查、库 ESM / CSS / 声明构建 |
| `pnpm test` | 上游完整性与分发包 SSR；先构建 dist |
| `pnpm build:playground` | 完整演示及测试入口的类型检查与生产构建 |
| `pnpm test:browser` | 默认访问 5182；覆盖各轮交互、清理、移动视口和降级路径 |
| `pnpm test:engines` | Chromium / WebKit 基础检查；需准备对应浏览器，WebKit 可用 `pnpm exec playwright install webkit` 安装 |
| `pnpm test:package` | 重新 pack，安装到独立临时 Vue 项目，检查类型、构建、CSS、SSR 与无 React 依赖 |
| `pnpm perf:phone` | Select 的小视口 / CPU 降速采样，不是硬件浏览器 P95 基准 |
| `pnpm build:site` | 仅公共演示，输出 playground-dist；会覆盖 build:playground 的输出 |
| `pnpm test:site` | 公共构建后运行；默认需要站点从 `http://127.0.0.1:5186/Vetra-UI/` 提供服务 |

浏览器检查支持 `VETRA_URL`，服务地址改变时显式设置。Windows 上 Chromium 脚本默认使用安装的 Chrome；Linux CI 使用 Playwright Chromium。执行前读对应脚本，避免把请求失败误当成组件失败。

安装包例子：`pnpm pack --pack-destination artifacts`，再在消费项目安装真实 tgz 并导入 `vetra-ui/style.css`。不要提示用户从公共注册表安装一个尚未发布的包。

## 验证结论与性能欠账

历史本地检查已通过库 / 演示构建、完整性、SSR、真实 tgz 消费项目、浏览器交互、卸载清理、无 WebGL / 无原生 Popover / reduced motion、390px 视口等路径。Vue 3.5.0 与 3.5.26 做过消费项目验证；Chromium 158 与 Playwright WebKit 26.0 做过基础交互检查。

最新修正增加了：整组只使用一块 popup canvas、按整个组定位、键盘展开 / 焦点返回、禁用触发项。并修正了原版场景的默认菜单尺寸、图标、背景和返回标签。

不能据此宣称：

- 全场景逐帧 / 像素一致，或全部原版 API 已迁完。
- 真实 iOS、微信 / 小红书 WebView、Nuxt hydration、Firefox / Edge、与 Element Plus 整页混用已认证。
- 普通硬件加速浏览器有某个已实测的 P95 / FPS。

现有 `perf:phone` 使用无头 Chrome、软件 GPU 路径和 CPU 六倍降速。历史记录存在长帧，稳定后某次 700ms 采样的绘制与上传归零；这是单个 Select 场景，不是整库性能承诺。脚本没有保留完整原始帧序列，不能从现存汇总可靠补算 P95。

下一轮性能检查应记录 GPU renderer、浏览器 / 设备、刷新率、视口 / DPR、同时可见组件、场景和采样窗口；区分首次开合、预热后交互、静止。统计 P50 / P95 / P99 帧间隔、掉帧与长帧；浏览器 trace 检查实际呈现与 GPU 工作，rAF 间隔不能独自当作 GPU 渲染耗时。60Hz 场景以约 16.7ms 帧预算作为目标，不作为已实现成绩。

## 下一位开发者从哪里开始

用户当前要求：先记录项目，再整理 GitHub、规划演示网站。下一阶段的具体拆分和验收见 [ROADMAP.md](./ROADMAP.md)；传播草稿和已有部署准备见 [LAUNCH.md](./LAUNCH.md)。

建议顺序：GitHub 首页与资料整理 → 效果陈列 / 组件详情 / 接入说明的信息架构 → 整理现有 demo 与可复制用法 → 站点实现及验收 → 确认发布条件后上线。可视化工作台放在后续阶段，不抢占组件交付。

接手后先查 git status，读取 AGENTS.md、本文、MIGRATION.md、UPSTREAM.json；保留用户未提交的修改。改功能时同步迁移与验证记录。不要扩大公开范围、发布 npm 或发送社交内容来替代当前的文档整理与规划工作。

## 最新发布尝试（2026-12-10）

网站改造 `02e23fd` 已推送。用户已要求 Pages 在线展示，但创建 Pages 被当前私有仓库套餐限制拒绝（422）；发布工作流在构建前又被付款 / spending limit 限制拦截。详情与运行链接见 LAUNCH.md。随后用户明确授权公开：仓库现已 PUBLIC，Pages 已启用，但再次发布仍被账户付款 / spending limit 限制拦在任何构建步骤之前；随后 Cloudflare Pages 已上线并通过公开地址基础浏览器检查，见 LAUNCH.md。
