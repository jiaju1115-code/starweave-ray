<p align="center">
  <a href="https://jiaju1115-code.github.io/starweave-ray/"><img src="starweave/media/cover.jpg" width="740" alt="小鳐织星 · 点击封面，开始海底冒险"></a>
</p>

<h1 align="center">小鳐织星</h1>
<p align="center"><strong>三颗珍珠织一张网。收起这一网，下一步你会游向哪里？</strong></p>
<p align="center">
  <a href="https://jiaju1115-code.github.io/starweave-ray/"><strong>▶ 在线试玩</strong></a>　·　
  <a href="https://github.com/jiaju1115-code/starweave-ray/releases/download/v1.3.0/starweave-ray-1.3.0.zip">下载离线版</a>　·　
  <a href="starweave/README.md">玩法手册</a>　·　
  <a href="README.en.md">English</a>
</p>
<p align="center">24 片海域　/　240 关　/　9 套造型　/　无广告、无内购、无需登录</p>

## 第一网，试试两步拿三星

打开[游戏](https://jiaju1115-code.github.io/starweave-ray/)，选 **星歌新篇 → 琴弦礁 → 第 1 关**。小鳐和一颗珍珠之间已经连着一条线。按住另一颗珍珠预览三角网，松手就能收星。想换个落点？滑到空白处再松手。

每次收网都会留下一条边，决定下一网的起点。有时眼前明明能收两颗星，空走一步却能更早通关。

<p align="center">
  <a href="https://jiaju1115-code.github.io/starweave-ray/"><img src="preview/dive.webp" width="720" alt="实机动图，琴弦礁按编号收星，流灯海用三角网点亮灯阵"></a>
</p>

没有倒计时。按 **Z** 撤销，**R** 重来，**H** 查看当前局面的提示。手机上点底部按钮即可。

## 三条航线，三种难题

| 从哪里出发 | 关卡 | 先试这一招 |
| --- | ---: | --- |
| 开始冒险 | 120 | 绕开海胆，再趁它睡着时从身边穿过。每片海域的终点都有一张明信片。 |
| 奇潮探险 | 60 | 直奔镜晶礁。金网只收金星，倒影只收蓝星，一步就能同时收走两颗。 |
| 星歌新篇 | 60 | 去流灯海点灯。网住亮灯会把它熄灭，有些关卡要拿三星就得先主动熄灯。 |

<p align="center">
  <img src="preview/mirror.jpg" width="49%" alt="镜晶礁，同一张网和它的倒影分别捕获金星与蓝星">
  <img src="preview/closet.jpg" width="49%" alt="小鳐衣橱，收齐 720 星解锁金羽朝阳">
</p>

第一份三星就能换上「桃花来信」。衣橱按每关最高星级累计，换装不扣星。想换设备时，在 **设置 → 冒险成绩备份** 复制成绩码，在另一台设备上合并即可。在线版和离线版分别保存进度。

如果你解出了「金羽宫」最后一关，欢迎[分享你的十步路线](https://github.com/jiaju1115-code/starweave-ray/issues/new?title=金羽宫的十步路线)。喜欢这趟冒险，可以点右上角的 **Star**，下次回来挑战每日谜题。

## 提示为什么知道下一步？

游戏先算出每组三颗珍珠能圈住哪些目标，再把剩余星星、灯的明灭、泡泡和海胆状态一起记下来。从当前局面做**广度优先搜索**，第一条抵达终点的路径就是最短解。搜索也保留空网换位的走法。

- [三角形判定与最短路径](starweave/src/reef.ts) · [主线生成器](starweave/tools/levels.ts) · [奇潮生成器](starweave/tools/tides.ts) · [星歌生成器](starweave/tools/song.ts)
- [小鳐游动](starweave/src/motion.ts) · [造型绘制](starweave/src/skins.ts) · [通关动画](starweave/src/celebrate.ts) · [图集与声音制作](starweave/authoring/README.md)
- [规则测试与实机回放](starweave/test/) · [构建、存档与素材说明](starweave/README.md)

## 本地开发

使用 Node.js 24 和 npm。只想玩的话，下载上方的离线包，解压后打开 **index.html** 即可。

```sh
git clone https://github.com/jiaju1115-code/starweave-ray.git
cd starweave-ray
npm ci
npm test
npm run build
```

| 命令 | 结果 |
| --- | --- |
| `npm run build` | 单文件离线版 `release/starweave/小鳐织星.html` |
| `npm run build:pages` | 静态网页 `release/pages/`，按需读取插画与音频 |
| `npm run levels:star` | 用固定种子重建三份题库，会覆盖当前关卡数据 |
| `npm run build:windows` | Windows 测试构建，需要 PowerShell 7 和 .NET Framework 编译器 |

**反馈问题**时请附上关卡名、浏览器和复现步骤。请勿在[公开 Issue](https://github.com/jiaju1115-code/starweave-ray/issues) 里粘贴个人信息或成绩码。

本项目使用 TypeScript、Canvas 和 SVG。图像与音频使用生成式工具辅助制作。仓库未授予额外的代码或素材使用许可。
