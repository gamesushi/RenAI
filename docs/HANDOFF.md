# RenAI 接手指南

## 给下一位 AI 的启动提示词

> 接手 https://github.com/gamesushi/RenAI 项目，完整阅读根目录的 AGENTS.md、开发计划书、docs/PROGRESS.md 和 docs/HANDOFF.md，核对现有实现及测试结果，从上次未完成的任务继续自主开发，直至完整版本交付。每个阶段必须提供可实际运行的《月落洼》游戏供我审核。每次阶段性工作结束后，将本阶段项目变更推送到 https://github.com/gamesushi/RenAI 的 `main` 分支，核对远端提交并返回提交链接。

## 从哪里开始

1. 先读 [总指令](../AGENTS.md)、[当前进度](PROGRESS.md)、[开发计划书](../output/pdf/RenAI-完整版开发计划书.md) 与 [验收要求](验收.md)。核对当前分支、工作区和最新提交，保留其他开发者的改动。
2. 按 [README](../README.md) 准备 Node.js 24、Chrome 和 Ren’Py 8.5.2 SDK。Windows PowerShell 中设置 `RENPY_SDK`，在仓库根目录依次运行 `npm.cmd ci`、`npm.cmd test`、`npm.cmd run check:vertical`。
3. 打开 [网页全案](../review/Yueluowa.html) 体验寻人、入庄、课堂和调查，运行 `.\vertical\试玩月落洼.cmd` 检查「林中人」的搜证、问话、比对、存读和回退。两版存档独立。
4. 记录已复现结果和未测项。后续按总指令第七节补齐其余项目管理文件，详细计划以现有计划书为准。

## 首轮交付

| 方向 | 源码入口 | 审核者应能复现的操作 |
| --- | --- | --- |
| 通用移植 | [竖屏模板](../vertical/template/portrait.rpy) · [样章构建器](../vertical/build.mjs) | 用另一部获授权的横版 Ren’Py 工程生成独立副本，检查双人轮流发言、换装、选项分支和回退。记录需要手调的场景 |
| 《月落洼》 | [序章](../prologue.js) · [案件数据](../case.js) · [网页逻辑](../game.js) · [原生脚本](../vertical/case/script.rpy) | 玩家以外来侦探身份从来信开始，先认识人物，再进入案件。改选序章分支后，只有亲历见闻能用于对证 |
| 回归与打包 | [网页测试](../test.mjs) · [原生测试](../vertical/case/test.rpy) · [打包脚本](../scripts/review.mjs) | 用 `npm.cmd run package:review` 重新测试并打包，独立打开审核件，附对应提交、复现步骤、实测截图和已知问题 |

不要在生成目录 `vertical/out/` 里维护源代码。不要把外部工程当成可信脚本执行，也不要提交密钥、原始扫描件、个人存档或含私有参考图的制作页面。
