import { fontFaceCss } from "./fonts.js";
import { escapeHtml } from "./parse.js";

export function renderFilmHtml({ layout, style, size, timeline }) {
  const p = style.palette;
  const t = style.type;
  const m = layout.metrics;
  const scenes = [
    renderOpen(layout, size),
    ...layout.features.map((feature) => renderFeature(layout, feature, size)),
    renderEnd(layout, size),
  ].join("\n");
  const kickerTrack = layout.lang === "zh" ? "0.16em" : "0.28em";

  return `<!doctype html>
<html lang="${layout.lang === "zh" ? "zh-CN" : "en"}">
<head>
<meta charset="utf-8" />
<style>
${fontFaceCss()}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${size.width}px;height:${size.height}px;overflow:hidden;background:${p.bg};}
body{color:${p.fg};}
.stage{
  position:relative;width:${size.width}px;height:${size.height}px;overflow:hidden;
  background:
    radial-gradient(120% 80% at 80% 0%, ${p.bg2} 0%, transparent 55%),
    radial-gradient(90% 70% at 0% 100%, ${hexAlpha(p.accent, 0.16)} 0%, transparent 50%),
    ${p.bg};
}
.bg-grid{
  position:absolute;inset:0;opacity:.16;pointer-events:none;
  background-image:
    linear-gradient(${p.line} 1px, transparent 1px),
    linear-gradient(90deg, ${p.line} 1px, transparent 1px);
  background-size:${size.id === "horizontal" ? "80px 80px" : "72px 72px"};
  mask-image:radial-gradient(circle at 50% 40%, #000 20%, transparent 78%);
}
.orb{
  position:absolute;border-radius:50%;filter:blur(2px);pointer-events:none;
  background:radial-gradient(circle, ${hexAlpha(p.accent, 0.28)} 0%, transparent 70%);
}
.orb-a{width:${Math.round(size.width * 0.62)}px;height:${Math.round(size.width * 0.62)}px;right:${-Math.round(size.width * 0.18)}px;top:${-Math.round(size.height * 0.08)}px;}
.orb-b{width:${Math.round(size.width * 0.48)}px;height:${Math.round(size.width * 0.48)}px;left:${-Math.round(size.width * 0.16)}px;bottom:${-Math.round(size.height * 0.08)}px;}
.grain{
  position:absolute;inset:0;pointer-events:none;opacity:.09;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml;utf8,${grainSvg()}");
}
.frame{
  position:absolute;inset:${Math.round(m.padY * 0.38)}px ${Math.round(m.padX * 0.38)}px;
  border:1px solid ${p.line};pointer-events:none;
}
.watermark{
  position:absolute;right:${Math.round(m.padX * 0.55)}px;top:${size.id === "vertical" ? 168 : 120}px;
  font-family:${t.display};font-weight:${t.displayWeight};
  font-size:${size.id === "vertical" ? 220 : size.id === "square" ? 168 : 200}px;
  line-height:.8;color:${hexAlpha(p.accent, 0.12)};letter-spacing:-.05em;pointer-events:none;
  max-width:${Math.round(size.width * 0.86)}px;overflow:hidden;white-space:nowrap;
  ${size.id === "horizontal" ? "display:none;" : ""}
}
.scene{
  position:absolute;inset:0;padding:${m.padY}px ${m.padX}px ${Math.round(m.padY + 36)}px;
  display:flex;flex-direction:column;justify-content:center;
  opacity:0;will-change:transform,opacity;
}
.kicker{
  font-family:${t.kicker};font-size:${m.kickerSize}px;letter-spacing:${kickerTrack};
  text-transform:uppercase;color:${p.accent};font-weight:600;
}
.rule{width:96px;height:2px;background:${p.accent};margin:30px 0 28px;transform-origin:left center;}
h1,h2{font-family:${t.display};font-weight:${t.displayWeight};letter-spacing:${t.titleTracking};line-height:${m.titleLeading};}
h1{font-size:${m.titleSize}px;max-width:${size.id === "horizontal" ? Math.round(size.width * 0.58) : size.width - m.padX * 2}px;}
h2{font-size:${m.featureTitleSize}px;max-width:${size.id === "horizontal" ? Math.round(size.width * 0.5) : size.width - m.padX * 2}px;}
.tagline,.body{
  font-family:${t.body};font-weight:${t.bodyWeight};color:${p.muted};
  line-height:${m.bodyLeading};
}
.tagline{font-size:${m.taglineSize}px;max-width:${size.id === "horizontal" ? Math.round(size.width * 0.5) : Math.round((size.width - m.padX * 2) * 0.92)}px;}
.body{font-size:${m.featureBodySize}px;margin-top:8px;max-width:${size.id === "horizontal" ? Math.round(size.width * 0.48) : Math.round((size.width - m.padX * 2) * 0.9)}px;}
.line{display:block;overflow:visible;padding:.06em 0;}
.feature-head{display:flex;align-items:flex-end;gap:28px;}
.index{
  font-family:${t.display};font-weight:${t.displayWeight};font-size:${m.indexSize}px;
  line-height:.8;color:${hexAlpha(p.accent, 0.92)};letter-spacing:-.04em;flex:0 0 auto;
}
.meta{
  position:absolute;left:${m.padX}px;right:${m.padX}px;bottom:${Math.round(m.padY * 0.48)}px;
  display:flex;justify-content:space-between;align-items:center;
  font-family:${t.kicker};font-size:16px;letter-spacing:${layout.lang === "zh" ? "0.12em" : "0.18em"};
  text-transform:uppercase;color:${p.muted};
}
.progress{display:flex;gap:8px;}
.dot{width:28px;height:3px;background:${p.line};}
.dot.on{background:${p.accent};}
.end-card{align-items:${size.id === "horizontal" ? "flex-start" : "center"};text-align:${size.id === "horizontal" ? "left" : "center"};}
.end-card .rule{margin-left:${size.id === "horizontal" ? "0" : "auto"};margin-right:${size.id === "horizontal" ? "0" : "auto"};transform-origin:${size.id === "horizontal" ? "left" : "center"} center;}
.cta{
  margin-top:36px;display:inline-flex;align-items:center;justify-content:center;
  min-height:68px;padding:0 34px;border:1.5px solid ${p.accent};color:${p.fg};
  font-family:${t.display};font-size:${m.ctaSize}px;letter-spacing:.04em;
}
.wipe{
  position:absolute;top:0;bottom:0;width:18%;background:${p.wipe};opacity:0;pointer-events:none;
  mix-blend-mode:${isLight(p.bg) ? "multiply" : "screen"};
}
.seal{
  position:absolute;left:${m.padX}px;top:${Math.round(m.padY * 0.72)}px;width:74px;height:74px;
  border:2px solid ${p.accent};color:${p.accent};display:flex;align-items:center;justify-content:center;
  font-family:${t.display};font-size:28px;letter-spacing:.12em;z-index:2;
}
.side{
  position:absolute;top:${m.padY}px;right:${m.padX}px;bottom:${Math.round(m.padY + 48)}px;width:34%;
  border-left:1px solid ${p.line};padding:36px 0 0 48px;
  display:flex;flex-direction:column;justify-content:space-between;
}
.side-kicker{font-family:${t.kicker};font-size:18px;letter-spacing:${kickerTrack};text-transform:uppercase;color:${p.muted};}
.side-index{
  font-family:${t.display};font-weight:${t.displayWeight};font-size:220px;line-height:.8;
  color:${hexAlpha(p.accent, 0.88)};letter-spacing:-.06em;
}
.side-note{font-family:${t.body};font-size:24px;line-height:1.45;color:${p.muted};max-width:280px;}
${size.id === "vertical" ? verticalCss() : ""}
${size.id === "square" ? squareCss() : ""}
</style>
</head>
<body>
  <div class="stage" id="stage">
    <div class="bg-grid" id="grid"></div>
    <div class="orb orb-a" id="orbA"></div>
    <div class="orb orb-b" id="orbB"></div>
    <div class="grain"></div>
    <div class="frame"></div>
    <div class="watermark" id="watermark">${escapeHtml(watermarkText(layout.project))}</div>
    ${style.id === "ink" ? `<div class="seal">印</div>` : ""}
    ${scenes}
    <div class="wipe" id="wipe"></div>
    <div class="meta">
      <span id="metaLabel">${escapeHtml(layout.kicker)}</span>
      <div class="progress" id="progress"></div>
    </div>
  </div>
<script>
const TIMELINE = ${JSON.stringify(timeline)};
const TRANSITION = ${JSON.stringify(style.transition)};
const SCENE_COUNT = ${layout.features.length + 2};

function clamp(v,a,b){return Math.min(b,Math.max(a,v));}
function ease(t){t=clamp(t,0,1);return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;}

function sceneOpacity(scene, ms){
  const local = ms - scene.start;
  if(local < 0 || local > scene.duration) return 0;
  const t = local / scene.duration;
  const fade = TIMELINE.xfadeMs / scene.duration;
  if(t < fade){
    const u = t / fade;
    return u < 0.52 ? 0 : ease((u - 0.52) / 0.48);
  }
  if(t > 1 - fade){
    const u = (1 - t) / fade;
    return u < 0.52 ? 0 : ease((u - 0.52) / 0.48);
  }
  return 1;
}

window.seek = function(ms){
  const duration = TIMELINE.durationMs;
  const p = clamp(ms / duration, 0, 1);
  document.getElementById("orbA").style.transform = "translate3d(" + (-18*p) + "px," + (22*p) + "px,0) scale(" + (1+0.06*p) + ")";
  document.getElementById("orbB").style.transform = "translate3d(" + (16*p) + "px," + (-18*p) + "px,0)";
  document.getElementById("grid").style.transform = "translate3d(" + (-12*p) + "px," + (8*p) + "px,0)";
  document.getElementById("watermark").style.transform = "translate3d(0," + (-24*p) + "px,0)";

  let active = 0;
  TIMELINE.scenes.forEach((scene, i) => {
    const el = document.getElementById(scene.id);
    const opacity = sceneOpacity(scene, ms);
    const local = clamp((ms - scene.start) / scene.duration, 0, 1);
    const enter = ease(clamp((ms - scene.start) / TIMELINE.xfadeMs, 0, 1));
    const leave = ease(clamp((scene.start + scene.duration - ms) / TIMELINE.xfadeMs, 0, 1));
    let x = 0, y = 0, scale = 1;
    if(TRANSITION === "slide"){
      x = (1 - enter) * 120 - (1 - leave) * 90;
    } else if(TRANSITION === "rise"){
      y = (1 - enter) * 88 - (1 - leave) * 54;
    } else {
      scale = 0.985 + 0.015 * enter;
      y = (1 - enter) * 28 - (1 - leave) * 18;
    }
    el.style.opacity = String(opacity);
    el.style.transform = "translate3d(" + x + "px," + y + "px,0) scale(" + scale + ")";
    reveal(el, local, opacity);
    if(opacity > 0.45) active = i;
  });

  const wipe = document.getElementById("wipe");
  if(TRANSITION === "wipe"){
    let wipeAmt = 0;
    TIMELINE.scenes.forEach((scene) => {
      const local = ms - scene.start;
      if(local >= 0 && local < TIMELINE.xfadeMs){
        wipeAmt = Math.max(wipeAmt, 1 - Math.abs((local / TIMELINE.xfadeMs) * 2 - 1));
      }
    });
    function localWipe(now){
      for (const scene of TIMELINE.scenes) {
        const local = now - scene.start;
        if(local >= 0 && local < TIMELINE.xfadeMs) return local / TIMELINE.xfadeMs;
      }
      return 0;
    }
    wipe.style.opacity = String(wipeAmt * 0.96);
    wipe.style.width = "28%";
    wipe.style.left = ((localWipe(ms) ) * 130 - 20) + "%";
  } else {
    wipe.style.opacity = "0";
  }

  const progress = document.getElementById("progress");
  progress.innerHTML = Array.from({length: SCENE_COUNT}, (_, i) => '<span class="dot' + (i === active ? " on" : "") + '"></span>').join("");
};

function reveal(sceneEl, local, opacity){
  const bits = sceneEl.querySelectorAll("[data-reveal]");
  bits.forEach((bit, i) => {
    const start = 0.01 + i * 0.025;
    const t = ease(clamp((local - start) / 0.14, 0, 1));
    bit.style.opacity = String(opacity > 0 ? t : 0);
    bit.style.transform = "translate3d(0," + ((1 - t) * 16) + "px,0)";
    if(bit.classList.contains("rule")){
      bit.style.transform = "scaleX(" + t + ")";
    }
  });
}

document.fonts.ready.then(() => {
  window.seek(0);
  document.documentElement.dataset.ready = "1";
});
</script>
</body>
</html>`;
}

