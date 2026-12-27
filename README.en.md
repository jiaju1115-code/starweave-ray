<p align="center">
  <a href="https://jiaju1115-code.github.io/starweave-ray/"><img src="starweave/media/cover.jpg" width="740" alt="A little ray weaving a net of stars beneath the waves"></a>
</p>

<h1 align="center">小鳐织星 · An underwater puzzle game</h1>
<p align="center"><strong>Three pearls make a net. The edge you keep shapes your next move.</strong></p>
<p align="center"><a href="https://jiaju1115-code.github.io/starweave-ray/"><strong>▶ Play in your browser</strong></a> · <a href="https://github.com/jiaju1115-code/starweave-ray/releases/download/v1.3.0/starweave-ray-1.3.0.zip">Offline download</a> · <a href="README.md">简体中文</a></p>

Guide a little ray through **240 puzzles across 24 seas**. There’s no timer, login, advertising or in-app purchase. The interface is in Simplified Chinese. Here’s how to find your way around.

## Try a two-move puzzle

Choose **星歌新篇 → 琴弦礁 → 1**. The ray and a pearl are already connected. Hold another pearl to preview the triangle, then release to catch the numbered star. Slide away before releasing to cancel. Keep an eye on the edge that stays behind.

<p align="center"><a href="https://jiaju1115-code.github.io/starweave-ray/"><img src="preview/dive.webp" width="720" alt="Gameplay showing numbered stars and a lantern puzzle"></a></p>

| On screen | Where it takes you |
| --- | --- |
| 开始冒险 | The 120-level campaign. Dodge sea urchins, pop bubbles and find 12 postcards. |
| 奇潮探险 | 60 freely selectable puzzles. Try 镜晶礁 to catch a gold star and a blue star with a net and its reflection. |
| 星歌新篇 | 60 more puzzles with ordered stars, lanterns that toggle on every hit, and a harbor to reach on your last move. |
| 小鳐衣橱 | Preview nine outfits. Earn three stars for the first unlock. Changing outfits costs nothing. |
| 每日挑战 | A daily puzzle chosen using your device’s local date. |

Use **Z** to undo, **R** to retry, or **H** for a hint. On a touchscreen, use the three controls below the board. Progress stays in your browser. To transfer scores between the online and offline versions, use **设置 → 冒险成绩备份**.

## How the solver works

The [TypeScript solver](starweave/src/reef.ts) precomputes which targets each triangle covers. Breadth-first search tracks the two anchors and the state of the targets and obstacles. It considers empty casts, too. Sometimes an empty net is the shortest way home.

For local development, run these commands with Node.js 24 and npm.

```sh
git clone https://github.com/jiaju1115-code/starweave-ray.git
cd starweave-ray
npm ci
npm test
npm run build
```

Open `release/starweave/小鳐织星.html` for the self-contained game. Run `npm run build:pages` to generate a static site in `release/pages/`. You can also [explore the generators](starweave/tools/), [run the tests](starweave/test/) or [report a bug](https://github.com/jiaju1115-code/starweave-ray/issues).

If you enjoyed the puzzles, **star this repository** to find your way back for the daily challenge.

The artwork and audio were made with generative tools. No additional license is granted for the code or assets.
