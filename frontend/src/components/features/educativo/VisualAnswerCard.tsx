"use client";
import { useRef } from "react";
import clsx from "clsx";
import { Volume2 } from "lucide-react";
import { localMediaPath } from "./presentation";

type Feedback = "idle" | "correct" | "incorrect";

export function VisualAnswerCard({ text, image, imageAlt, audio, selected = false, feedback = "idle", disabled = false, onSelect }: {
  text: string; image?: string; imageAlt?: string; audio?: string; selected?: boolean; feedback?: Feedback; disabled?: boolean; onSelect: () => void;
}) {
  const imagePath = localMediaPath(image);
  const audioPath = localMediaPath(audio);
  const audioRef = useRef<HTMLAudioElement>(null);
  return <div className={clsx("rounded-2xl border-2 bg-duo-card p-2", selected ? feedback === "incorrect" ? "border-duo-red" : feedback === "correct" ? "border-duo-green" : "border-duo-blue" : "border-duo-swan")}>
    <button type="button" onClick={onSelect} disabled={disabled} aria-pressed={selected} className="flex w-full flex-col items-center gap-3 rounded-xl px-3 py-4 text-center font-bold text-duo-eel hover:bg-duo-snow disabled:cursor-default">
      {imagePath && /\.(?:png|webp|jpg|jpeg|svg)$/i.test(imagePath) && <img src={imagePath} alt={imageAlt ?? ""} loading="lazy" className="h-28 w-full object-contain" />}
      <span>{text}</span>
    </button>
    {audioPath && /\.(?:wav|mp3|ogg)$/i.test(audioPath) && <div className="flex justify-center">
      <audio ref={audioRef} src={audioPath} preload="none" />
      <button type="button" aria-label={`Escuchar: ${text}`} className="flex items-center gap-2 rounded-xl p-2 text-duo-blue" onClick={() => { const player = audioRef.current; if (player) { player.currentTime = 0; void player.play().catch(() => undefined); } }}><Volume2 size={20} /> Escuchar</button>
    </div>}
  </div>;
}
