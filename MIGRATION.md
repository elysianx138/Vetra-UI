# 原版组件迁移清单

目标：以原版完整组件目录为范围，保留材质与动态效果，原生迁移到 Vue；此文件记录真实进度，不用简化 CSS 控件代替尚未迁移的效果。

## 已接入

Button、Action Button、Tabs、Card、Badge、Slide to Confirm、Slider、Switch、Checkbox、Select、Button Group、Dropdown Menu、Popover、Menu、Search、Sweep。Layer、Lens 和文字版 Swap 是构建块。

Layer / Lens / Badge / Slide 的原版 effect 内部渲染、输入处理和清理逻辑保持原样，仅将挂载、更新和卸载入口改为 Vue。Badge 的 `children` 文本参数改名为 `text`。Action Button 的状态、取消过期结果、尺寸观察、液滴状态、成功脉冲和标签计时迁到 Vue。

Select 的 createMorph 控制器保持原样；Slider / Switch / Checkbox 保留 controls 的完整独立 renderer、GLSL 与原版 step / draw 方法。Slider 步进对齐到 min，使非零起点与原生 range 的表单步进一致。Vue 适配处理状态、生命周期、原生表单与键盘。

这些组件通过浏览器交互验证，并不表示原版所有属性和变体都已迁完。

## 已知接口差异

- Button 的 `asChild` 尚未迁移，当前固定渲染原生 button。异步行为通过 `action` 属性提供，不能依赖 `@click` 监听器的 Promise 返回值自动进入 pending。
- Action Button 的标签目前是字符串属性，图标提供插槽；尚未提供原版任意 ReactNode 标签对应的通用 Vue 节点接口。
- Tabs 采用原生 radiogroup、Vue v-model 与隐藏表单值；保留键盘及拖拽选择。当前不依赖 React UI SDK，后续审查复杂输入边界和辅助技术行为。
- Swap 当前只迁移文本分支，任意节点替换尚待迁移；Reveal 的保留图标与替换图标分支现已接入 Vue。
- 暗色环境的完整 CSS 回退、主题预设与所有原版 demo 的视觉对照尚待补齐。

- Select 当前选项标签为字符串，提供 option 插槽；尚未迁移原版任意节点标签接口。原生 Popover 不可用时退回 fixed 定位，所有原版极端布局与嵌套顶层场景仍需单独对照。
- 新 controls 的主题、尺寸、颜色与主要光学参数已接入；Slider 图标改为 Vue 插槽。

- Button Group 复用原 Layer，保留原版尺寸、共享运动、Reveal 时序与 followGlass；Vue Toolbar 行为独立实现。嵌套外层现在自动识别为仅排布的工具栏；也可显式使用 separate。菜单的 control 插槽内可放 GlassButtonGroup，用 popup-trigger 标记开关项，整组首个 canvas 直接交给原版 popup 控制器，不叠加第二块 Layer。通用 asChild 仍未迁移。
- Dropdown / Popover / Menu 分别使用原 createMorph 的 stretch / morph / grow，控制器与常量保持原样；Vue 层负责定位、原生 Popover、生命周期与键盘。菜单接口采用 items 数据结构，Popover 采用内容插槽；并非原版 React compound API 逐字翻译。
- Menu 已接入勾选、单选、分隔、标签和子菜单；复杂 RTL、动态嵌套布局与辅助技术仍需扩大验证。
- Search 的排名、折叠、光学参数和高度弹簧驱动保持原版逻辑；查询与 layer 使用 v-model，图标使用字符串或 Vue 插槽。只保留远端 Promise 的活跃结果，IME 和 stale 请求已验证。普通文本自动 Swap 已接入 Button Group；任意 VNode 替换仍不是完整原版分支。

## 尚待迁移

| 原版组件 | 必须保留的重点 |
| --- | --- |
| Input / Input Error | 原版清空液滴、校验摇动与错误提示弹簧 |
| Dialog | 原版磨砂、进出场、焦点捕获与 Alert 变体 |
| Accordion | 原版 pill / tiles 尺寸弹簧，在 engine.drive 同帧运行 |
| Toast | 原版堆栈、拖动、展开、页面 Gather |
| Date Reel | 原版滚轮、拖动、甩动、吸附、Date / Time 输入 |

## 原版演示恢复

上一轮展示使用了自定义的相似场景，不能作为原版效果迁移完成的依据。现在 playground/ThirdComponents.vue 对照原仓库的实际 demo 恢复：Message 工具栏、split 与尺寸、地图竖排组、Dropdown 原位 morph / stretch / group、Remind me Popover、圆形 Menu / options / 四方向、Search 的原版数据与延时结果。网格使用原版 13 列、40px 单元和逐格透明度；图标使用相同 Hugeicons Free 路径，通过原生 Vue SVG 绘制。

这些是 Vue 适配后的原版演示，仍需区分“还原场景与使用原版控制器”和“所有场景逐帧视觉一致”。字体、宿主页面、性能和输入行为也会影响结果；当前没有全场景像素一致结论。

## 后续验收

同背景、同尺寸、同操作对照原版和 Vue：静止、悬停、按压、拖动、松手、成功与失败、键盘、触屏和减少动态效果。Select 已记录手机小视口、CPU 6 倍减速下的 GPU 绘制、纹理上传和帧回调间隔，稳定后绘制归零，但有长帧。原版对照、drawDom 次数和其他组件的完整手机 profile 仍待补齐，见 VALIDATION.md。在这些检查覆盖前不宣称全目录或全场景逐帧一致。

## 文档站首批改造（2026-12-10）

新增站点导航、可筛选组件目录、Button / Dropdown 独立详情、新手安装指南、FAQ、AI 接入和兼容许可页。既有演示继续保留，组件与 core 未改动；详情覆盖不表示其他组件 API 文档已补齐。采用 hash 路由，兼容旧演示锚点。公开站点尚未部署，英文站、首页重型演示按需挂载和其余组件详情仍待完成。

网站布局按 Liquid Glass 实际站点继续调整：首页使用 Slide to Confirm 和原版 Sweep 进入组件页，实时陈列移至组件目录；文档增加三栏导航及 Preview / Code 面板。未改动组件引擎或物理参数，未扩展已迁移组件范围。旧演示锚点现在进入组件页并定位对应演示。

## 演示排版修正

统一旧版变体入口与新 controls 的折叠区排版，将演示重放 / 模拟失败操作纳入折叠区。移除演示容器通配的 box-sizing 覆盖，恢复 Action Button 标签自身的 content-box，避免中文标签被裁切。组件渲染与运动逻辑未改变。

## 面向使用者的文档整理

官网陈列与 README 不再展示内部迁移和验证记录入口；维护记录保留在仓库中。README 改为官网入口、现有组件、安装示例和 MIT 来源说明，并更新为当前官网布局的真实截图。版本与实际安装方式仍明确说明。

## 组件文档扩充

为其余已展示组件补充独立详情页、主要接口和完整 Vue 示例，详情页链接至组件目录中的既有实时演示。13 个新增示例经 Vue 类型检查；这不表示所有属性、变体和无障碍场景已完成逐项文档或验证。构建块仍需进一步补充独立用法。

## README 语言入口

GitHub 默认 README 使用英文，简体中文保存在 README.zh-CN.md 并从首屏互相链接。网站提供中英文版本、浏览器首选语言检测和手动语言切换；英文文案仍需进一步人工审校。
