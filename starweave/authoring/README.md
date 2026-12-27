# 制作原稿与工具

日常开发直接使用 `starweave/media/` 中的成品。以下脚本供重新加工素材或研究关卡时使用。在仓库根目录运行，先保存工作区内尚未提交的美术和音频修改。

## 美术

`art/` 存放四批美术原稿，文件名的短编号对应脚本中的图集编号。四个 PowerShell 脚本按原始图集的网格裁切素材，并写入 `starweave/media/`。在 Windows 上使用 PowerShell 7 和 System.Drawing。四批可分别运行。

```powershell
pwsh -NoProfile -File starweave/authoring/media-v10.ps1
pwsh -NoProfile -File starweave/authoring/media-v11.ps1
pwsh -NoProfile -File starweave/authoring/media-v12.ps1
pwsh -NoProfile -File starweave/authoring/media-v13.ps1
```

第一批包含封面和精灵，后三批分别对应主线、奇潮、星歌的横竖屏海域。独立图标原稿见 [store/icon.png](../store/icon.png)。

## 声音

`audio/` 中保留了为本项目生成的两份立体声 WAV。安装仓库根目录的 Python 可选依赖后，运行 `python -X utf8 starweave/authoring/audio/export.py` 可在媒体目录重新导出背景音乐及三个音效。不同版本的音频编码库可能产生不同的二进制文件。

## 早期关卡试验

`prototypes/` 保留远海篇设计时使用的点位微调、难关搜索和终关变体脚本。运行 `npm ci` 后，使用 `node --require tsx/cjs starweave/authoring/prototypes/fit.cjs` 试算。也可将脚本名换成 `last.cjs` 或 `finale.cjs`。中间结果写到 `.local/experiments/`，两个终关搜索脚本可能输出同名文件。正式关卡由 `npm run levels:star` 统一生成。
