# 原版组件迁移清单

目标：以原版完整组件目录为范围，保留材质与动态效果，原生迁移到 Vue；此文件记录真实进度，不用简化 CSS 控件代替尚未迁移的效果。

## 已接入首版

Button、Action Button、Tabs、Card、Badge、Sweep。Layer、Lens 和文字版 Swap 是构建块。

Layer / Lens / Badge 的原版 effect 内部渲染、输入处理和清理逻辑保持原样，仅将挂载、更新和卸载入口改为 Vue。Badge 的 `children` 文本参数改名为 `text`。Action Button 的状态、取消过期结果、尺寸观察、液滴状态、成功脉冲和标签计时迁到 Vue。

这些组件通过首次浏览器交互验证，并不表示原版所有属性和变体都已迁完。

## 已知接口差异

- Button 的 `asChild` 尚未迁移，当前固定渲染原生 button。异步行为通过 `action` 属性提供，不能依赖 `@click` 监听器的 Promise 返回值自动进入 pending。
- Action Button 的标签目前是字符串属性，图标提供插槽；尚未提供原版任意 ReactNode 标签对应的通用 Vue 节点接口。
- Tabs 采用原生 radiogroup、Vue v-model 与隐藏表单值；保留键盘及拖拽选择。当前不依赖 React UI SDK，后续审查复杂输入边界和辅助技术行为。
- Swap 当前只迁移文本分支，任意节点替换与 Reveal 尚待迁移。
- 暗色环境的完整 CSS 回退、主题预设与所有原版 demo 的视觉对照尚待补齐。

## 尚待迁移

| 原版组件 | 必须保留的重点 |
| --- | --- |
| Slide to Confirm | 拖动、弹回、成功状态、光与形变 |
| Slider | 原 controls 物理与独立 WebGL runtime |
| Switch | 原 controls 物理、拖动、甩动与独立 WebGL runtime |
| Checkbox | 原 controls 绘制、选中动画与独立 WebGL runtime |
| Select | 原版弹出、镜片与融合形变，键盘、定位、表单与 ARIA |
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

同背景、同尺寸、同操作对照原版和 Vue：静止、悬停、按压、拖动、松手、成功与失败、键盘、触屏和减少动态效果。手机小视口及 CPU 6 倍减速检查采样次数、纹理上传与延迟帧。在这些检查覆盖前不宣称全目录或全场景逐帧一致。
