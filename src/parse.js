const MAX_FEATURES = 4;
const MIN_FEATURES = 2;
const MAX_TITLE = 48;
const MAX_TAGLINE = 90;
const MAX_FEATURE_TITLE = 56;
const MAX_FEATURE_BODY = 88;
const MAX_CTA = 28;

export function parseFilm(raw) {
  const text = String(raw ?? "")
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .trim();
  if (!text) {
    throw new Error("Pass a product description, a Markdown outline, or a few feature lines.");
  }

  const lang = detectLang(text);
  const looksMarkdown = /(^|\n)\s{0,3}#{1,3}\s+\S/.test(text) || /(^|\n)\s*[-*+]\s+\S/.test(text);
  const film = looksMarkdown ? parseMarkdown(text, lang) : parsePlain(text, lang);
  return finalize(film, lang);
}

export function detectLang(text) {
  const cjk = (String(text).match(/[\u3400-\u9fff]/g) || []).length;
  const latin = (String(text).match(/[A-Za-z]/g) || []).length;
  return cjk > latin * 0.3 ? "zh" : "en";
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseMarkdown(text, lang) {
  const lines = text.split("\n");
  let title = "";
  let tagline = "";
  let cta = "";
  let kicker = "";
  const features = [];
  let inFeatures = false;
  const paragraphs = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const heading = line.match(/^#{1,3}\s+(.+)$/);
    if (heading) {
      const value = cleanInline(heading[1]);
      if (!title) {
        title = value;
        inFeatures = false;
      } else if (isFeatureHeading(value)) {
        inFeatures = true;
      } else {
        inFeatures = true;
        features.push(splitFeature(value));
      }
      continue;
    }

    const meta = line.match(/^(cta|call to action|行动号召|号召|kicker|眉题|标签)\s*[:：]\s*(.+)$/i);
    if (meta) {
      const key = meta[1].toLowerCase();
      const value = cleanInline(meta[2]);
      if (key === "kicker" || key === "眉题" || key === "标签") kicker = value;
      else cta = value;
      continue;
    }

    const bullet = line.match(/^[-*+]\s+(.+)$/) || line.match(/^\d+[.)、]\s+(.+)$/);
    if (bullet) {
      features.push(splitFeature(cleanInline(bullet[1])));
      inFeatures = true;
      continue;
    }

    if (!title && !tagline) {
      title = cleanInline(line);
      continue;
    }
    if (!tagline && !inFeatures) {
      tagline = cleanInline(line);
      continue;
    }
    paragraphs.push(cleanInline(line));
  }

  if (!features.length && paragraphs.length) {
    for (const paragraph of paragraphs) features.push(splitFeature(paragraph));
  } else if (!tagline && paragraphs.length) {
    tagline = paragraphs[0];
    for (const paragraph of paragraphs.slice(1)) features.push(splitFeature(paragraph));
  }

  return { title, tagline, cta, kicker, features, lang };
}

function parsePlain(text, lang) {
  const lines = text
    .split("\n")
    .map((line) => cleanInline(line.replace(/^[-*+]\s+/, "").replace(/^\d+[.)、]\s+/, "")))
    .filter(Boolean);

  let cta = "";
  let kicker = "";
  const kept = [];
  for (const line of lines) {
    const meta = line.match(/^(cta|call to action|行动号召|号召|kicker|眉题|标签)\s*[:：]\s*(.+)$/i);
    if (meta) {
      const key = meta[1].toLowerCase();
      if (key === "kicker" || key === "眉题" || key === "标签") kicker = cleanInline(meta[2]);
      else cta = cleanInline(meta[2]);
      continue;
    }
    kept.push(line);
  }

  if (kept.length === 1) {
    return fromParagraph(kept[0], { cta, kicker, lang });
  }

  const title = kept[0] || "";
  let tagline = "";
  let featureLines = kept.slice(1);
  if (featureLines.length && looksLikeTagline(featureLines[0], featureLines.slice(1))) {
    tagline = featureLines[0];
    featureLines = featureLines.slice(1);
  }

  const features = featureLines.map(splitFeature);
  if (!features.length && tagline) {
    return fromParagraph(`${title}. ${tagline}`, { cta, kicker, lang, title });
  }
  return { title, tagline, cta, kicker, features, lang };
}

