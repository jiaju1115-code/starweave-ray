# 小鳐织星

单机益智游戏，当前版本 1.3.0。小鳐连续选取珍珠织网，网住目标，规划下一步的落点。主线、奇潮探险与星歌新篇共有 240 关，另有每日挑战和九套造型。

[游戏规则、存档和完整构建说明](starweave/README.md) · [玩法代码](starweave/src/reef.ts) · [制作工具和源素材](starweave/authoring/README.md)

## 运行

从仓库根目录执行以下命令。开发使用 Node.js 24 与 npm。

```sh
npm ci
npm test
npm run build
```

打开生成的 `release/starweave/小鳐织星.html` 即可离线游玩。游戏不依赖平台 SDK。程序、数据、测试和素材集中在 [starweave/](starweave/) 目录，仓库根目录提供构建入口和版本锁定文件。

| 目录 | 内容 |
| --- | --- |
| [src](starweave/src/) | 画面、动效、逻辑、存档、最短路线求解器及三份关卡数据 |
| [media](starweave/media/) | 游戏使用的插图、精灵、音乐和音效，以及两张已停用的背景 |
| [authoring](starweave/authoring/) | 美术图集原稿、音频母带、导出工具及早期关卡试验 |
| [tools](starweave/tools/) | 关卡生成器、网页构建、Windows 桌面外壳和打包工具 |
| [test](starweave/test/) | TypeScript 规则测试、Edge 离线操作测试和演示录屏 |
| [store](starweave/store/) | 图标及中文介绍 |

## 可选任务

- `npm run levels:star` 按固定种子重建题库，会重写三份 JSON。常规构建可以直接使用现有题库。
- 界面测试和素材再制作可使用 Python 3.12 虚拟环境，执行 `python -m pip install -r requirements-dev.txt`。浏览器测试还需要 Microsoft Edge。
- `npm run build:windows` 使用 Windows、PowerShell 7 和 .NET Framework 编译器。首次运行会下载并校验 WebView2 SDK。桌面构建未签名，仍待目标设备验证。
- `npm run pack:star` 需要先生成桌面构建和五组界面截图，操作顺序见[完整说明](starweave/README.md#从源码重建)。发行包与录制结果保存在本地，制作原稿独立保留在仓库内。

本仓库仅用于开发和版本管理。商业发行前仍需核查游戏名称、商标、素材和发行规则。
