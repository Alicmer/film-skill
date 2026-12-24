![film-skill demo of a cinematic launch film](docs/gallery/demo.gif)

# film-skill

Turn a short product or project description, or a few feature lines, into a cinematic launch film. Each render writes an H.264 MP4, a looping GIF preview, and a poster PNG.

film-skill is an Agent Skill plus a local CLI. A film is a sequence: an opening title, two to four feature scenes, and an end card with the project name and a short call to action. That is different from [kinetic-skill](https://github.com/Alicmer/kinetic-skill), which animates one short line.

Rendering uses HTML, CSS, bundled fonts, headless Chrome or Chromium, and ffmpeg. There is no paid API, and render time stays offline.

## Install

Install the agent skill:

```bash
npx skills add Alicmer/film-skill
```

Clone the renderer and install its local dependency:

```bash
git clone https://github.com/Alicmer/film-skill.git
cd film-skill
npm install
```

## Requirements

- Node.js 18+
- A local Chrome or Chromium. If the browser is not on the default path, set `CHROME_PATH`.
- ffmpeg on `PATH`, including ffprobe. film-skill does not bundle ffmpeg. On Debian or Ubuntu: `sudo apt-get install ffmpeg`.

## Usage

Render a Markdown outline:

```bash
node bin/film-skill.js render examples/en-launch.md --style noir --size vertical --out out/
node bin/film-skill.js render examples/zh-launch.md --style ink --size square --out out/zh
```

`--style all` renders every style into `out/<style>/`.

Each output folder contains `film.mp4` (H.264, yuv420p, plays inline), `film.gif`, `poster.png`, and `manifest.json`.

List styles and sizes:

```bash
node bin/film-skill.js list
```

Generate the examples:

```bash
npm run demo
```

Check parsing, style and size selection, and a real render:

```bash
npm test
```

Rebuild the README gallery:

```bash
npm run gallery
```

## Input

See [references/input-format.md](references/input-format.md). Input can be plain text, a short Markdown outline, or a few lines.

```md
# Lumen
A quiet notes app for people who write at night.

CTA: Start writing

## Features
- Capture: One tap keeps the thought before it fades.
- Search: Find a fragment, not just a filename.
- Export: Leave with Markdown you can keep.
```

Chinese uses the same shape, with `行动号召:` and `## 功能`.

## Styles

Eight visual styles, each with its own palette and type treatment:

- `noir` — warm gold type on a near-black stage, with slow fades
- `paper` — ivory editorial pages, ink type, and a vermillion rule
- `signal` — charcoal field, electric lime accents, hard wipes
- `bloom` — dusty rose and cream, with a soft dissolve
- `forge` — industrial charcoal and copper, with sliding plates
- `mist` — cool slate blue, pale type, and a rising curtain
- `ink` — rice-paper ground, black ink, and a cinnabar seal
- `lumen` — gallery white, deep navy type, and thin rules

## Sizes

- `vertical` — 1080×1920
- `horizontal` — 1920×1080
- `square` — 1080×1080

Chinese wrapping keeps closing punctuation off the start of a line and opening punctuation off the end.

## Gallery

![poster contact sheet across styles and languages](docs/gallery/contact-sheet.png)

## Fonts

Titles and body text use bundled OFL faces, including Noto Sans SC, Noto Serif SC, and LXGW WenKai for Chinese. See [fonts/README.md](fonts/README.md) and `fonts/licenses/`.

## Agent skill

`SKILL.md` tells Claude Code, Codex, Cursor, and other Agent Skills clients when to use the skill and how to render a film.

## Related projects

- [cover-skill](https://github.com/Alicmer/cover-skill) — single Chinese covers and posters for Xiaohongshu, Douyin, Bilibili, and WeChat.
- [carousel-skill](https://github.com/Alicmer/carousel-skill) — vertical Xiaohongshu slide sets from an outline or short article.
- [recap-skill](https://github.com/Alicmer/recap-skill) — year-in-review pages, long share images, and social cards.
- [deck-skill](https://github.com/Alicmer/deck-skill) — 16:9 slide decks from an outline, talk notes, or a short article.
- [kinetic-skill](https://github.com/Alicmer/kinetic-skill) — looping kinetic typography from one short line.
- [chart-skill](https://github.com/Alicmer/chart-skill) — charts and diagram cards from a short data description.
- [repo-launch-kit](https://github.com/Alicmer/repo-launch-kit) — README banners, social preview cards, and launch drafts.

## License

Code is MIT, copyright 2026 Alicmer. Fonts stay under the SIL Open Font License 1.1.

---

![film-skill 电影感发布短片演示](docs/gallery/demo.gif)

# film-skill

把一段简短的产品或项目介绍，或几行功能说明，做成一部电影感的发布短片。每次渲染会写出 H.264 MP4、循环 GIF 预览，以及海报 PNG。

film-skill 是 Agent Skill 加本地命令行。一部片子按顺序展开：开场标题、两到四个功能场景，以及带项目名和行动号召的结束卡。这和只把一句短句做成动画的 [kinetic-skill](https://github.com/Alicmer/kinetic-skill) 不同。

渲染使用 HTML、CSS、内置字体、本机 Chrome 或 Chromium，以及 ffmpeg。不调用付费 API，渲染时也不访问网络。

## 安装

安装 Agent Skill：

```bash
npx skills add Alicmer/film-skill
```

克隆渲染器并安装本地依赖：

```bash
git clone https://github.com/Alicmer/film-skill.git
cd film-skill
npm install
```

## 环境要求

- Node.js 18+
- 本机 Chrome 或 Chromium。如果浏览器不在默认路径，请设置 `CHROME_PATH`。
- `PATH` 中的 ffmpeg（含 ffprobe）。本项目不捆绑 ffmpeg。Debian 或 Ubuntu 可执行：`sudo apt-get install ffmpeg`。

## 用法

渲染一份 Markdown 提纲：

```bash
node bin/film-skill.js render examples/zh-launch.md --style ink --size vertical --out out/
node bin/film-skill.js render examples/en-launch.md --style paper --size horizontal --out out/en
```

`--style all` 会把每一种风格写到 `out/<style>/`。

每个输出目录包含 `film.mp4`（H.264、yuv420p，可内联播放）、`film.gif`、`poster.png` 和 `manifest.json`。

列出风格和尺寸：

```bash
node bin/film-skill.js list
```

生成示例：

```bash
npm run demo
```

检查解析、风格与尺寸选择，以及一次真实渲染：

```bash
npm test
```

重新生成 README 画廊：

```bash
npm run gallery
```

## 输入

详见 [references/input-format.md](references/input-format.md)。可以是纯文本、短 Markdown 提纲，或几行说明。

```md
# 夜记
给夜里写字的人用的安静笔记。

行动号召: 开始写

## 功能
- 一触即记：念头还在，先留下来。
- 搜到半句：不必记得完整标题。
- 导出文稿：带走一份干净的 Markdown。
```

## 风格

八种视觉风格，各有自己的色板和字体处理：

- `noir` — 近黑舞台上的暖金色字体，缓慢淡入淡出
- `paper` — 象牙色编辑页、墨色字体和朱砂红线
- `signal` — 炭黑底、电光绿点缀和硬切擦除
- `bloom` — 灰玫瑰与奶油色，柔和叠化
- `forge` — 工业炭黑与铜色，板块滑动
- `mist` — 冷灰蓝、浅色字体和升起的幕
- `ink` — 宣纸底、墨色字体和朱砂印
- `lumen` — 展厅白、深海军蓝字体和细线

## 尺寸

- `vertical` — 1080×1920
- `horizontal` — 1920×1080
- `square` — 1080×1080

中文换行遵守标点规则：行首不出现 `，。！？、；：`，行尾不出现 `「『《（`。

## 画廊

![多种风格与语言的海报联系表](docs/gallery/contact-sheet.png)

## 字体

标题和正文使用内置 OFL 字体，中文包括 Noto Sans SC、Noto Serif SC 和 LXGW WenKai。见 [fonts/README.md](fonts/README.md) 与 `fonts/licenses/`。

## Agent Skill

`SKILL.md` 告诉 Claude Code、Codex、Cursor 以及其他 Agent Skills 客户端何时使用这个技能，以及如何渲染短片。

## 相关项目

- [cover-skill](https://github.com/Alicmer/cover-skill) — 小红书、抖音、B 站和微信的单张中文封面与海报。
- [carousel-skill](https://github.com/Alicmer/carousel-skill) — 把提纲或短文做成竖版小红书图文。
- [recap-skill](https://github.com/Alicmer/recap-skill) — 年度回顾页面、长图和社交卡片。
- [deck-skill](https://github.com/Alicmer/deck-skill) — 把提纲、演讲笔记或短文做成 16:9 幻灯片。
- [kinetic-skill](https://github.com/Alicmer/kinetic-skill) — 把一句短句做成循环动态字体。
- [chart-skill](https://github.com/Alicmer/chart-skill) — 把简短数据说明做成图表和示意图卡片。
- [repo-launch-kit](https://github.com/Alicmer/repo-launch-kit) — README 横幅、社交预览卡片和发布草稿。

## 许可证

代码使用 MIT，版权 2026 Alicmer。字体仍遵循 SIL Open Font License 1.1。
