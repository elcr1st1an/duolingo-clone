"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DuoOwl } from "@/components/features/art/DuoOwl";
import { api } from "@/lib/api";

export default function ActivateTeacherPage() {
  const router = useRouter();
  const [setupToken, setSetupToken] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    api.getUser().then((user) => {
      if (user.role === "admin") router.replace("/admin");
      else setSignedIn(true);
    }).catch(() => setSignedIn(false)).finally(() => setAuthChecked(true));
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      await api.activateTeacher(setupToken);
      router.push("/admin");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message.replace(/^API \d+: /, "") : "No se pudo activar la cuenta docente.");
    } finally { setBusy(false); }
  }

  return <main className="min-h-screen flex items-center justify-center bg-duo-bg px-4 py-10">
    <section className="w-full max-w-md bg-duo-card border-2 border-duo-swan rounded-3xl p-7 shadow-duo-card animate-pop-in">
      <div className="flex flex-col items-center mb-6"><DuoOwl size={76} className="animate-bob" /><h1 className="text-2xl font-extrabold text-duo-eel mt-2">Activar acceso docente</h1><p className="text-duo-wolf text-sm font-bold mt-1 text-center">Inicia sesión con el correo autorizado y usa el código privado de un solo uso.</p></div>
      {!authChecked ? <p className="text-center font-bold text-duo-wolf">Comprobando sesión…</p> : !signedIn ? <div className="grid gap-3 text-center"><p className="text-sm font-bold text-duo-wolf">Primero crea tu cuenta o inicia sesión con tu correo. Así Lingo sabe a qué cuenta asignar el rol docente.</p><Link className="btn-duo-green w-full" href="/login?next=%2Factivar-docente">Iniciar sesión</Link><Link className="font-extrabold text-duo-blue" href="/registro">Crear cuenta</Link></div> : <form onSubmit={submit} className="grid gap-4">
        <label className="grid gap-1 text-sm font-extrabold text-duo-eel">Código docente<input required autoComplete="off" value={setupToken} onChange={(event) => setSetupToken(event.target.value)} className="rounded-xl border-2 border-duo-swan bg-duo-bg px-4 py-3 font-semibold" /></label>
        {error && <p role="alert" className="rounded-xl bg-duo-red/10 p-3 text-sm font-bold text-duo-red-dark">{error}</p>}
        <button disabled={busy} className="btn-duo-green w-full">{busy ? "Activando…" : "Activar cuenta docente"}</button>
      </form>}
      <p className="mt-5 text-center text-sm text-duo-wolf"><Link className="font-extrabold text-duo-blue" href="/login">Volver al inicio de sesión</Link></p>
    </section>
  </main>;
}
