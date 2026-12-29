"use client";

import { useState } from "react";
import { BookOpen, X } from "lucide-react";

const PHRASES = [
  ["el té", "the tea"],
  ["el agua", "the water"],
  ["la leche", "the milk"],
  ["con leche", "with milk"],
  ["sin azúcar", "without sugar"],
  ["el sándwich", "the sandwich"],
  ["la cuenta", "the bill"],
  ["por favor", "please"],
  ["¿Cuánto cuesta?", "How much is it?"],
  ["para llevar", "to go"],
];

export function GuidebookButton() {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative shrink-0">
      <button
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 transition-colors rounded-xl px-3 py-2 text-xs font-extrabold uppercase tracking-wide whitespace-nowrap"
      >
        <BookOpen size={14} /> Guía
      </button>
      {open && (
        <section role="dialog" aria-label="Guía de vocabulario de cafetería" className="absolute top-full mt-2 right-0 w-72 max-w-[85vw] bg-duo-card border border-duo-swan text-duo-eel rounded-2xl p-4 shadow-xl z-30">
          <div className="flex items-start justify-between gap-3 mb-1">
            <div>
              <h2 className="font-extrabold text-sm">En una cafetería</h2>
              <p className="text-xs text-duo-wolf">Vocabulario de esta unidad</p>
            </div>
            <button aria-label="Cerrar guía" onClick={() => setOpen(false)} className="text-duo-wolf hover:text-duo-eel"><X size={18} /></button>
          </div>
          <dl className="max-h-64 overflow-y-auto divide-y divide-duo-swan">
            {PHRASES.map(([spanish, english]) => (
              <div key={spanish} className="flex items-center justify-between gap-3 py-2 text-xs">
                <dt className="font-extrabold">{spanish}</dt>
                <dd className="text-duo-wolf text-right">{english}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
