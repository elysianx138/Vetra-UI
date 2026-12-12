# Validation

## Music application template

The template gallery and music player passed local library/playground builds, source-integrity/SSR tests and the existing browser regressions. `pnpm test:templates` covers desktop, touch viewport, reduced motion and unavailable WebGL2. Checks exercise playback, seek, volume, repeat, shuffle queue consistency, local file import, idle water rendering and URL cleanup after route unmount. The same template checks passed against the public production build on a local preview server. The new check is included in the existing Validate workflow. Hosted CI results remain separate from these local results.

Tests use headless Chrome with software GPU, including a 390px touch viewport. Real iOS/Android performance, screen readers, full dynamic snapshot parity and context-loss recovery are not certified. Public build reports a large shared JavaScript chunk warning, while the player itself loads on demand. Audio meter bars remain decorative. Template integration and asset notes are documented in docs/MUSIC_TEMPLATE.md.

## Unreleased — upstream demo correction

The previous custom showcase was not a visual parity check. The current gallery follows the upstream demo source layouts/data/icons and separates morph, stretch and grow examples. Added browser coverage for whole-group popup ownership, a single shared canvas, group-centered positioning, keyboard opening, disabled-trigger behavior and focus restoration. Local library/showcase builds, source/SSR checks, browser regressions and the repository-subpath site check passed. A real tarball consumer also passed types, bundle and SSR checks. Restored source menu dimensions and the neutral grid background after comparison with the upstream local docs page.

This is not a complete pixel or frame-by-frame parity certification. Existing source integrity tests protect inherited renderer/motion code; they do not establish end-to-end visual parity.

## 0.3.0-alpha.0

- Button Group reveal/text-swap, roving focus and reachable disabled actions passed.
- Dropdown stretch/morph, centered Popover placement, Menu grow, checkbox/radio models, nested keyboard navigation and hierarchy close passed.
- Search droplets, ranking/accent folding, completion, Chinese IME, stale-request abort, error recovery and pending unmount passed.
- No-WebGL2/no-Popover-API/reduced-motion fallbacks and 390px mobile interactions passed.
- Real tarball consumer checks passed with Vue 3.5.0 and 3.5.26: type checks, production bundle and SSR, including no remote search work on the server.
- Chromium 158 and Playwright WebKit 26.0 basic overlay/search interaction and glass drawing passed. This is not physical iOS Safari certification; see COMPATIBILITY.md.
- Existing upstream shaders/controllers remain protected; original Search timing, optics, rank, fold and height driver are now checked too.
- The public-site build/workflow is prepared for manual deployment. No public deployment, repository visibility change or social posting was performed.

## 0.2.0-alpha.0 validation

Validated locally against the production playground and a separate consumer installing the actual tarball.

## Passed

- `pnpm build`: Vue/TypeScript checks, ESM, lazy controls renderer, CSS and generated declarations.
- `pnpm test`: SSR for all exported components; independent model values; source integrity checks for unchanged engines, controls GLSL/helpers, the original slide/popup controllers and controls step/draw methods; no React imports.
- `pnpm build:playground`: type-checked production showcase and integration fixture.
- `pnpm test:browser`: original component interactions plus new primitives, fractional slider steps with nonzero min, switch/checkbox input, Select keyboard/typeahead/disabled options/focus restoration, native FormData/reset, Slide spring return/success/auto-reset/error retry, unmount during pending actions, mobile touch selection and no-WebGL/reduced-motion fallbacks.
- `pnpm test:package`: real tgz installed into an independent temporary Vue project; consumer type checks, production build, distributed CSS resolution and no React in the installed dependency graph.
- Button's material/tint/size/icon/pull variants render at a 390px viewport without horizontal overflow. Variant components mount only when expanded.

## Phone profile observation

`pnpm perf:phone` was run against the production build in headless Chrome with a 390 × 844 viewport, touch emulation and CPU throttled 6×. This uses a software GPU and is not a real-phone FPS guarantee.

