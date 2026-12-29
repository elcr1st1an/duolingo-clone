"use client";

import { useUserStore } from "@/store/useUserStore";
import { RightRail } from "@/components/features/rail/RightRail";
import { MonthlyChallengeCard } from "@/components/features/rail/MonthlyChallengeCard";
import { ChestIcon, XpIcon } from "@/components/features/art/icons";

function hoursUntilMidnight(): number {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return Math.max(1, Math.ceil((midnight.getTime() - now.getTime()) / 3_600_000));
}

export default function QuestsPage() {
  const user = useUserStore((s) => s.user);
  if (!user) return null;

  const pct = Math.min(100, Math.round((user.xp_today / Math.max(user.daily_xp_goal, 1)) * 100));

  return (
    <div className="flex gap-10 max-w-4xl mx-auto pt-6 pb-16">
      <div className="flex-1 min-w-0 max-w-lg">
        <div className="bg-duo-purple rounded-2xl px-6 py-5 text-white mb-8">
          <p className="text-xl font-extrabold mb-1">¡Qué bueno verte!</p>
          <p className="text-sm text-white/90">¡Completa misiones y gana recompensas!</p>
        </div>

        <div className="flex items-center justify-between mb-3">
          <h2 className="font-extrabold text-duo-eel text-lg">Misiones diarias</h2>
          <span className="text-xs font-extrabold text-duo-wolf uppercase tracking-wide">
            Quedan {hoursUntilMidnight()} h
          </span>
        </div>

        <div className="border border-duo-swan rounded-2xl p-4 flex items-center gap-3 mb-3">
          <XpIcon size={42} />
          <div className="flex-1">
            <p className="font-bold text-sm text-duo-eel mb-1.5">Gana {user.daily_xp_goal} XP</p>
            <div className="h-3 bg-duo-swan rounded-full overflow-hidden">
              <div className="h-full bg-duo-yellow rounded-full transition-all" style={{ width: `${pct}%` }} />
            </div>
            <p className="text-xs text-duo-wolf mt-1">{Math.min(user.xp_today, user.daily_xp_goal)} / {user.daily_xp_goal}</p>
          </div>
          <ChestIcon size={34} muted={pct < 100} />
        </div>

        <div className="border border-duo-swan rounded-2xl p-4 flex items-center gap-3">
          <div className="flex-1">
            <p className="font-bold text-sm text-duo-eel mb-1.5">Mantén tu racha</p>
            <div className="h-3 bg-duo-swan rounded-full overflow-hidden">
              <div className="h-full bg-duo-green rounded-full transition-all" style={{ width: `${Math.min(100, Math.round((user.streak / 7) * 100))}%` }} />
            </div>
            <p className="text-xs text-duo-wolf mt-1">{Math.min(user.streak, 7)} de 7 días</p>
          </div>
          <span aria-hidden="true" className="text-2xl">🔥</span>
        </div>
      </div>

      <RightRail>
        <MonthlyChallengeCard />
      </RightRail>
    </div>
  );
}
