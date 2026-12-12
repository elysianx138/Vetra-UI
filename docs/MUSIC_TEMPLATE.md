# 音乐播放器应用模板

这是使用 Vetra UI 组合的 Vue 3 应用模板，当前处于 Alpha。它在仓库的 playground 中提供，尚未成为 npm 包中的独立播放器导出。

## 本地体验

在仓库根目录运行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开 `http://127.0.0.1:5182/#/templates`，选择音乐播放器。可直接访问 `/#/music`。独立开发入口为 `/music.html`，公共站点构建通过 hash 路由提供模板。

点击播放后才会发声。支持播放与暂停、上一首与下一首、进度拖动、音量与静音、列表循环、单曲循环和随机队列。导入本机音频后会自动播放第一首新导入曲目。文件仅在当前浏览器页面读取，刷新或离开模板后队列重置，不上传文件。

## 文件与组件

| 文件 | 用途 |
| --- | --- |
| `playground/music/Player.vue` | 音频、队列、组件组合和状态 |
| `playground/music/player.css` | 桌面与手机布局、深色样式 |
| `playground/music/water.ts` | 独立高度场、水波法线与背景折射 |
| `playground/music/garden.webp` | 枯山水背景 |
| `playground/music/0.mp3` 至 `3.mp3` | 合成试听音频 |
| `playground/site/ApplicationTemplates.vue` | 模板目录与静态示意缩略图 |

GlassCard 用于面板，GlassButton 用于操作与曲目，GlassSlider 用于进度和音量，GlassTabs 用于播放模式。水纹采样同一张背景照片，由模板独立实现。继承自 Liquid Glass 的组件渲染与弹簧保持原样。

## 替换内容

在 `Player.vue` 顶部修改 `songs`。每首歌包含 `title`、`artist`、`url` 和 `duration`（秒）。浏览器读取 metadata 后会更新实际时长。当前的 Kiln & Moss 和 Garden Hours 均为演示名称。

替换音频时可使用静态导入，确保 Vite 构建能发现文件。

```ts
import songUrl from './my-track.mp3'
const songs = ref([
  { title: '我的音乐', artist: '演出者', url: songUrl, duration: 0 },
])
```

替换 `garden.webp` 即可改变背景。照片需同源或正确允许 CORS，否则 WebGL 不能读取像素。当前使用整幅照片的 cover 裁切采样，尚未设计视频背景或在线曲库接口。曲目缩略图目前复用这张照片，独立封面可给数据增加 `cover` 字段后绑定对应图片。

## 接入自己的 Vue 项目

1. 按仓库 README 构建并安装真实本地 tgz 包，导入 `vetra-ui/style.css`。
2. 复制 `Player.vue`、`player.css`、`water.ts` 和使用的音频、图片到自己的项目。
3. 将 `Player.vue` 的组件导入从 `../../src` 改为 `vetra-ui`。
4. 将 `<Player />` 放入页面。`english` 控制按钮语言，`embedded` 适配当前演示站导航下的高度，在自己的页面中通常可省略。

本地导入不需要后端。接入在线曲库时自行处理 API、授权、音频访问和持久化队列。模板暂未提供统一业务控制器 API。

## 素材与许可

`garden.webp` 为本次模板生成的 AI 背景图。四首试听曲由项目内的确定性合成脚本生成，采用正弦谐波、音符包络和延迟，无外部录音采样。可选重建命令为 `python scripts/generate-music-demo.py`，需要 Python、NumPy 和 PATH 中的 FFmpeg，正常运行模板不需要这些工具。

播放器组合代码与合成脚本按仓库 MIT 条款提供。完整来源记录见 THIRD_PARTY_NOTICES.md。参考视频仅用于观察效果，未提取其中图片、音乐或源码。自行替换的曲目与图片由接入者确认使用授权。

## 验证范围与限制

- 使用浏览器原生 Audio API，编码格式支持随浏览器变化。错误音频会显示错误反馈。
- 顶部跳动条为装饰动画，尚未连接真实音频频谱。
- 无 WebGL2 时保留背景与可用的播放控件，水纹关闭。减少动态效果设置下不生成涟漪。
- 波纹结束后停止自己的动画帧。离开模板时停止音频、释放本地文件 URL、纹理、观察器与事件监听。
- 玻璃组件的背景快照与模板水纹各自绘制，没有承诺在动态折射下逐帧一致。
- 本地检查使用无头 Chrome 软件 GPU 与手机视口，未完成真实 iOS、Android、WebView 的性能和辅助技术认证。

运行 `pnpm build`、`pnpm test`、`pnpm build:playground` 和 `pnpm test:templates`。模板检查支持 `VETRA_URL`。公共构建为 `pnpm build:site`，应使用预览服务验证生产 hash 路由和资源。
