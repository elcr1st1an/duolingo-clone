"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TrophyIcon } from "../art/icons";
import { api, MonthlyChallenge } from "@/lib/api";

export function MonthlyChallengeCard() {
  const [challenge, setChallenge] = useState<MonthlyChallenge | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api.getMonthlyChallenge().then(setChallenge).catch(() => setFailed(true));
  }, []);

  const month = new Intl.DateTimeFormat("es", { month: "long" }).format(new Date());
  const pct = challenge ? Math.min(100, Math.round((challenge.active_days / challenge.goal) * 100)) : 0;

  return (
    <div className="border border-duo-swan rounded-2xl p-4">
      <div className="flex items-center gap-3 mb-3">
        <TrophyIcon size={34} className="shrink-0" />
        <div>
          <p className="font-extrabold text-duo-eel text-sm leading-snug">Reto de {month}</p>
          <p className="text-xs text-duo-wolf">Practica 10 días este mes</p>
        </div>
      </div>
      {challenge ? (
        <>
          <div className="h-2.5 bg-duo-swan rounded-full overflow-hidden mb-1.5">
            <div className="h-full bg-duo-purple rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-xs text-duo-wolf mb-3">
            {challenge.completed ? "¡Reto completado!" : `${challenge.active_days} de ${challenge.goal} días con actividad`}
          </p>
        </>
      ) : (
        <p className="text-xs text-duo-wolf mb-3">{failed ? "No se pudo cargar el progreso." : "Cargando progreso…"}</p>
      )}
      <Link
        href="/practice"
        className="block text-center bg-duo-card border-2 border-duo-swan text-duo-blue font-extrabold text-xs uppercase tracking-wide rounded-2xl py-2.5"
      >
        Practicar
      </Link>
    </div>
  );
}
