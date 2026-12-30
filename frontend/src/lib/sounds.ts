/** Plays a short lesson feedback effect in the browser. */
export function playLessonSound(kind: "correct" | "incorrect") {
  if (typeof window === "undefined") return;

  const audio = new Audio(`/sounds/${kind}.wav`);
  audio.volume = 0.55;
  void audio.play().catch(() => {
    // Keep lesson feedback usable when the browser blocks or cannot play audio.
  });
}
