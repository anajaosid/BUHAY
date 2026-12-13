// Persisted player preferences. No speech: dialogue is read, not spoken.
export function defaults() {
  return {
    master: 0.72,
    music: 0.59,
    sfx: 0.63,
    mute: false,
    reduce:
      !!globalThis.matchMedia?.("(prefers-reduced-motion:reduce)").matches,
    contrast: false,
    large: false,
    speed: 29,
  };
}
export function loadSettings(partial) {
  let d = defaults();
  if (!partial || typeof partial !== "object") return d;
  for (const k in d)
    if (typeof d[k] === typeof partial[k]) d[k] = partial[k];
  return d;
}
