import { fromRoot } from "../src/paths.js";
import { renderFilm } from "../src/render.js";

const jobs = [
  { input: fromRoot("examples/en-launch.md"), style: "noir", size: "vertical", out: fromRoot("out/demo/en-noir") },
  { input: fromRoot("examples/zh-launch.md"), style: "ink", size: "square", out: fromRoot("out/demo/zh-ink") },
];

for (const job of jobs) {
  const result = await renderFilm(job);
  console.log(`${job.style} ${job.size} -> ${result.outDir}`);
}
