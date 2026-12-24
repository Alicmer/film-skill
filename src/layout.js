const CLOSE_PUNCT = "，。！？、；：,.!?;:)]}」』》〉】";
const OPEN_PUNCT = "([{「『《〈【";

export function planFilm(film, size, style) {
  const metrics = metricsFor(size, film.lang);
  const titleLines = fitLines(film.title, metrics.titleChars, film.lang, 2);
  const taglineLines = fitLines(film.tagline, metrics.taglineChars, film.lang, 3);
  const features = film.features.map((feature, index) => ({
    index: String(index + 1).padStart(2, "0"),
    titleLines: fitLines(feature.title, metrics.featureTitleChars, film.lang, 3),
    bodyLines: feature.body ? fitLines(feature.body, metrics.featureBodyChars, film.lang, 3) : [],
  }));
  const ctaLines = fitLines(film.cta, metrics.ctaChars, film.lang, 2);

  return {
    size,
    style,
    lang: film.lang,
    metrics,
    kicker: film.kicker,
    titleLines,
    taglineLines,
    features,
    ctaLines,
    project: film.title,
  };
}

export function metricsFor(size, lang) {
  const cjk = lang === "zh";
  if (size.id === "horizontal") {
    return {
      padX: 96,
      padY: 72,
      titleSize: cjk ? 96 : 104,
      taglineSize: cjk ? 36 : 34,
      featureTitleSize: cjk ? 68 : 72,
      featureBodySize: cjk ? 32 : 30,
      kickerSize: 20,
      indexSize: 148,
      ctaSize: 34,
      titleChars: cjk ? 10 : 18,
      taglineChars: cjk ? 18 : 34,
      featureTitleChars: cjk ? 10 : 18,
      featureBodyChars: cjk ? 18 : 34,
      ctaChars: cjk ? 12 : 22,
      titleLeading: cjk ? 1.28 : 1.08,
      bodyLeading: cjk ? 1.55 : 1.4,
    };
  }
  if (size.id === "square") {
    return {
      padX: 72,
      padY: 68,
      titleSize: cjk ? 84 : 90,
      taglineSize: cjk ? 32 : 30,
      featureTitleSize: cjk ? 58 : 60,
      featureBodySize: cjk ? 30 : 28,
      kickerSize: 18,
      indexSize: 112,
      ctaSize: 30,
      titleChars: cjk ? 9 : 14,
      taglineChars: cjk ? 15 : 26,
      featureTitleChars: cjk ? 9 : 16,
      featureBodyChars: cjk ? 15 : 28,
      ctaChars: cjk ? 10 : 18,
      titleLeading: cjk ? 1.3 : 1.1,
      bodyLeading: cjk ? 1.55 : 1.4,
    };
  }
  return {
    padX: 88,
    padY: 132,
    titleSize: cjk ? 108 : 118,
    taglineSize: cjk ? 36 : 34,
    featureTitleSize: cjk ? 72 : 78,
    featureBodySize: cjk ? 34 : 32,
    kickerSize: 22,
    indexSize: 168,
    ctaSize: 36,
    titleChars: cjk ? 8 : 13,
    taglineChars: cjk ? 14 : 24,
    featureTitleChars: cjk ? 8 : 14,
    featureBodyChars: cjk ? 14 : 24,
    ctaChars: cjk ? 10 : 16,
    titleLeading: cjk ? 1.3 : 1.1,
    bodyLeading: cjk ? 1.58 : 1.42,
  };
}

export function fitLines(text, maxChars, lang, maxLines) {
  const lines = wrapText(text, maxChars, lang);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  const last = kept[maxLines - 1];
  kept[maxLines - 1] = trimToChars(last, Math.max(1, maxChars - 1)) + "…";
  return kept;
}

export function wrapText(text, maxChars, lang) {
  const source = String(text || "").trim();
  if (!source) return [];
  if (lang === "zh" || /[\u3400-\u9fff]/.test(source)) return wrapCjk(source, maxChars);
  return wrapLatin(source, maxChars);
}

function wrapLatin(text, maxChars) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if ([...next].length <= maxChars) {
      current = next;
      continue;
    }
    if (current) lines.push(current);
    if ([...word].length > maxChars) {
      const chunks = chunkChars(word, maxChars);
      lines.push(...chunks.slice(0, -1));
      current = chunks.at(-1) || "";
    } else {
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function wrapCjk(text, maxChars) {
  const chars = [...text];
  const lines = [];
  let current = "";
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    const next = current + char;
    if ([...next].length <= maxChars) {
      current = next;
      continue;
    }
    if (CLOSE_PUNCT.includes(char) && current) {
      current += char;
      lines.push(current);
      current = "";
      continue;
    }
    if (current && OPEN_PUNCT.includes(current.at(-1))) {
      const opener = current.at(-1);
      current = current.slice(0, -1);
      if (current) lines.push(current);
      current = opener + char;
      continue;
    }
    if (current) lines.push(current);
    current = char;
  }
  if (current) lines.push(current);
  return rebalanceCjk(lines);
}

function rebalanceCjk(lines) {
  const next = [...lines];
  for (let i = 0; i < next.length - 1; i++) {
    while (next[i] && CLOSE_PUNCT.includes(next[i + 1]?.[0])) {
      next[i] += next[i + 1][0];
      next[i + 1] = next[i + 1].slice(1);
    }
    while (next[i] && OPEN_PUNCT.includes(next[i].at(-1)) && next[i + 1]) {
      next[i + 1] = next[i].at(-1) + next[i + 1];
      next[i] = next[i].slice(0, -1);
    }
  }
  return next.filter(Boolean);
}

function chunkChars(text, maxChars) {
  const chars = [...text];
  const lines = [];
  for (let i = 0; i < chars.length; i += maxChars) {
    lines.push(chars.slice(i, i + maxChars).join(""));
  }
  return lines;
}

function trimToChars(text, maxChars) {
  return [...String(text)].slice(0, maxChars).join("");
}
