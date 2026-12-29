# 竖屏模板与《月落洼》调查样章

## 本机试玩

双击 [试玩月落洼.cmd](试玩月落洼.cmd) 进入第二章「林中人」。侦探在厨房与小山北坡勘查，回候问室找安梧、伍艾菲问话。手记保存已取得的线索和推断，现场页有可展开的提示。比对出两条结论后，从手记进入本段收尾。无需清空所有可选线索。

双击 [通用模板.cmd](通用模板.cmd) 运行独立短篇《渡口》。它使用同一套竖屏界面，不读取案件材料。两套工程由本机 Windows Ren’Py SDK 运行。构建脚本和启动器优先使用环境变量 `RENPY_SDK`，未设置时查找与 `RenAI` 文件夹并列的 `renpy` 目录。

## 通用部分

[template/portrait.rpy](template/portrait.rpy) 提供 720 × 1280 画布、标题、对话、选项、回看、回退、三个存档位和二次确认。顶部和底部预留了固定边距。长记录和历史可拖动。长段落建议拆成几次点击，避免关键信息落在视口外。

- 新项目先复制构建好的 out/starter/game 中的 portrait.rpy、script.rpy 和本机 SDK 提供的字体到独立目录的 game 下。改 [starter/script.rpy](starter/script.rpy) 中的标题、唯一存档目录、封面、章节和 label start。封面按 648 × 472 显示。
- vp_tools 用于页头，vp_page 接受标题和可滚动正文，vp_pair 放置底部双按钮。修改 vp_locale 显示当前场景，save_name 显示在存档位。可变化的剧情状态使用 default，交互通过 call screen 和 Return 回到脚本修改状态。
- 移植已有项目时先在副本里合并同名 screen、style、label main_menu 与分辨率定义。单独检查人物坐标、背景构图、图片热区、动画与旧档。本模板没有自动改写其他游戏的脚本。
- 模板工程包只附脚本。若独立使用，需从本机 SDK 的 sdk-fonts 复制 SourceHanSansLite.ttf 到 game。发布前核对字体及各项素材的使用许可。

## 案件部分

[case/script.rpy](case/script.rpy) 实现勘查、暂缓追问、口供回忆、比对、手记和样章收尾。[build.mjs](build.mjs) 从当前 Web 项目的 case.js、prologue.js、chapters.js、portraits.js、art.js 读取两地的六件物证、两份口供、两条推断、人物设定与地图。导入脚本只面向本项目受信任的源码，不接受用户上传的可执行脚本。开场两段前情、调查交互、提示与收尾为本次样章编排。

立绘沿用 studio/renpy-export/game 下的 layeredimage 与 WebP。改变工坊素材后先运行 node studio/export-renpy.mjs 并按需追加分层包路径，再构建样章。未生成过图层时可从原图运行 node studio/build.mjs。网页版和样章不互读存档。

## 重建与验证

在《月落洼》根目录执行。通用模板只需要 Node.js 和本机 SDK，样章另需工作区的 playwright-core 与 Chrome 将地图渲染成 PNG。

```powershell
node vertical/build.mjs --template
node vertical/build.mjs
node vertical/check.mjs
```

只改源文件。构建会覆盖 out 下相应工程的生成脚本。双击启动器只在工程尚未生成时触发构建。check.mjs 对两个可玩工程运行 lint，另建带 -test 后缀的工程和存档目录运行原生测试，覆盖用的是测试存档位 1。测试截图在 out/yueluowa-test 中，含剧情信息。开发测试限于桌面 SDK，尚未验证 Android、iOS 真机的刘海、手势和后台恢复。
