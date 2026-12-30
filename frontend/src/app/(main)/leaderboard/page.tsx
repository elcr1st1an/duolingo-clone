"use client";

import { useEffect, useState } from "react";
import { api, LeaderboardEntry } from "@/lib/api";
import clsx from "clsx";
import { RightRail } from "@/components/features/rail/RightRail";
import { DailyQuestsWidget } from "@/components/features/rail/DailyQuestsWidget";
import { LeagueBadgeIcon, LeagueTier } from "@/components/features/art/icons";
import { Avatar } from "@/components/features/art/Avatar";
import { useUserStore } from "@/store/useUserStore";

const MEDAL_COLOR = ["text-duo-yellow-dark", "text-duo-hare", "text-duo-fox"];

// Static tier ladder — real promotion/demotion between leagues would need a
// weekly-rollover job, out of scope; the seeded user is always "in" Bronze.
// Each tier draws in its own metal (see art/icons.tsx), and the four the
// learner hasn't reached are drawn in the grey ramp, which is how real
// Duolingo shows the ladder above the standings.
const LEAGUES: { tier: LeagueTier; name: string }[] = [
  { tier: "bronze", name: "Bronce" },
  { tier: "silver", name: "Plata" },
  { tier: "gold", name: "Oro" },
  { tier: "sapphire", name: "Zafiro" },
  { tier: "ruby", name: "Rubí" },
];

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [scope, setScope] = useState<"global" | "class">("global");
  const user = useUserStore((state) => state.user);

  useEffect(() => {
    api.getLeaderboard(scope).then(setEntries).catch((err) => console.error("Failed to load leaderboard", err));
  }, [scope]);

  return (
    <div className="flex gap-10 max-w-4xl mx-auto pt-6 pb-16">
      <div className="flex-1 min-w-0 max-w-lg">
      <div className="flex items-center justify-center gap-3 mb-6">
        {LEAGUES.map(({ tier, name }) => (
          <div key={tier} title={name}>
            <LeagueBadgeIcon size={38} tier={tier} muted={tier !== "bronze"} />
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center text-center mb-6">
        <LeagueBadgeIcon size={88} tier="bronze" className="mb-3" />
        <h1 className="text-2xl font-extrabold text-duo-eel">Liga de bronce</h1>
        <p className="text-duo-wolf text-sm">Estudiantes con más XP esta semana</p>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2 rounded-2xl bg-duo-snow p-1"><button onClick={() => setScope("global")} className={`rounded-xl px-3 py-2 text-sm font-extrabold ${scope === "global" ? "bg-duo-card text-duo-blue shadow" : "text-duo-wolf"}`}>Todo Lingo</button><button disabled={!user?.class_group_id} onClick={() => setScope("class")} className={`rounded-xl px-3 py-2 text-sm font-extrabold disabled:opacity-40 ${scope === "class" ? "bg-duo-card text-duo-blue shadow" : "text-duo-wolf"}`}>Mi curso</button></div>
      {!user?.class_group_id && <p className="mb-3 text-center text-xs font-bold text-duo-wolf">Tu docente puede asignarte a una sección para ver esa clasificación.</p>}

      <div className="border border-duo-swan rounded-2xl divide-y divide-duo-swan overflow-hidden">
        {entries.map((entry) => (
          <div
            key={entry.username}
            className={clsx(
              "flex items-center gap-4 px-4 py-3",
              entry.is_current_user && "bg-duo-blue/5"
            )}
          >
            <span className={clsx("w-6 text-center font-extrabold", entry.rank <= 3 ? MEDAL_COLOR[entry.rank - 1] : "text-duo-wolf")}>
              {entry.rank}
            </span>
            <Avatar name={entry.display_name} seed={entry.username} size={36} isOwl={entry.is_current_user} />
            <span className={clsx("flex-1 font-bold", entry.is_current_user ? "text-duo-blue" : "text-duo-eel")}>
              {entry.display_name}
              {entry.is_current_user && " (Tú)"}
              {entry.is_demo && <span className="ml-2 rounded-md bg-duo-snow px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-duo-wolf">Demo</span>}
            </span>
            <span className="font-bold text-duo-wolf text-sm">{entry.weekly_xp} XP</span>
          </div>
        ))}
      </div>
      </div>
      <RightRail>
        <DailyQuestsWidget />
      </RightRail>
    </div>
  );
}
