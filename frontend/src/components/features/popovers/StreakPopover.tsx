"use client";

import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import clsx from "clsx";
import { api, DayActivity } from "@/lib/api";
import { Popover, PopoverPanel } from "../Popover";
import { FlameIcon } from "../art/icons";

export function StreakPopover({ streak, loading = false }: { streak: number; loading?: boolean }) {
  const [days, setDays] = useState<DayActivity[] | null>(null);
  const practicedToday = days?.some((day) => day.is_today && day.active) ?? false;

  useEffect(() => {
    api.getWeeklyActivity().then(setDays).catch(() => {});
  }, []);

  return (
    <Popover
      trigger={
        <span className={clsx("flex items-center gap-1.5 font-extrabold", !loading && streak > 0 ? "text-duo-fox" : "text-duo-hare")}>
          <FlameIcon size={24} muted={loading || streak === 0} />
          {loading ? "…" : streak}
        </span>
      }
    >
      <PopoverPanel>
        <div className={clsx("rounded-2xl p-4 -m-1 mb-4", streak > 0 ? "bg-duo-fox/10" : "bg-duo-snow")}>
          <p className="font-extrabold text-lg text-duo-eel">{loading ? "Actualizando la racha…" : `Racha de ${streak} ${streak === 1 ? "día" : "días"}`}</p>
          <p className="text-sm text-duo-wolf mt-1">
            {loading
              ? ""
              : practicedToday
                ? "¡Ya practicaste hoy! Vuelve mañana para continuar tu racha."
                : streak > 0
                  ? "¡Sigue así! Haz una lección hoy para mantener tu racha."
                  : "Haz una lección hoy para iniciar una racha."}
          </p>

          <div className="flex justify-between mt-4">
            {(days ?? Array(7).fill(null)).map((d, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-bold text-duo-wolf">{d?.day_label ?? "-"}</span>
                <div
                  className={clsx(
                    "w-8 h-8 rounded-full flex items-center justify-center border-2",
                    d?.active ? "bg-duo-card border-duo-fox" : "bg-duo-snow border-transparent",
                    d?.is_today && "ring-2 ring-duo-fox ring-offset-1 ring-offset-duo-card"
                  )}
                >
                  <FlameIcon size={16} muted={!d?.active} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 border border-duo-swan rounded-2xl p-3">
          <div className="bg-duo-snow rounded-full p-2">
            <Lock size={18} className="text-duo-hare" />
          </div>
          <div>
            <p className="font-bold text-sm text-duo-eel">Sociedad de rachas</p>
            <p className="text-xs text-duo-wolf">Mantén una racha de 7 días para desbloquear recompensas exclusivas.</p>
          </div>
        </div>
      </PopoverPanel>
    </Popover>
  );
}
