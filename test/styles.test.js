import assert from "node:assert/strict";
import test from "node:test";
import { wrapText } from "../src/layout.js";
import { resolveSize, resolveStyle, SIZE_IDS, SIZES, STYLE_IDS, STYLES } from "../src/styles.js";
import { buildTimeline } from "../src/timeline.js";
import { parseFilm } from "../src/parse.js";

test("at least six named styles, each with a palette and type treatment", () => {
  assert.ok(STYLE_IDS.length >= 6);
  for (const id of ["noir", "paper", "signal", "bloom", "forge", "mist"]) {
    assert.ok(STYLE_IDS.includes(id), id);
    assert.ok(STYLES[id].palette.bg);
    assert.ok(STYLES[id].palette.accent);
    assert.ok(STYLES[id].type.display);
    assert.ok(STYLES[id].summary);
  }
});

test("sizes resolve to the required canvases", () => {
  assert.deepEqual(SIZE_IDS, ["vertical", "horizontal", "square"]);
  assert.deepEqual(resolveSize("vertical"), SIZES.vertical);
  assert.equal(resolveSize("1920x1080").width, 1920);
  assert.equal(resolveSize("1:1").id, "square");
  assert.equal(SIZES.vertical.height, 1920);
  assert.equal(SIZES.horizontal.width, 1920);
  assert.equal(SIZES.square.width, 1080);
});

test("style selection accepts names and all, and rejects unknown values", () => {
  assert.equal(resolveStyle("INK"), "ink");
  assert.equal(resolveStyle("all"), "all");
  assert.equal(resolveStyle(), "noir");
  assert.throws(() => resolveStyle("neon-disco"), /Unknown style/);
  assert.throws(() => resolveSize("poster"), /Unknown size/);
});

test("Chinese wrapping keeps closing punctuation off the next line start", () => {
  const lines = wrapText("念头还在，先留下来。不必记得完整标题。", 8, "zh");
  assert.ok(lines.length >= 2);
  for (const line of lines.slice(1)) {
    assert.equal(/^[，。！？、；：]/.test(line), false, line);
  }
});

test("timeline always includes opening, features, and end card", () => {
  const film = parseFilm("# Lumen\nQuiet notes.\n\n- Capture\n- Search\n- Export\n");
  const timeline = buildTimeline(film);
  assert.equal(timeline.scenes[0].kind, "open");
  assert.equal(timeline.scenes.at(-1).kind, "end");
  assert.equal(timeline.scenes.filter((scene) => scene.kind === "feature").length, 3);
  assert.ok(timeline.durationMs > 8000);
});