The sampled Select opening recorded 146 GPU draw calls and 5 texture uploads in its initial observation window. Callback gaps included 24 over 34ms, with a maximum recorded gap of about 243ms. The animation continued settling after the initial 3.2 seconds; a later 700ms window recorded **0 draws and 0 uploads**.

This confirms eventual rendering sleep in this scene. It also shows substantial frame delays under this profile. A hardware baseline, direct upstream comparison, drawDom call counts and broader per-component phone profiles remain to be measured before making low-end performance claims. No original shader or spring values were changed to make the profile pass.

Detailed screenshots and JSON reports are generated locally into ignored `artifacts/`. The GitHub Actions workflow runs build, SSR/integrity and browser checks; earlier hosted runs were blocked by the account's billing/spending restriction before any build step started.

## Documentation site first batch — 2026-12-10

Local checks passed: `pnpm build`, `pnpm test`, `pnpm build:playground`, `pnpm test:browser`, `pnpm test:package` (Vue 3.5.26), `pnpm build:site`, and `pnpm test:site` against the static public output at `http://127.0.0.1:5186/Vetra-UI/`.

The site check now covers catalog filtering, Button and Dropdown documentation deep links and reload, demo selection, code-copy content and feedback (clipboard API stubbed for deterministic browser verification), mobile directory navigation, unknown routes, legacy demo anchors, asset failures and page errors. Desktop home/documentation and 390px guide screenshots were visually inspected. Browser interaction checks retain original renderer, motion, cleanup and fallback coverage. Tests now scroll the first demo into view after the new hero, and target the showcase when checking Sweep state.

This is local validation, not a deployment or a real-device certification. Only Button / Dropdown have standalone component documentation in this batch. Other components retain existing demos; full English documentation, homepage lazy mounting, all API pages and real App WebView checks remain pending. Hash routes share the entry HTML metadata.

### Liquid Glass site layout follow-up

The landing now uses a single Slide to Confirm and the original Sweep function to enter the component catalog. Live demos moved from the landing to the catalog; legacy anchors still resolve there. The documentation shell follows the reference site with frame rails, centered navigation, a full component sidebar, right-hand section links and Preview / Code panels. Default Button preview now matches its minimal code example.

Revalidated: library build, SSR/integrity, playground build, all three browser interaction suites, public site build and static-site browser checks at `/Vetra-UI/`. Site checks include the landing slider keyboard confirmation (`End`), navigation through Sweep and Preview / Code switching. Desktop and 390px screenshots inspected. No pixel-parity claim, full English site or public deployment.

## Catalog disclosures and Chinese action label

Removed the showcase universal box-sizing reset that overrode the Action Button label content-box. Browser measurement now reports a 92px outer label for 60px Chinese text plus padding, with no clipping. Added a content-fit regression assertion to tests/browser.mjs. Unified legacy variant disclosures with controls disclosures, and moved replay / slide simulation controls inside their respective disclosures.

Library build, SSR/integrity, playground and public-site builds passed. Main and second-wave browser suites passed, and a targeted 390px check covered expanded card variants, slide reset / simulated failure controls and Action Button success text without horizontal overflow. The combined browser run timed out once on mobile submenu Favourites; a standalone third-wave rerun passed all checks. Desktop and mobile screenshots inspected. Changes are local; deployment remains blocked on the disconnected Cloudflare Git integration.

## Component documentation expansion

Added 13 component detail pages linking to existing interactive examples. All 13 generated Vue examples were type-checked against local source; a 390px browser run visited and reloaded each new route, checked examples, overflow and page errors. This does not cover all API combinations or validate an independently installed package for each example.

## 跨浏览器基础冒烟（2026-12-10）

