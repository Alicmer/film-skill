import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { parseArgs } from "../src/cli.js";
import { fromRoot } from "../src/paths.js";
import { detectLang, parseFilm } from "../src/parse.js";

test("parse English Markdown outline into a multi-scene film", () => {
  const film = parseFilm(fs.readFileSync(fromRoot("examples/en-launch.md"), "utf8"));
  assert.equal(film.lang, "en");
  assert.equal(film.title, "Lumen");
  assert.match(film.tagline, /quiet notes app/i);
  assert.equal(film.features.length, 3);
  assert.equal(film.features[0].title, "Capture");
  assert.equal(film.cta, "Start writing");
  assert.equal(film.kicker, "Now available");
  assert.equal(film.sceneCount, 5);
});

test("parse Chinese Markdown outline", () => {
  const film = parseFilm(fs.readFileSync(fromRoot("examples/zh-launch.md"), "utf8"));
  assert.equal(film.lang, "zh");
  assert.equal(film.title, "夜记");
  assert.equal(film.features.length, 3);
  assert.equal(film.features[1].title, "搜到半句");
  assert.equal(film.cta, "开始写");
  assert.equal(film.kicker, "现已发布");
});

test("parse a few plain lines in both languages", () => {
  const en = parseFilm(fs.readFileSync(fromRoot("examples/en-lines.txt"), "utf8"));
  assert.equal(en.title, "Harbor");
  assert.ok(en.features.length >= 2 && en.features.length <= 4);
  assert.equal(en.cta, "Open Harbor");

  const zh = parseFilm(fs.readFileSync(fromRoot("examples/zh-lines.txt"), "utf8"));
  assert.equal(zh.lang, "zh");
  assert.equal(zh.title, "拾光");
  assert.equal(zh.cta, "开始回顾");
});

test("a short paragraph still becomes opening, features, and end card", () => {
  const film = parseFilm("Northstar keeps field notes offline. Crews capture a pin. Search works without signal.");
  assert.equal(film.lang, "en");
  assert.ok(film.title);
  assert.ok(film.features.length >= 2);
  assert.ok(film.sceneCount >= 4);
});

test("reject empty input", () => {
  assert.throws(() => parseFilm("   "), /product description/);
});

test("detect language from mixed copy", () => {
  assert.equal(detectLang("夜记 keeps notes at night 夜里写字"), "zh");
  assert.equal(detectLang("Ship the launch film today"), "en");
});

test("CLI accepts a file, --style, --size, and --out", () => {
  const parsed = parseArgs(["examples/en-launch.md", "--style", "paper", "--size", "horizontal", "--out", "out/"]);
  assert.equal(parsed.style, "paper");
  assert.equal(parsed.size, "horizontal");
  assert.equal(parsed.out, "out/");
  assert.ok(parsed.input.endsWith("examples/en-launch.md"));
});
