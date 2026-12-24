import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import puppeteer from "puppeteer-core";
import { findChrome } from "./chrome.js";
import { encodeGif, encodeMp4, pngSize } from "./ffmpeg.js";
import { pathToFileUrl } from "./fonts.js";
import { renderContactHtml, renderFilmHtml } from "./html.js";
import { planFilm } from "./layout.js";
import { parseFilm } from "./parse.js";
import { getStyle, resolveSize, resolveStyle, STYLE_IDS } from "./styles.js";
import { buildTimeline, DEFAULT_FPS } from "./timeline.js";

export async function renderFilm(options) {
  const raw = options.text ?? fs.readFileSync(options.input, "utf8");
  const film = parseFilm(raw);
  const styleId = resolveStyle(options.style);
  const size = resolveSize(options.size);
  if (styleId === "all") {
    const root = path.resolve(options.out || "out");
    fs.mkdirSync(root, { recursive: true });
    const results = [];
    for (const id of STYLE_IDS) {
      results.push(
        await renderOne({
          film,
          styleId: id,
          size,
          outDir: path.join(root, id),
          fps: options.fps,
          gifWidth: options.gifWidth,
        })
      );
    }
    return { style: "all", size, results, outDir: root };
  }
  return renderOne({
    film,
    styleId,
    size,
    outDir: path.resolve(options.out || path.join("out", styleId)),
    fps: options.fps,
    gifWidth: options.gifWidth,
  });
}

export async function renderPosterFrame(options) {
  const raw = options.text ?? fs.readFileSync(options.input, "utf8");
  const film = parseFilm(raw);
  const style = getStyle(options.style);
  const size = resolveSize(options.size);
  const layout = planFilm(film, size, style);
  const timeline = buildTimeline(film);
  const outPath = path.resolve(options.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "film-skill-still-"));
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: size.width, height: size.height, deviceScaleFactor: 1 });
    const html = renderFilmHtml({ layout, style, size, timeline });
    const htmlPath = path.join(tmp, "stage.html");
    fs.writeFileSync(htmlPath, html);
    await page.goto(pathToFileUrl(htmlPath), { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "1", { timeout: 20000 });
    const at = Number(options.atMs) || timeline.posterMs;
    await page.evaluate((ms) => window.seek(ms), at);
    await page.screenshot({
      path: outPath,
      type: "png",
      clip: { x: 0, y: 0, width: size.width, height: size.height },
    });
    return { outPath, film, style: style.id, size, timeline, layout };
  } finally {
    await browser.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

async function renderOne({ film, styleId, size, outDir, fps, gifWidth }) {
  const style = getStyle(styleId);
  const layout = planFilm(film, size, style);
  const timeline = buildTimeline(film);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const frameRate = Number(fps) || DEFAULT_FPS;
  const duration = timeline.durationMs;
  const frameCount = Math.max(12, Math.round((duration / 1000) * frameRate));
  const posterIndex = Math.min(frameCount - 1, Math.round((timeline.posterMs / duration) * (frameCount - 1)));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "film-skill-"));
  const framesDir = path.join(tmp, "frames");
  fs.mkdirSync(framesDir);

  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: size.width, height: size.height, deviceScaleFactor: 1 });
    const html = renderFilmHtml({ layout, style, size, timeline });
    const htmlPath = path.join(tmp, "stage.html");
    fs.writeFileSync(htmlPath, html);
    await page.goto(pathToFileUrl(htmlPath), { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "1", { timeout: 20000 });

    const posterPath = path.join(outDir, "poster.png");
    for (let i = 0; i < frameCount; i++) {
      const t = (i / Math.max(1, frameCount - 1)) * duration;
      await page.evaluate((ms) => window.seek(ms), t);
      const framePath = path.join(framesDir, `frame-${String(i + 1).padStart(4, "0")}.png`);
      await page.screenshot({
        path: framePath,
        type: "png",
        clip: { x: 0, y: 0, width: size.width, height: size.height },
      });
      if (i === posterIndex) fs.copyFileSync(framePath, posterPath);
    }

    const mp4Path = path.join(outDir, "film.mp4");
    const gifPath = path.join(outDir, "film.gif");
    encodeMp4({ framesDir, fps: frameRate, outPath: mp4Path });
    const gifTarget = gifWidth || (size.width > 720 ? Math.round(size.width / 2) : size.width);
    encodeGif({ mp4Path, outPath: gifPath, width: gifTarget });

    const poster = pngSize(posterPath);
    if (poster.width !== size.width || poster.height !== size.height) {
      throw new Error(`Poster is ${poster.width}x${poster.height}, expected ${size.width}x${size.height}`);
    }

    const manifest = {
      title: film.title,
      tagline: film.tagline,
      cta: film.cta,
      features: film.features,
      lang: film.lang,
      style: styleId,
      size: size.id,
      width: size.width,
      height: size.height,
      fps: frameRate,
      durationMs: duration,
      frames: frameCount,
      scenes: timeline.scenes.map((scene) => scene.id),
      files: {
        mp4: "film.mp4",
        gif: "film.gif",
        poster: "poster.png",
      },
    };
    fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2));
    return {
      outDir,
      mp4: mp4Path,
      gif: gifPath,
      poster: posterPath,
      manifest,
      layout,
      film,
      timeline,
    };
  } finally {
    await browser.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

export async function writeContactSheet({ title, posters, outPath }) {
  const cards = posters.map((item) => ({
    src: pathToFileUrl(item.poster),
    label: item.label,
  }));
  const cols = cards.length > 6 ? 4 : 3;
  const thumbW = 280;
  const width = 40 * 2 + cols * thumbW + (cols - 1) * 18;
  const rows = Math.ceil(cards.length / cols);
  const thumbH = 280;
  const height = 36 + 28 + 22 + rows * (thumbH + 52) + (rows - 1) * 18 + 36;
  const html = renderContactHtml({ title, cards, width, height });
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const htmlPath = path.join(path.dirname(outPath), ".contact.html");
    fs.writeFileSync(htmlPath, html);
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    await page.goto(pathToFileUrl(htmlPath), { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "1", { timeout: 20000 });
    await page.screenshot({ path: outPath, type: "png", clip: { x: 0, y: 0, width, height } });
    fs.rmSync(htmlPath, { force: true });
  } finally {
    await browser.close();
  }
}

async function launchBrowser() {
  return puppeteer.launch({
    executablePath: findChrome(),
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-gpu",
      "--hide-scrollbars",
      "--font-render-hinting=none",
      "--allow-file-access-from-files",
    ],
  });
}
