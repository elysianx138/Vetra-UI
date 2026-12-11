# GitHub 页面与宣传准备

当前仓库已公开；演示站已部署到 Cloudflare Pages，npm 尚未发布。这里的文案没有向任何社交账户发送。

接手背景与验证边界见 [HANDOFF.md](./HANDOFF.md)；下一阶段 GitHub 整理、演示站结构和实施验收见 [ROADMAP.md](./ROADMAP.md)。本文保留部署准备与传播草稿，不表示已经启动发布。

## GitHub 入口

仓库首页负责说明“是什么、能用什么、怎样安装、限制是什么”；效果页负责让人直接点、拖、输入。宣传入口应该能从效果体验进入可复制的 Vue 用法，而不是只看宣传图。

- README.md：中文上手、真实 tgz 安装、组件接口、兼容性与来源。
- README.en.md：英文入口，供 X/Twitter 访客快速判断并接入。
- docs/assets/showcase.png：实际 Vue 页面渲染的预览图。
- COMPATIBILITY.md：清楚标注已测版本和待测平台。
- MIGRATION.md / VALIDATION.md：迁移范围、API 差异和已执行的检查。
- AI.md：面向使用 AI 的独立开发者，防止生成未实现的组件或误装公共 npm 同名包。

## 在线效果站

已有 `pnpm build:site`，输出 `playground-dist/`。公共构建只包含展示页，排除 integration validation 页面，支持仓库子路径和相对资源路径，并加入基础分享元数据。

`.github/workflows/pages.yml` 仅由 `workflow_dispatch` 手动触发。推送代码不会自动发布站点。发布前应先确认仓库/站点可见性和 GitHub Pages 权限，并处理此前遇到的 GitHub Actions 账单/额度限制。

按 GitHub 官方规则，Free 可用公共仓库 Pages；私有仓库的 Pages 取决于符合条件的付费计划。不能为了绕过限制擅自把仓库改成公开。参考：[GitHub Pages 自定义工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。

就绪后的部署步骤：

1. 确定公开演示地址与仓库可见性；Settings → Pages 选择 GitHub Actions。
2. Actions 手动运行 “Publish demo to GitHub Pages”。
3. 在真实发布地址检查所有资源、手机布局、Menu/Submenu、Search、降级，以及控制台错误。
4. 再把已验证的地址填入仓库 About、README 和宣传文案；没有真实发布前不放一个声称已经上线的地址。
5. 单独确定 npm 包名并发布版本，或提供真实 GitHub Release 安装包。不能让访客误以为现在可以从公共注册表安装本项目。

同一个静态产物也可以托管到别处。正式推广前应从小红书、微信与 X 的实际落地入口验证访问和浏览器行为。英文 README 已准备，完整英文效果站文案仍是下一步。

## 内容安排

首条内容突出一个连续体验：按钮按压 → 菜单回融 → Search 液滴展开。录制真实界面，画面里显示原生 Vue 调用方式与独立安装结果；不要把当前 Alpha 说成完整组件库、零性能成本或已经通过所有手机认证。

小红书标题草稿：**不会设计按钮？我把液态玻璃做成了 Vue 组件**

正文草稿：

> 想让自己的 Vue 项目更有质感，又不想从 shader 和动画参数开始写？我正在做 Vetra UI：保留 Liquid Glass 原版的折射和弹簧运动，把组件层原生迁移到 Vue。按钮、菜单、搜索都可以直接交互，用 v-model 和插槽接入，也给 AI 准备了使用说明。目前仍是 Alpha，完整目录和真机性能还在继续验证。公开演示和安装入口确认后会放出来。

X/Twitter draft:

> Building Vetra UI: native Vue 3 liquid-glass components based on Liquid Glass's original renderer and motion. Shared WebGL, spring interactions, v-model and slots. Still alpha; public demo and npm distribution are next. MIT, with upstream attribution.

发布时替换为已经实测的公开链接，配真实操作短片。先收集“哪个组件最想用、在哪种 Vue 项目中用、哪个设备卡顿”的反馈，再排后续工作。

## 2026-12-10 实际发布尝试

用户已授权提交 GitHub 并部署 Pages。README 提交 `05aaa32` 和网站改造提交 `02e23fd` 已推送至 main。

- 首次尝试时仓库为 PRIVATE；读取 Pages 配置返回 404，创建 workflow 类型 Pages 返回 422：`Your current plan does not support GitHub Pages for this repository.`
- 已触发 [Pages 发布运行 48698195359](https://github.com/elysianx138/Vetra-UI/actions/runs/48698195359)。build 没有执行任何步骤，检查注释说明近期付款失败或需要提高 spending limit；deploy 被跳过。这不是托管构建通过或代码构建失败的证据。
- 首次尝试未更改可见性，随后用户明确授权将仓库公开并继续部署（后续结果见下文）。

### 用户授权公开后的结果

仓库已改为 PUBLIC，GitHub Pages 创建成功，配置为 workflow 发布、HTTPS。GitHub 返回的预期站点地址为 `https://elysianx138.github.io/Vetra-UI/`，**目前尚未成功部署，不作为可用演示链接宣传**。

第二次 [Pages 发布运行 48698349754](https://github.com/elysianx138/Vetra-UI/actions/runs/48698349754) 仍在任何构建步骤之前失败，注释明确要求检查账户付款或 spending limit；deploy 被跳过。剩余操作：用户处理 GitHub Billing & plans 后，重新手动运行 pages.yml，等待发布成功并验证真实地址，再更新 About 和演示链接。未修改支付设置或 npm 发布状态。

## Cloudflare Pages 上线（2026-12-10）

用户连接 GitHub 并完成 Cloudflare Pages 部署，公开地址：[vetra-ui.pages.dev](https://vetra-ui.pages.dev/)。使用 main、`pnpm build:site`、`playground-dist`、Node 22。对公开地址运行站点浏览器检查通过，覆盖首页滑动、组件详情、交互、复制、移动视口与资源加载；测试脚本同时检查本地构建文件的元信息，不能单凭此结论认定线上元信息已全部验证。GitHub Pages 发布仍因账户账单 / 额度问题受阻。

## 第四批组件更新（2026-12-11）

`6d018dc` 已推送 main。Cloudflare Pages 的该提交检查返回 success（部署 `0d179473-c348-44e1-b56f-406d0b806f82`），并对 https://vetra-ui.pages.dev/ 实际运行新组件站点检查通过：五项目录和详情、邮箱订阅、看板重命名、通知、中英文切换与 390px 布局。npm 仍未发布。

本次 [Validate 48775094232](https://github.com/elysianx138/Vetra-UI/actions/runs/48775094232) 已实际执行；安装、库构建、SSR / 完整性、演示构建均通过，随后 Playwright 安装失败，日志为 `Playwright does not support chromium on ubuntu26.04-x64`。这是 ubuntu-latest 升级与锁定 Playwright 1.57 的环境不兼容，已将 Validate runner 固定到 Ubuntu 24.04；修正后的真实运行结果以 Actions 为准。此记录更新了历史账单拦截状态，不能继续把旧账单原因套用于本次运行。
