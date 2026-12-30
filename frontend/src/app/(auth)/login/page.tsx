"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DuoOwl } from "@/components/features/art/DuoOwl";
import { api } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const result = await api.login(email, password);
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(result.user.role === "admin" ? "/admin" : next === "/activar-docente" ? next : "/");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message.replace(/^API \d+: /, "") : "No se pudo iniciar sesión.");
    } finally { setBusy(false); }
  }

  return <main className="min-h-screen flex items-center justify-center bg-duo-bg px-4 py-10">
    <section className="w-full max-w-md bg-duo-card border-2 border-duo-swan rounded-3xl p-7 shadow-duo-card animate-pop-in">
      <div className="flex flex-col items-center mb-6"><DuoOwl size={82} className="animate-bob" /><h1 className="text-3xl font-extrabold text-duo-green mt-2">Lingo</h1><p className="text-duo-wolf font-bold mt-1">Entra para continuar aprendiendo</p></div>
      <form onSubmit={submit} className="grid gap-4">
        <label className="grid gap-1 text-sm font-extrabold text-duo-eel">Correo electrónico<input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl border-2 border-duo-swan bg-duo-bg px-4 py-3 font-semibold" /></label>
        <label className="grid gap-1 text-sm font-extrabold text-duo-eel">Contraseña<input required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-xl border-2 border-duo-swan bg-duo-bg px-4 py-3 font-semibold" /></label>
        {error && <p role="alert" className="rounded-xl bg-duo-red/10 p-3 text-sm font-bold text-duo-red-dark">{error}</p>}
        <button disabled={busy} className="btn-duo-green w-full">{busy ? "Entrando…" : "Iniciar sesión"}</button>
      </form>
      <p className="mt-5 text-center text-sm text-duo-wolf">¿Primera vez? <Link className="font-extrabold text-duo-blue" href="/registro">Crear cuenta</Link></p>
      <p className="mt-2 text-center text-sm text-duo-wolf"><Link className="font-extrabold text-duo-blue" href="/activar-docente">Activar acceso docente</Link></p>
    </section>
  </main>;
}
