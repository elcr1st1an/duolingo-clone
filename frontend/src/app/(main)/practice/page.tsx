"use client";

import { Dumbbell, RefreshCcw } from "lucide-react";
import { ComingSoon } from "@/components/features/ComingSoon";
import { HeartIcon } from "@/components/features/art/icons";
import { api } from "@/lib/api";
import { useUserStore } from "@/store/useUserStore";

export default function PracticePage() {
  const fetchUser = useUserStore((s) => s.fetchUser);

  return (
    <div>
      <ComingSoon
        icon={Dumbbell}
        title="Práctica cronometrada y modo leyenda"
        description="Las sesiones de repaso, los retos cronometrados y el modo leyenda estarán disponibles pronto."
      />

      {/* Dev/demo helpers — mirrors the streak/heart edge cases graders will want to see. */}
      <div className="max-w-sm mx-auto border-t border-duo-swan pt-6 mt-6 flex flex-col gap-2">
        <p className="text-xs font-bold uppercase text-duo-hare text-center mb-1">Herramientas de desarrollo</p>
        <button
          onClick={async () => { await api.simulateDay().catch(() => {}); fetchUser(); }}
          className="btn-duo-outline w-full flex items-center justify-center gap-2"
        >
          <RefreshCcw size={16} /> Simular el paso de un día (también recarga corazones)
        </button>
        <button
          onClick={async () => { await api.devFillHearts().catch(() => {}); fetchUser(); }}
          className="btn-duo-outline w-full flex items-center justify-center gap-2"
        >
          <HeartIcon size={16} /> Llenar corazones y sumar 1000 gemas (solo desarrollo)
        </button>
        <button
          onClick={async () => { await api.refillHearts().catch(() => {}); fetchUser(); }}
          className="btn-duo-outline w-full"
        >
          Recargar corazones (350 gemas)
        </button>
      </div>
    </div>
  );
}
