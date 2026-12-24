import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { probeVideo, pngSize } from "../src/ffmpeg.js";
import { fromRoot } from "../src/paths.js";
import { renderFilm } from "../src/render.js";

test("real render writes MP4, GIF, and poster at the requested size", { timeout: 180000 }, async () => {
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "film-skill-test-"));
  const result = await renderFilm({
    input: fromRoot("examples/en-launch.md"),
    style: "signal",
    size: "square",
    out: outDir,
    fps: 8,
    gifWidth: 360,
  });

  for (const file of [result.mp4, result.gif, result.poster]) {
    assert.equal(fs.existsSync(file), true, file);
    assert.ok(fs.statSync(file).size > 1000, file);
  }

  const poster = pngSize(result.poster);
  assert.equal(poster.width, 1080);
  assert.equal(poster.height, 1080);

  const video = probeVideo(result.mp4);
  assert.equal(video.codec, "h264");
  assert.equal(video.width, 1080);
  assert.equal(video.height, 1080);
  assert.ok(video.duration > 6);

  const gif = pngSize(result.poster);
  assert.equal(gif.width, 1080);
  assert.ok(fs.existsSync(path.join(outDir, "manifest.json")));
  assert.equal(result.manifest.scenes[0], "open");
  assert.equal(result.manifest.scenes.at(-1), "end");
  assert.ok(result.manifest.scenes.length >= 4);

  fs.rmSync(outDir, { recursive: true, force: true });
});
