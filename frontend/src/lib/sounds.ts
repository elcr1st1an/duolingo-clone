/** Preload both effects so feedback does not wait on a fresh file request. */
const sounds: Partial<Record<"correct" | "incorrect", HTMLAudioElement>> = {};

export function preloadLessonSounds() {
  if (typeof window === "undefined") return;
  for (const kind of ["correct", "incorrect"] as const) {
    if (sounds[kind]) continue;
    const audio = new Audio(`/sounds/${kind}.wav`);
    audio.preload = "auto";
    audio.volume = 0.55;
    audio.load();
    sounds[kind] = audio;
  }
}

/** Plays the preloaded short lesson feedback effect. */
export function playLessonSound(kind: "correct" | "incorrect") {
  if (typeof window === "undefined") return;
  preloadLessonSounds();
  const audio = sounds[kind];
  if (!audio) return;
  audio.pause();
  audio.currentTime = 0;
  void audio.play().catch(() => {
    // Keep lesson feedback usable when the browser blocks or cannot play audio.
  });
}
