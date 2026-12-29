"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { api, PathResponse } from "@/lib/api";

// Only the first section has lesson content in this deployment.
const FUTURE_SECTIONS = [
  { name: "Sección 2", units: 3 },
  { name: "Sección 3", units: 3 },
];

export default function SectionsPage() {
  const router = useRouter();
  const [path, setPath] = useState<PathResponse | null>(null);

  useEffect(() => {
    api.getPath().then(setPath).catch(() => setPath(null));
  }, []);

  let pct = 0;
  if (path) {
    let total = 0;
    let done = 0;
    for (const unit of path.units) {
      for (const skill of unit.skills) {
        total += skill.total_lessons;
        if (skill.status === "completed") done += skill.total_lessons;
        else if (skill.status === "available") done += skill.lessons_completed;
      }
    }
    pct = total > 0 ? Math.round((done / total) * 100) : 0;
  }

  return (
    <div className="max-w-2xl mx-auto pt-4">
      <button
        onClick={() => router.push("/")}
        className="flex items-center gap-2 text-duo-eel font-bold mb-6 hover:text-duo-hare"
      >
        <ArrowLeft size={20} /> Volver
      </button>

      <div className="flex flex-col gap-4">
        <div className="bg-duo-blue/10 border border-duo-blue/20 rounded-2xl p-5">
          <p className="text-xs font-extrabold uppercase tracking-wide text-duo-blue mb-1">A1 · En curso</p>
          <h2 className="text-2xl font-extrabold text-duo-eel mb-3">Sección 1</h2>
          <div className="h-3 bg-duo-card rounded-full overflow-hidden mb-1">
            <div className="h-full bg-duo-blue rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-xs font-bold text-duo-wolf mb-4">{pct}% completado</p>
          <button onClick={() => router.push("/")} className="btn-duo-blue">Continuar</button>
        </div>

        {FUTURE_SECTIONS.map((section) => (
          <div key={section.name} className="bg-duo-snow border border-duo-swan rounded-2xl p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-duo-card border border-duo-swan flex items-center justify-center shrink-0">
              <Lock size={18} className="text-duo-hare" />
            </div>
            <div className="flex-1">
              <h3 className="font-extrabold text-duo-eel">{section.name}</h3>
              <p className="text-xs font-bold text-duo-hare">{section.units} unidades · bloqueadas</p>
            </div>
            <span className="text-xs font-extrabold uppercase tracking-wide text-duo-hare border-2 border-duo-swan rounded-xl px-3 py-2">Sin contenido</span>
          </div>
        ))}
      </div>

    </div>
  );
}