function fromParagraph(paragraph, extras) {
  const lang = extras.lang;
  const sentences = splitSentences(paragraph, lang);
  const title = extras.title || shorten(sentences[0] || paragraph, MAX_TITLE);
  const rest = extras.title ? sentences : sentences.slice(1);
  const tagline = rest[0] || (lang === "zh" ? "一次发布，一部短片。" : "A short film for the launch.");
  const featureSource = rest.slice(1);
  const features = (featureSource.length ? featureSource : rest).map((item) => splitFeature(item));
  return {
    title,
    tagline,
    cta: extras.cta,
    kicker: extras.kicker,
    features,
    lang,
  };
}

function finalize(film, lang) {
  let title = clip(film.title, MAX_TITLE);
  let tagline = clip(film.tagline, MAX_TAGLINE);
  let features = (film.features || [])
    .map((item) => ({
      title: clip(item.title, MAX_FEATURE_TITLE),
      body: clip(item.body || "", MAX_FEATURE_BODY),
    }))
    .filter((item) => item.title);

  if (!title) {
    throw new Error("The film needs a project name or a first line that can serve as the title.");
  }

  if (!tagline) {
    tagline = lang === "zh" ? `${title}，现在登场。` : `${title}, now in motion.`;
  }

  if (features.length < MIN_FEATURES) {
    features = padFeatures(features, tagline, lang);
  }
  if (features.length > MAX_FEATURES) {
    features = features.slice(0, MAX_FEATURES);
  }

  const cta = clip(film.cta || (lang === "zh" ? "立即开始" : "Get started"), MAX_CTA);
  const kicker = clip(film.kicker || (lang === "zh" ? "发布短片" : "Launch film"), 24);

  return {
    title,
    tagline,
    cta,
    kicker,
    features,
    lang,
    sceneCount: 2 + features.length,
  };
}

function padFeatures(features, tagline, lang) {
  const next = [...features];
  const fillers =
    lang === "zh"
      ? [
          { title: "先看清楚", body: tagline },
          { title: "再动手做", body: "把要点收成一场一场的画面。" },
        ]
      : [
          { title: "See it clearly", body: tagline },
          { title: "Then ship it", body: "Each beat becomes its own scene." },
        ];
  for (const filler of fillers) {
    if (next.length >= MIN_FEATURES) break;
    if (!next.some((item) => item.title === filler.title)) next.push(filler);
  }
  return next;
}

function splitFeature(line) {
  const text = cleanInline(line);
  const parts = text.split(/\s*(?:[：:]|[|｜]|[—–])\s*|\s+-\s+/);
  if (parts.length >= 2 && parts[0].length <= MAX_FEATURE_TITLE) {
    return { title: parts[0], body: parts.slice(1).join(" — ") };
  }
  const sentence = splitSentences(text, detectLang(text));
  if (sentence.length >= 2) {
    return { title: shorten(sentence[0], MAX_FEATURE_TITLE), body: sentence.slice(1).join(" ") };
  }
  return { title: shorten(text, MAX_FEATURE_TITLE), body: "" };
}

function splitSentences(text, lang) {
  const raw = String(text).trim();
  if (!raw) return [];
  if (lang === "zh") {
    return raw
      .split(/(?<=[。！？!?])/)
      .map((part) => part.trim())
      .filter(Boolean);
  }
  return raw
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function looksLikeTagline(line, rest) {
  if (!rest.length) return true;
  if (/[。！？.!?]$/.test(line)) return true;
  if (line.length > 18 && rest.every((item) => item.length <= 28)) return true;
  return line.length > 22;
}

function isFeatureHeading(value) {
  return /^(features?|功能|特性|亮点|scenes?|场景)$/i.test(value.trim());
}

function cleanInline(value) {
  return String(value ?? "")
    .replace(/[*_`]/g, "")
    .replace(/\[(.*?)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function clip(value, max) {
  const text = cleanInline(value);
  if ([...text].length <= max) return text;
  return `${[...text].slice(0, max - 1).join("")}…`;
}

function shorten(value, max) {
  return clip(value, max);
}
