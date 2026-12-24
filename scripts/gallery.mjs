import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fromRoot } from "../src/paths.js";
import { renderFilm, renderPosterFrame, writeContactSheet } from "../src/render.js";

const galleryDir = fromRoot("docs/gallery");
const scratch = fromRoot("out/gallery");
fs.mkdirSync(galleryDir, { recursive: true });
fs.mkdirSync(scratch, { recursive: true });

const posters = [
  { input: "examples/zh-launch.md", style: "noir", size: "vertical", label: "noir · vertical · 夜记" },
  { input: "examples/en-launch.md", style: "paper", size: "horizontal", label: "paper · horizontal · Lumen" },
  { input: "examples/en-lines.txt", style: "signal", size: "square", label: "signal · square · Harbor" },
  { input: "examples/en-launch.md", style: "bloom", size: "vertical", label: "bloom · vertical · Lumen" },
  { input: "examples/zh-lines.txt", style: "forge", size: "horizontal", label: "forge · horizontal · 拾光" },
  { input: "examples/zh-launch.md", style: "mist", size: "square", label: "mist · square · 夜记" },
  { input: "examples/zh-launch.md", style: "ink", size: "vertical", label: "ink · vertical · 夜记" },
  { input: "examples/en-launch.md", style: "lumen", size: "horizontal", label: "lumen · horizontal · Lumen" },
];

const sheetItems = [];
for (const item of posters) {
  const outPath = path.join(scratch, `${item.style}-${item.size}.png`);
  await renderPosterFrame({
    input: fromRoot(item.input),
    style: item.style,
    size: item.size,
    out: outPath,
  });
  const galleryPoster = path.join(galleryDir, `${item.style}-${item.size}.png`);
  fs.copyFileSync(outPath, galleryPoster);
  sheetItems.push({ poster: galleryPoster, label: item.label });
  console.log(`poster  ${item.label}`);
}

await writeContactSheet({
  title: "film-skill  ·  launch films",
  posters: sheetItems,
  outPath: path.join(galleryDir, "contact-sheet.png"),
});

const demoFilm = await renderFilm({
  input: fromRoot("examples/en-launch.md"),
  style: "noir",
  size: "vertical",
  out: path.join(scratch, "demo-noir"),
  fps: 12,
  gifWidth: 540,
});
fs.copyFileSync(demoFilm.poster, path.join(galleryDir, "demo-poster.png"));
buildDemoGif(demoFilm.mp4, path.join(galleryDir, "demo.gif"));

const zhFilm = await renderFilm({
  input: fromRoot("examples/zh-launch.md"),
  style: "ink",
  size: "square",
  out: path.join(scratch, "zh-ink"),
  fps: 12,
  gifWidth: 540,
});
fs.copyFileSync(zhFilm.poster, path.join(galleryDir, "zh-ink-poster.png"));

console.log("wrote docs/gallery/contact-sheet.png");
console.log("wrote docs/gallery/demo.gif");

function buildDemoGif(mp4Path, outPath) {
  const result = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-i",
      mp4Path,
      "-vf",
      "scale=540:-2:flags=lanczos,fps=10,split[s0][s1];[s0]palettegen=max_colors=160:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3",
      "-loop",
      "0",
      outPath,
    ],
    { encoding: "utf8" }
  );
  if (result.status !== 0) {
    throw new Error(result.stderr || "demo gif failed");
  }
}