export function renderContactHtml({ title, cards, width, height }) {
  const items = cards
    .map(
      (card) => `<figure>
        <img src="${card.src}" alt="" />
        <figcaption>${escapeHtml(card.label)}</figcaption>
      </figure>`
    )
    .join("");
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
${fontFaceCss()}
*{box-sizing:border-box}
html,body{margin:0;background:#111;color:#f3efe6;font-family:"Outfit","Noto Sans SC",sans-serif;}
.sheet{width:${width}px;height:${height}px;padding:36px 40px 32px;}
h1{font-size:28px;font-weight:600;letter-spacing:.04em;margin-bottom:8px;}
p{color:#b7aa93;margin-bottom:22px;font-size:15px;}
.grid{display:grid;grid-template-columns:repeat(${cards.length > 6 ? 4 : 3}, 1fr);gap:18px;}
figure{margin:0;background:#1a1814;border:1px solid rgba(243,239,230,.08);padding:10px;}
img{display:block;width:100%;height:280px;object-fit:contain;background:#0c0b09;}
figcaption{margin-top:10px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#d4a054;}
</style>
</head>
<body>
  <div class="sheet">
    <h1>${escapeHtml(title)}</h1>
    <p>Launch films across styles, sizes, and languages.</p>
    <div class="grid">${items}</div>
  </div>
<script>
Promise.all([...document.images].map(img => img.decode().catch(()=>{}))).then(()=>{
  document.documentElement.dataset.ready = "1";
});
</script>
</body>
</html>`;
}

function renderOpen(layout, size) {
  const side =
    size.id === "horizontal"
      ? `<aside class="side" data-reveal>
          <div class="side-kicker">${escapeHtml(layout.kicker)}</div>
          <div class="side-index">01</div>
          <div class="side-note">${escapeHtml(layout.taglineLines.join(" "))}</div>
        </aside>`
      : "";
  return `<section class="scene open" id="open">
    <p class="kicker" data-reveal>${escapeHtml(layout.kicker)}</p>
    <h1>${linesHtml(layout.titleLines, "title")}</h1>
    <div class="rule" data-reveal></div>
    <p class="tagline">${linesHtml(layout.taglineLines, "tag")}</p>
    ${side}
  </section>`;
}

function renderFeature(layout, feature, size) {
  const sceneId = `feature-${Number(feature.index)}`;
  const side =
    size.id === "horizontal"
      ? `<aside class="side" data-reveal>
          <div class="side-kicker">${escapeHtml(layout.project)}</div>
          <div class="side-index">${escapeHtml(feature.index)}</div>
          <div class="side-note">${escapeHtml(layout.kicker)}</div>
        </aside>`
      : "";
  return `<section class="scene feature" id="${sceneId}">
    <div class="feature-head">
      <div class="index" data-reveal>${escapeHtml(feature.index)}</div>
      <h2>${linesHtml(feature.titleLines, "ft")}</h2>
    </div>
    <div class="rule" data-reveal></div>
    ${feature.bodyLines.length ? `<p class="body">${linesHtml(feature.bodyLines, "fb")}</p>` : ""}
    ${side}
  </section>`;
}

function renderEnd(layout, size) {
  const side =
    size.id === "horizontal"
      ? `<aside class="side" data-reveal>
          <div class="side-kicker">${escapeHtml(layout.kicker)}</div>
          <div class="side-index">${String(layout.features.length + 2).padStart(2, "0")}</div>
          <div class="side-note">${escapeHtml(layout.ctaLines.join(" "))}</div>
        </aside>`
      : "";
  return `<section class="scene end end-card" id="end">
    <p class="kicker" data-reveal>${escapeHtml(layout.kicker)}</p>
    <h1>${linesHtml(layout.titleLines, "end")}</h1>
    <div class="rule" data-reveal></div>
    <div class="cta" data-reveal>${linesHtml(layout.ctaLines, "cta")}</div>
    ${side}
  </section>`;
}

function watermarkText(title) {
  const chars = [...String(title || "")];
  if (chars.length <= 8) return chars.join("");
  return chars.slice(0, 8).join("");
}

function linesHtml(lines, prefix) {
  return lines
    .map((line, i) => `<span class="line" data-reveal="${prefix}-${i}">${escapeHtml(line)}</span>`)
    .join("");
}

function verticalCss() {
  return `
  .scene.open, .scene.feature { justify-content: center; padding-top: 220px; padding-bottom: 180px; }
  .scene.end { justify-content: center; }
  .watermark { top: 168px; right: 64px; }
  `;
}

function squareCss() {
  return `
  .feature-head { align-items: center; }
  .watermark { top: 132px; right: 52px; }
  `;
}

function hexAlpha(hex, alpha) {
  const raw = hex.replace("#", "");
  const n = parseInt(raw.length === 3 ? raw.split("").map((c) => c + c).join("") : raw, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

function isLight(hex) {
  const raw = hex.replace("#", "");
  const n = parseInt(raw, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}

function grainSvg() {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.55'/></svg>`;
  return encodeURIComponent(svg);
}
