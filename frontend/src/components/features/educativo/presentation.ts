export function clampPercent(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
}

export function countAt(from: number, to: number, fraction: number): number {
  const t = clampPercent(fraction * 100) / 100;
  return Math.round(from + (to - from) * (1 - (1 - t) ** 3));
}

/** Restrict a prepared visual exercise to vetted files under public/educativo. */
export function localMediaPath(path?: string): string | undefined {
  if (!path || !/^\/educativo\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:png|webp|jpg|jpeg|svg|wav|mp3|ogg)$/i.test(path)) return undefined;
  return path;
}
