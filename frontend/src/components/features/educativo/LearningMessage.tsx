import type { ReactNode } from "react";
import { LearningRobot } from "./LearningRobot";

export function LearningMessage({ children, mood = "neutral" }: { children: ReactNode; mood?: "neutral" | "happy" | "thinking" }) {
  return <div className="flex items-center gap-3">
    <LearningRobot mood={mood} className="h-14 w-14 shrink-0 motion-safe:animate-bob" />
    <div className="min-w-0 flex-1 rounded-2xl border-2 border-duo-swan bg-duo-card px-4 py-3 font-bold text-duo-eel">{children}</div>
  </div>;
}
