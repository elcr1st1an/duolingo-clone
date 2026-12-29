"use client";

import Link from "next/link";
import { TrophyIcon } from "../art/icons";

// Quests-page-only rail teaser — monthly challenges have no backend model
// (out of scope per the assignment's bonus/mocked-content allowances), so
// this stays a static "unlock soon" card rather than faking real progress.
export function MonthlyChallengeCard() {
  return (
    <div className="border border-duo-swan rounded-2xl p-4">
      <div className="flex items-center gap-3 mb-3">
        <TrophyIcon size={34} className="shrink-0" />
        <p className="font-extrabold text-duo-eel text-sm leading-snug">
          ¡Pronto habrá retos mensuales!
        </p>
      </div>
      <p className="text-xs text-duo-wolf leading-snug mb-3">
        Completa el reto de cada mes para ganar insignias exclusivas.
      </p>
      <Link
        href="/"
        className="block text-center bg-duo-card border-2 border-duo-swan text-duo-blue font-extrabold text-xs uppercase tracking-wide rounded-2xl py-2.5"
      >
        Empezar una lección
      </Link>
    </div>
  );
}
