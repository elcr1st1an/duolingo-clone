"use client";

import { DuoOwl } from "../art/DuoOwl";
import { SuperWordmark } from "./SuperWordmark";

// Billing is not connected; this banner makes that status clear in the shop.
export function SuperBanner() {
  return (
    <div className="border border-duo-swan rounded-2xl px-6 py-5 flex items-center justify-between gap-4 mb-8">
      <div className="flex items-center gap-4 min-w-0">
        <DuoOwl size={64} gradient className="shrink-0" />
        <div className="min-w-0">
          <SuperWordmark className="text-base" />
          <p className="font-extrabold text-duo-eel leading-snug">Super aún no está habilitado</p>
          <p className="text-sm text-duo-wolf leading-snug">
            No hay compras ni pruebas gratuitas activas en esta versión.
          </p>
        </div>
      </div>
    </div>
  );
}