在 Windows 上使用本地开发站执行，390 × 844 视口。Chrome 158.0.8127.37、Edge 158.0.4370.61、Playwright WebKit 26.0 和 Playwright Firefox 144.0.2 均通过：语言自动选择与切换、Button、Slider / Switch / Slide to Confirm 的鼠标拖动、菜单、搜索、页面异常及浏览器控制台错误检查、组件目录水平溢出检查。后三类组件通过独立验证页面检查；验证页面不提供 favicon，测试排除其 favicon.ico 404。WebKit 与 Firefox 为 Playwright 测试构建，WebKit 不等于 macOS 或 iOS 的 Safari。

Chrome 的移动端触摸模拟通过 Slider、Switch 和 Slide to Confirm 拖动；既有测试覆盖移动端 Select、嵌套菜单和 Search。中文输入法检查使用合成 composition 事件，不代表真实输入法验证。WebGL2 禁用与减少动态效果的降级交互通过；这些检查均不等于真实设备 GPU 测试。

复现：先运行 `pnpm dev`（默认 127.0.0.1:5182），再运行 `pnpm test:smoke`、`pnpm test:touch`、`pnpm test:browser`、`pnpm test:engines` 和 `node tests/locale.mjs`。冒烟脚本需要安装 Chrome 和 Playwright WebKit / Firefox；Windows 上若存在 Edge 也会检查。可设置 `VETRA_ENGINE` 单独选择名称，或设置 `VETRA_URL` 使用其他开发站地址。触摸测试使用 Chrome DevTools 协议。

尚未验证：macOS Safari / Chrome、Linux 上的实际浏览器、iPhone Safari、Android Chrome、真实触摸设备与真实中文输入法。不能将本次结果表述为这些平台或设备已通过。

## 2026-12-11：第四批 Alpha 接入

库构建、pnpm test（含新增组件 SSR）和 playground 生产构建通过。新增 tests/fourth-wave.mjs 在 Windows Chrome 中覆盖：输入清空与焦点、原生 email invalid 错误 pill、dialog 关闭焦点返回、pills / tiles 展开尺寸、时间分钟键盘步进、通知堆栈 / 展开 / 清空，滚轮分钟步进、卸载后 canvas / Teleport 清理、无 WebGL2 / reduced-motion 输入与滚轮键盘降级，以及 390px 验证页横向溢出。截图为本地 artifacts/fourth-wave.png。该夹具不等于原版 demo 视觉对照；当前没有这五类全 API / 全平台 / 全场景一致的结论。

新增 UPSTREAM.json fourthFunctions 从原版源码计算哈希，验证 bindPills / bindTiles 等原函数正文；不以源码完整性替代最终交互与视觉验收。

### 本地网站接入（2026-12-11）

FourthScenes.vue 接入中英文组件目录、左侧导航和 Input / Dialog / Accordion / Toast / Date Reel 详情，详情显示实时演示及用法。tests/site-fourth.mjs 通过目录场景存在性、详情跳转、邮箱订阅、看板重命名、通知显示、中英文切换及 390px 布局检查；截图 artifacts/site-fourth-date.png 与 site-fourth-mobile.png。本地接入尚未部署至 Cloudflare，仍不表示全部原版 demo / API 已对齐。

## 2026-12-11：第四批按原版补齐检查

