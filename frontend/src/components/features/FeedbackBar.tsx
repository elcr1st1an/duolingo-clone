"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import clsx from "clsx";

interface Props {
  feedback: "idle" | "correct" | "incorrect";
  correctAnswer: string | null;
  canCheck: boolean;
  isSubmitting: boolean;
  isAdvancing: boolean;
  onCheck: () => void;
  onContinue: () => void;
}

export function FeedbackBar({ feedback, correctAnswer, canCheck, isSubmitting, isAdvancing, onCheck, onContinue }: Props) {
  if (feedback === "idle") {
    return (
      <div className="fixed bottom-0 left-0 right-0 border-t-2 border-duo-swan bg-duo-bg">
        <div className="max-w-2xl mx-auto px-4 py-4 flex justify-end">
          <button onClick={onCheck} disabled={!canCheck || isSubmitting} aria-busy={isSubmitting} className="btn-duo-green w-full sm:w-auto active:scale-[0.98] disabled:opacity-60">
            {isSubmitting ? "Comprobando…" : "Comprobar"}
          </button>
        </div>
      </div>
    );
  }

  const correct = feedback === "correct";
  return (
    <div
      className={clsx(
        "fixed bottom-0 left-0 right-0 border-t-2 animate-bounce-in",
        correct ? "bg-duo-green/10 border-duo-green" : "bg-duo-red/10 border-duo-red"
      )}
    >
      <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {correct ? (
            <CheckCircle2 className="text-duo-green shrink-0 animate-pop-in" size={32} />
          ) : (
            <XCircle className="text-duo-red shrink-0 animate-shake" size={32} />
          )}
          <div>
            <p className={clsx("font-extrabold", correct ? "text-duo-green-dark" : "text-duo-red-dark")}>
              {correct ? "¡Muy bien!" : "Respuesta correcta:"}
            </p>
            {!correct && <p className="text-duo-eel font-bold text-sm">{correctAnswer}</p>}
          </div>
        </div>
        <button onClick={onContinue} disabled={isAdvancing} aria-busy={isAdvancing} className={clsx(correct ? "btn-duo-green" : "btn-duo-red", "active:scale-[0.98] disabled:opacity-60")}>
          {isAdvancing ? "Guardando…" : "Continuar"}
        </button>
      </div>
    </div>
  );
}
