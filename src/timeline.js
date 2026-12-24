export const DEFAULT_FPS = 12;

export function buildTimeline(film) {
  const openMs = 2800;
  const featureMs = 2500;
  const endMs = 3200;
  const xfadeMs = 360;
  const scenes = [];

  let cursor = 0;
  scenes.push({ id: "open", kind: "open", start: cursor, duration: openMs });
  cursor += openMs - xfadeMs;

  film.features.forEach((_, index) => {
    scenes.push({
      id: `feature-${index + 1}`,
      kind: "feature",
      index,
      start: cursor,
      duration: featureMs,
    });
    cursor += featureMs - xfadeMs;
  });

  scenes.push({ id: "end", kind: "end", start: cursor, duration: endMs });
  const durationMs = cursor + endMs;

  return {
    durationMs,
    xfadeMs,
    scenes,
    posterMs: Math.min(durationMs - 400, scenes[1] ? scenes[1].start + 1400 : 1800),
  };
}

export function sceneState(timeline, ms) {
  return timeline.scenes.map((scene) => {
    const local = ms - scene.start;
    const t = clamp(local / scene.duration, 0, 1);
    let opacity = 0;
    if (local >= 0 && local <= scene.duration) {
      const fadeIn = timeline.xfadeMs / scene.duration;
      const fadeOut = timeline.xfadeMs / scene.duration;
      if (t < fadeIn) opacity = ease(t / fadeIn);
      else if (t > 1 - fadeOut) opacity = ease((1 - t) / fadeOut);
      else opacity = 1;
    }
    return { ...scene, local, t, opacity, visible: opacity > 0.001 };
  });
}

export function ease(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
