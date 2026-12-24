# Input format

film-skill accepts Chinese or English. Keep the copy short enough to read in a trailer: a name, a one-line promise, two to four features, and an optional call to action.

## Markdown outline

```md
# Lumen
A quiet notes app for people who write at night.

Kicker: Now available
CTA: Start writing

## Features
- Capture: One tap keeps the thought before it fades.
- Search: Find a fragment, not just a filename.
- Export: Leave with Markdown you can keep.
```

Chinese works the same way:

```md
# 夜记
给夜里写字的人用的安静笔记。

眉题: 现已发布
行动号召: 开始写

## 功能
- 一触即记：念头还在，先留下来。
- 搜到半句：不必记得完整标题。
- 导出文稿：带走一份干净的 Markdown。
```

Rules:

- The first `#` heading, or the first non-empty line, is the project name.
- The next paragraph is the tagline.
- `## Features` / `## 功能` starts the feature list. Other `##` headings also become feature titles.
- Bullets, numbered lines, or leftover paragraphs become features.
- A feature line may be `Title: body` or `标题：说明`.
- `CTA:` / `行动号召:` sets the end card. `Kicker:` / `眉题:` sets the small label above the title.
- Extra features after the fourth are dropped.

## A few lines

```
Harbor
A local dashboard for small teams.
Watch every deploy in one place
Keep incidents next to the notes
Share a weekly recap without a meeting
CTA: Open Harbor
```

The first line is the title. If the second line reads like a sentence, it becomes the tagline. Remaining lines become feature scenes.

## One paragraph

A single paragraph is split on sentence endings. The first sentence becomes the title, the second the tagline, and later sentences become features. If fewer than two features remain, the renderer adds two short beats so the film still has an opening, features, and an end card.

## What this is not

kinetic-skill animates one short line. film-skill always builds a sequence: opening title, two to four feature scenes, and an end card with the project name and a call to action.