- `pnpm test:parity`：新增 Accordion 控制器 / 关闭反向 / 焦点 / 延迟卸载；Toast 四方向 swipe / 悬停暂停恢复 / 头部四层 haze 与 Reveal / 原位 promise；Date Reel intro / 中英文顺序 / AM-PM / 秒 / 闰日修正 / 数字键 / CDP 模拟触摸；Dialog 初始文本选择 / 提交焦点返回 / Alert Escape / 嵌套顶层 / 中断离场重开 / 非模态；Input invalid / 稳定 aria-describedby / 可访问消息持续 / 重复 pill / form reset / 禁用只读；网站路由、语言和 390px 布局。
- `pnpm test:browser`：既有完整三轮加第四批回归通过。构建、上游完整性和 SSR 通过；`pnpm test:package` 的独立 tgz 消费项目类型、生产包、CSS、SSR 和无 React 运行依赖通过。
- `node tests/capture-fourth-reference.mjs`：原版参考为本地 `.output/public` 既有静态构建（2026-12-10 生成），只读服务，不是本轮重建的上游发布。相同 1440×1000 视口记录 Accordion 静止 / 展开；原版与 Vue 根均 576×544、展开卡片均 400×128、闭合 pill 高均 56。截图与 JSON 在 `artifacts/fourth-reference/`。原版 Geist 与站点字体的宽度差异保留，没有像素 / 逐帧全等结论。
- 触摸为 Chrome DevTools 协议模拟，不是真机；当前屏幕阅读器、iOS Safari、Android、安全区、软键盘和全场景性能结论仍不成立。新的 CSS 过渡与原生焦点路径应继续扩大跨引擎验证。

本轮最终公开构建检查：pnpm build:site / test:site 通过，排除三份 validation HTML；体积提示的公共主 JS 约 632 kB（压缩前），不是 FPS 或真实设备性能测量。新增浏览器脚本在 Windows 使用 Chrome、其他平台使用 Playwright Chromium，并接入 Validate 的 test:parity 步骤；托管 CI 是否实际运行成功需要另查。

线上更新：提交 6d018dc 的 Cloudflare Pages 检查 success，生产地址的 tests/site-fourth.mjs 已通过。GitHub Validate 48775094232 的 Linux 构建 / SSR / 演示已通过，失败在 Playwright 1.57 不支持新的 ubuntu-latest（26.04）；runner 已固定 ubuntu-24.04，后续结果应检查实际运行，不把该环境失败写成组件失败或托管 CI 已全部通过。

Ubuntu 24.04 修正后的 Validate 48775667579 已通过浏览器安装和首轮交互，随后旧 second-wave 手机测试因 Linux 默认英文、却断言中文“新增”按钮而失败。该中文测试已显式选择 zh-CN，避免受宿主语言影响；本地该轮复测通过。

Validate 48776459883 已通过既有三轮浏览器检查，第四批夹具在依赖字体换行的 `height > 80` 固定排版断言失败；一行内容的卡片本来可以是 80px。该检查改为测量闭合高度并确认展开后确实增高，保留展开状态与内容检查，避免将字体排版差异当作组件失败。

Validate 48777283252 已通过完整 test:browser 和 Accordion 专项，Toast swipe 专项超时；检查测试坐标发现，其顶部通知的向上拖动坐标从中心约 y=50 移到 y=-15，越出浏览器视口；测试改用仍超过 40px 阈值且留在视口内的 45px 上拖，并逐方向记录结果，避免依赖视口外的合成 mouseup 行为。

生产构建复现进一步确定：第四批 validation 入口漏了直接 CSS import，开发模式通过 barrel 自动带入样式，但生产摇树后没有保留；Toast 成为文档流内容，测试鼠标坐标落在视口外的 HTML 上，因此实际没有命中通知。这才是 Toast 专项持续超时的根因；前述坐标修正只是测试健壮性改进，不能替代根因。现按其他 validation 入口显式导入 src/style.css，并在指针测试前断言 Toast 的 computed position 为 fixed。公开网站和消费项目原本就有显式 CSS 导入。

CSS 修复后的 Validate 48780932238 暴露 reel 测试在入场 / 弹簧未停时接着滚动的时机假设（语义值已为 31，但可见位置仍在途中，wheel 正确接住当前位置）。现先等待选中行到达中心，再检查 wheel 加一；错误 pill 退出也等待实际移除，不依赖单一机器帧速。另补测全局 tempo，并将 Accordion 可选 quick 的默认值显式保留 undefined，避免 Vue 的 Boolean 缺省转换阻止全局继承。
