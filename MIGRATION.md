# 原版组件迁移清单

目标：以原版完整组件目录为范围，保留材质与动态效果，原生迁移到 Vue；此文件记录真实进度，不用简化 CSS 控件代替尚未迁移的效果。

## 已接入

Button、Action Button、Tabs、Card、Badge、Slide to Confirm、Slider、Switch、Checkbox、Select、Sweep。Layer、Lens 和文字版 Swap 是构建块。

Layer / Lens / Badge / Slide 的原版 effect 内部渲染、输入处理和清理逻辑保持原样，仅将挂载、更新和卸载入口改为 Vue。Badge 的 `children` 文本参数改名为 `text`。Action Button 的状态、取消过期结果、尺寸观察、液滴状态、成功脉冲和标签计时迁到 Vue。

Select 的 createMorph 控制器保持原样；Slider / Switch / Checkbox 保留 controls 的完整独立 renderer、GLSL 与原版 step / draw 方法。Slider 步进对齐到 min，使非零起点与原生 range 的表单步进一致。Vue 适配处理状态、生命周期、原生表单与键盘。

这些组件通过浏览器交互验证，并不表示原版所有属性和变体都已迁完。

## 已知接口差异

- Button 的 `asChild` 尚未迁移，当前固定渲染原生 button。异步行为通过 `action` 属性提供，不能依赖 `@click` 监听器的 Promise 返回值自动进入 pending。
- Action Button 的标签目前是字符串属性，图标提供插槽；尚未提供原版任意 ReactNode 标签对应的通用 Vue 节点接口。
- Tabs 采用原生 radiogroup、Vue v-model 与隐藏表单值；保留键盘及拖拽选择。当前不依赖 React UI SDK，后续审查复杂输入边界和辅助技术行为。
- Swap 当前只迁移文本分支，任意节点替换与 Reveal 尚待迁移。
- 暗色环境的完整 CSS 回退、主题预设与所有原版 demo 的视觉对照尚待补齐。

- Select 当前选项标签为字符串，提供 option 插槽；尚未迁移原版任意节点标签接口。原生 Popover 不可用时退回 fixed 定位，所有原版极端布局与嵌套顶层场景仍需单独对照。
- 新 controls 的主题、尺寸、颜色与主要光学参数已接入；Slider 图标改为 Vue 插槽。

## 尚待迁移

| 原版组件 | 必须保留的重点 |
| --- | --- |
| Button Group | 原版 Toolbar 行为、标签和图标变化 |
| Dropdown Menu / Menu | 原版玻璃菜单、选项光与键盘导航 |
| Popover | 原版弹出与融合形变、定位、关闭、焦点 |
| Search | 原版展开、搜索结果、液滴链与键盘行为 |
| Input / Input Error | 原版清空液滴、校验摇动与错误提示弹簧 |
| Dialog | 原版磨砂、进出场、焦点捕获与 Alert 变体 |
| Accordion | 原版 pill / tiles 尺寸弹簧，在 engine.drive 同帧运行 |
| Toast | 原版堆栈、拖动、展开、页面 Gather |
| Date Reel | 原版滚轮、拖动、甩动、吸附、Date / Time 输入 |

## 后续验收

同背景、同尺寸、同操作对照原版和 Vue：静止、悬停、按压、拖动、松手、成功与失败、键盘、触屏和减少动态效果。Select 已记录手机小视口、CPU 6 倍减速下的 GPU 绘制、纹理上传和帧回调间隔，稳定后绘制归零，但有长帧。原版对照、drawDom 次数和其他组件的完整手机 profile 仍待补齐，见 VALIDATION.md。在这些检查覆盖前不宣称全目录或全场景逐帧一致。
