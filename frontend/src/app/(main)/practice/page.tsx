"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpenCheck, RotateCcw } from "lucide-react";
import { api, SkillNode } from "@/lib/api";
import { courseLabel } from "@/lib/es";

export default function PracticePage() {
  const [skills, setSkills] = useState<SkillNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.getPath()
      .then(({ units }) => setSkills(units.flatMap((unit) => unit.skills).filter((skill) => skill.status !== "locked")))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  const reviewable = skills.filter((skill) => skill.status === "completed");
  const options = reviewable.length ? reviewable : skills;

  return (
    <main className="max-w-2xl mx-auto pt-8 pb-16 px-4">
      <div className="flex items-center gap-3 mb-2">
        <BookOpenCheck className="text-duo-blue" size={28} />
        <h1 className="text-2xl font-extrabold text-duo-eel">Practicar</h1>
      </div>
      <p className="text-duo-wolf mb-7">Repasa una lección disponible. La práctica suma menos XP y no cambia el progreso de la unidad.</p>

      {loading && <p className="font-bold text-duo-wolf">Cargando tus lecciones…</p>}
      {error && <div className="rounded-2xl border border-duo-swan p-5"><p className="font-bold text-duo-eel mb-3">No se pudieron cargar las lecciones.</p><button className="btn-duo-outline" onClick={() => location.reload()}>Intentar de nuevo</button></div>}
      {!loading && !error && options.length === 0 && <p className="rounded-2xl border border-duo-swan p-5 text-duo-wolf">Todavía no hay lecciones disponibles para repasar.</p>}

      {!loading && !error && options.length > 0 && <div className="grid gap-3">
        {options.map((skill) => (
          <article key={skill.id} className="flex items-center justify-between gap-4 rounded-2xl border-2 border-duo-swan p-4">
            <div className="min-w-0">
              <h2 className="font-extrabold text-duo-eel">{courseLabel(skill.title)}</h2>
              <p className="text-sm text-duo-wolf">{skill.status === "completed" ? "Lección completada · repaso" : "Lección disponible"}</p>
            </div>
            <Link href={`/lesson/${skill.id}?practice=1`} className="shrink-0 rounded-xl bg-duo-green px-4 py-3 text-xs font-extrabold uppercase tracking-wide text-white shadow-duo-green">
              <span className="inline-flex items-center gap-2"><RotateCcw size={15} /> Repasar</span>
            </Link>
          </article>
        ))}
      </div>}
    </main>
  );
}
