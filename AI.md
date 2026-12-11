# 给 AI 的 Vetra UI 使用说明

这是原生 Vue 3 组件库，处于持续迁移的 Alpha。不要生成 React，也不要用普通 CSS 毛玻璃替代组件引擎。不要擅自修改 shader、弹簧、光学与运动参数。

目前尚未发布 npm。先在本仓库运行 `pnpm pack --pack-destination artifacts`，再在用户项目中用本地 tgz 安装。导入 `vetra-ui` 和 **`vetra-ui/style.css`**。不需要 Tailwind。

已实现：GlassButton、GlassActionButton、GlassTabs、GlassCard、GlassBadge、GlassSlideToConfirm、GlassSlider、GlassSwitch、GlassCheckbox、GlassSelect、GlassButtonGroup、GlassDropdownMenu、GlassPopover、GlassMenu、GlassSearch；构建块 GlassLayer、GlassLens、文本版 GlassSwap、GlassReveal；函数 sweepPage、sweepFrom、setGlassTempo、lightGlass、followGlass。

GlassButton 使用默认插槽。GlassActionButton 使用字符串 `label` 属性以及 `action` 函数属性，异步动作返回 Promise，成功/失败标签用 `success-label` / `error-label`。GlassTabs 使用 `v-model`、`options` 和必须提供的 `label`。

准确调用：`<GlassTabs v-model="range" :options="options" label="范围" />`。`label` 作为 radiogroup 的无障碍名称。选项为 `{ value: string, label: string, disabled?: boolean }`。model 类型为 `string | null`。

GlassBadge 使用 `text` 属性。Card 默认插槽放内容，尺寸和内边距用用户自己的 CSS。Button 和 ActionButton 用 `material="tinted"` 加自己的 background/text color 设置有色玻璃。

新增 Alpha 导出包括 GlassInput、GlassInputError、GlassDialog、GlassAccordion、GlassDateReel、GlassToaster 和 createGlassToaster；用法与差异见 docs/REMAINING_COMPONENTS.md。GlassToast 是内部实现，不能当作公开导出使用；不要虚构原版 compound/controller API。所有属性类型由 SFC 生成，安装后的声明文件是 API 依据。

背景优先使用纯色、文字与普通 DOM 色块。原版快照不能准确捕获 CSS 渐变、滤镜、遮罩、旋转等。只在动态背景确有需要时开启 Card 的 `live`。不要为每个组件再创建 WebGL2 上下文。

GlassSlider 的 v-model 是数字，GlassSwitch / GlassCheckbox 是布尔值，GlassSelect 是 string | null。提供 label 作为可见标签与无障碍名称；name 接原生表单，disabled 禁止交互。Select 的 options 是 {value,label,disabled?}[]，label 是字符串。

GlassSlideToConfirm 使用字符串 label 和 confirm 函数属性；confirm 返回 Promise。不要用 @confirm 替代异步函数。使用 pending-label / success-label / error-label 定制状态，reset-after 自动恢复，组件实例 reset() 手动恢复。

Slider、Switch、Checkbox 必须使用原 controls 独立 renderer；不要改成 engine.ts 的通用表面。现有两类引擎都各自共享上下文，不能每个组件创建新上下文。

Button Group 使用 GlassButtonGroupItem 子项，不要在组里放另一个 GlassButton。给图标子项 reveal="说明" 可展开词语。Separator / Text 是辅助组件。

Dropdown/Menu 使用 items: GlassMenuEntry[]，id 唯一。Menu 的勾选和单选分别用 v-model:checked (string[]) 与 v-model:radio-values (Record<string,string>)。submenu 的 children 放下一层。trigger 插槽只是触发按钮的内容，不放另一个 button。要让整组玻璃展开为菜单，在 control 插槽内放一个 GlassButtonGroup，并在开关项 GlassButtonGroupItem 上加 popup-trigger；不要额外添加 GlassButton 或 GlassLayer。外层嵌套工具组会自动只保留间距。Popover 的默认插槽提供 close()，用它关闭。

Search 使用 v-model 字符串、v-model:layer string|null、layers 数组；每层可以提供 items 或 search(query, signal)。远端请求要响应 AbortSignal。action(item,layer) 返回 Promise；不要只监听 select 而丢掉异步工作。

兼容性以 COMPATIBILITY.md 为准：Vue 3.5+，不是 Vue 2/小程序库。Nuxt、App 内置浏览器和真实 iOS 设备尚待项目级验证。不要虚构已上线的演示地址或公共 npm 发布。
