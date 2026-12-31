import { clampPercent } from "./presentation";

export function LearningProgress({ percent, label = "Progreso de la lección" }: { percent: number; label?: string }) {
  const value = clampPercent(percent);
  return <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} className="h-4 overflow-hidden rounded-full bg-duo-swan">
    <div className="h-full rounded-full bg-duo-green transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${value}%` }} />
  </div>;
}
