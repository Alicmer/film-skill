import fs from "node:fs";
import { fromRoot } from "../src/paths.js";
import { parseFilm } from "../src/parse.js";
import { SIZE_IDS, STYLE_IDS } from "../src/styles.js";

const film = parseFilm(fs.readFileSync(fromRoot("examples/zh-launch.md"), "utf8"));
if (film.features.length < 2) throw new Error("Chinese example needs at least two features");
if (STYLE_IDS.length < 6) throw new Error("Need at least six styles");
if (SIZE_IDS.join(",") !== "vertical,horizontal,square") throw new Error("Unexpected sizes");
for (const file of [
  "fonts/NotoSansSC-Regular.woff2",
  "fonts/NotoSerifSC-Bold.woff2",
  "fonts/licenses/OFL-NotoSansSC.txt",
  "SKILL.md",
  "LICENSE",
]) {
  if (!fs.existsSync(fromRoot(file))) throw new Error(`Missing ${file}`);
}
console.log("check ok");
