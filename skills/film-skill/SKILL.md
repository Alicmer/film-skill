---
name: film-skill
description: Turn a short product or project description, or a few feature lines, into a cinematic launch film. Renders an H.264 MP4, a looping GIF, and a poster PNG locally in Chinese or English at vertical, horizontal, or square sizes. Use when the user wants a multi-scene trailer with an opening title, feature scenes, and an end card.
license: MIT
compatibility: Requires Node.js 18+, a local Chrome or Chromium, and ffmpeg. Rendering stays offline and does not call a paid API.
metadata:
  author: Alicmer
  version: "1.0.0"
---

# Film Skill

Build a short launch film from a product description. The output is an MP4, a looping GIF preview, and a poster PNG.

This is a multi-scene trailer: opening title, two to four feature scenes, and an end card. It is not a one-line kinetic type clip, a slide deck, a cover, or a carousel.

The skill root is the repository root, two directories above this file (`../..`). It holds `bin/`, `examples/`, `references/`, `fonts/` and `package.json`. Change into the repository root before running any command below.

## When to use

Use this skill when the user asks for:

- a launch film, product trailer, or cinematic teaser
- a README or social clip with several scenes in sequence
- Chinese or English motion that opens on a title and closes on a call to action

Do not use this skill for one-line kinetic typography, slide decks, Xiaohongshu carousels, single covers, or recap pages.

## Steps

1. Read the user's description. Keep the original language. Prefer a name, a tagline, two to four features, and a short call to action.
2. Choose a style and a size from the lists below.
3. Render from the repository root (the skill root):

```bash
npm install
node bin/film-skill.js render examples/en-launch.md --style noir --size vertical --out out/
```

`npm install` is only needed once. Rendering itself stays local and does not call a network API. ffmpeg must be installed on the machine.

4. Open the poster, the GIF, and the MP4. Render again if type overlaps, Chinese glyphs clip, contrast is weak, a scene looks empty, or a transition jumps.
5. Return `film.mp4`, `film.gif`, `poster.png`, and the style and size you used.

## Styles

- `noir`: warm gold type on a near-black stage, with slow fades
- `paper`: ivory editorial pages, ink type, and a vermillion rule
- `signal`: charcoal field, electric lime accents, hard wipes
- `bloom`: dusty rose and cream, with a soft dissolve
- `forge`: industrial charcoal and copper, with sliding plates
- `mist`: cool slate blue, pale type, and a rising curtain
- `ink`: rice-paper ground, black ink, and a cinnabar seal
- `lumen`: gallery white, deep navy type, and thin rules

`--style all` renders every style.

## Sizes

- `vertical`: 1080×1920
- `horizontal`: 1920×1080
- `square`: 1080×1080

## Input

See [references/input-format.md](references/input-format.md). Accept a Markdown outline, a few lines, or a short paragraph.

## Rules

- Do not invent a paid image or video API.
- Do not use logos, trademarks, or copyrighted artwork.
- Keep sample or generated copy original.
- If Chrome is missing, ask the user to install Chrome or Chromium, or to set `CHROME_PATH`.
- If ffmpeg is missing, ask the user to install ffmpeg. This skill does not bundle ffmpeg.
- Chinese and English are both supported. Prefer the bundled fonts; rare characters fall back to installed CJK fonts.
- Keep titles and feature lines short. The film is a trailer, not a document.

## Demo

```bash
npm run demo
```

This renders Chinese and English examples under `out/demo/`.
