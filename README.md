# RenAI

让 PC 横屏 Ren’Py 游戏能在手机竖屏上自然阅读。仓库以单人侦探游戏《月落洼·时珞庄案》作为内容和交互基准，提供网页全案、Ren’Py 竖屏模板、可玩的调查样章和分层立绘工坊。

**接手开发请先读 [20 页开发计划书](output/pdf/RenAI-完整版开发计划书.pdf) 的第 19、20 页，再看 [首轮交付与验收](docs/验收.md)。** [Markdown 稿](output/pdf/RenAI-完整版开发计划书.md) 供团队修订。通用横版导入、说话人自动换位、CG 智能取景和模型管理仍在规划中。

## 试玩《月落洼》

你是受托寻人的侦探。九月十九日日暮，一封没有落款的信把你引向西塘。你会先向谁问路，第二天又会在课堂上和谁谈起这座庄子？这些选择决定了日后哪些见闻能拿来对证。

| 审核包 | 如何打开 | 可审核的范围 |
| --- | --- | --- |
| [下载网页全案](https://github.com/gamesushi/RenAI/raw/refs/heads/main/review/Yueluowa.html) | 保存为 HTML 后用 Chrome 打开，可离线玩。GitHub 文件预览页只显示源码 | 从来信到尾声。三章、19 处地点、87 条案卷、21 组比对、九问结案 |
| [下载 Ren’Py 竖屏样章](https://github.com/gamesushi/RenAI/raw/refs/heads/main/review/Yueluowa-RenPy.zip) | Windows 解压到可写目录，设置下方的 `RENPY_SDK` 后运行 `.\Play.cmd`。无需 Node.js | 第二章「林中人」。查勘、追问、比对、手记、存读档、回退和样章收尾 |

<p>
  <img src="review/screens/title.png" alt="竖屏样章标题" width="30%">
  <img src="review/screens/hub.png" alt="两处现场与调查进度" width="30%">
  <img src="review/screens/people.png" alt="候问室中的安梧与伍艾菲" width="30%">
</p>

上图取自桌面 Ren’Py 的 720 × 1280 游戏画面。两版存档独立。网页直开与本地服务使用不同的存储位置，请固定打开方式。需要无剧透指引时查看 [玩法说明](试玩与改编说明.md)。源文件和测试包含谜底。

## 从源码运行

以下为验证过的 Windows x64 环境。只试玩现成 HTML 可以跳过全部安装。

- Git、PowerShell、[Node.js 24](https://nodejs.org/en/download) 和 [Google Chrome](https://www.google.com/chrome/)。交接时使用 Node.js 24.11.1、npm 11.14.1、Chrome 159。唯一 npm 开发依赖为 `playwright-core@1.66.0`。切图、地图与测试均调用本机 Chrome。
- 原生项目另需 [Ren’Py 8.5.2 SDK](https://www.renpy.org/release/8.5.2)。解压后保留 `renpy.exe`、`renpy.py`、`lib/py3-windows-x86_64/python.exe` 及 `sdk-fonts/SourceHanSansLite.ttf`。审核包的启动器从本机 SDK 复制字体。
- 仅重打审核包时需要 Windows 的 `tar.exe`。游戏、工坊演示与自动化测试都无需模型或服务密钥。

```powershell
git clone https://github.com/gamesushi/RenAI.git
cd RenAI
npm.cmd ci
npm.cmd test
npm.cmd run preview
```

打开 [本机游戏](http://127.0.0.1:4194/)。按 Ctrl+C 关闭服务。只要重建游戏和工坊，可以用 `npm.cmd run build`。生成的文件为根目录的《月落洼·时珞庄案.html》和 `studio/立绘工坊.html`。直接打开源码 `index.html` 前也要先构建。

### 竖屏开发

将示例路径改成本机 SDK 根目录。在同一个 PowerShell 窗口运行以下命令。仅试玩独立 ZIP 时，在解压目录设置第一行后直接运行 `.\Play.cmd`。

```powershell
$env:RENPY_SDK = 'C:\tools\renpy-8.5.2-sdk'
npm.cmd run check:vertical
.\vertical\试玩月落洼.cmd
```

`check:vertical` 会重新导出图层并构建两个可玩工程和两套独立测试工程。修改源码后用 `npm.cmd run build:vertical` 重建样章。通用短篇可运行 `.\vertical\通用模板.cmd`。构建目录 `vertical/out/` 中的脚本会被覆盖，请改动源文件。

### 立绘与外部服务

运行 `npm.cmd run build` 后用 `npm.cmd run studio` 打开 [本机工坊](http://127.0.0.1:4195/)。默认用五张已生成图集。只有明确设置 `PORTRAIT_COVERS` 才会将本机参考图嵌入制作页面。外接绘图服务可配置 `PORTRAIT_RENDER_URL`、`PORTRAIT_RENDER_MODEL` 和 `PORTRAIT_RENDER_KEY`。详见 [工坊说明](studio/使用说明.md)。测试仅调用本机模拟服务。

## 开发入口

| 要改什么 | 从哪里开始 |
| --- | --- |
| 受托寻人、人物身份与章节顺序 | [prologue.js](prologue.js)、[chapters.js](chapters.js) |
| 现场、口供、推断、地图和结案 | [case.js](case.js)、[art.js](art.js)、[game.js](game.js) |
| 五官、服装与剧情绑定 | [layers.js](layers.js)、[portraits.js](portraits.js)、[studio](studio) |
| 通用竖屏 UI、案件和导出 | [模板说明](vertical/README.md)、[portrait.rpy](vertical/template/portrait.rpy)、[案件脚本](vertical/case/script.rpy)、[构建器](vertical/build.mjs) |
| 自动化与交付 | [网页](test.mjs)、[工坊](studio/test.mjs)、[原生](vertical/check.mjs)、[验收清单](docs/验收.md) |

现有构建器只从本仓库受信任的游戏脚本中提取样章内容。请勿将上传的任意项目作为 JavaScript 执行。仓库包含单人版改编内容和示例图集，不含原始角色本、扫描页、私有封面、服务密钥或 SDK。作品及素材的权利归相应权利人所有，另行发行前请核对授权。
