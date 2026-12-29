"use client";

import { DuoOwl } from "../art/DuoOwl";
import { SuperWordmark } from "./SuperWordmark";

// Subscription billing is not connected, so this card describes its current status.
export function SuperCard() {
  return (
    <div className="border border-duo-swan rounded-2xl p-4 relative overflow-hidden">
      <DuoOwl size={78} gradient className="absolute -top-1 right-1 pointer-events-none" />
      <SuperWordmark className="text-lg mb-2" />
      <p className="font-extrabold text-duo-eel leading-snug mb-1 max-w-[60%]">
        Super aún no está habilitado
      </p>
      <p className="text-sm text-duo-wolf leading-snug mb-4">
        No hay compras ni pruebas gratuitas activas en esta versión.
      </p>
    </div>
  );
}
