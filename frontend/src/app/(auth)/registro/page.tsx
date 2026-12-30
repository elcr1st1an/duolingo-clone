"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DuoOwl } from "@/components/features/art/DuoOwl";
import { api, ClassGroup } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [classes, setClasses] = useState<ClassGroup[]>([]);
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", student_number: "", class_group_id: "", password: "", admin_setup_token: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.getClasses().then(setClasses).catch(() => setClasses([])); }, []);
  const set = (name: keyof typeof form, value: string) => setForm((current) => ({ ...current, [name]: value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const result = await api.register({ ...form, class_group_id: form.class_group_id ? Number(form.class_group_id) : null });
      router.push(result.role === "admin" ? "/admin" : "/");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message.replace(/^API \d+: /, "") : "No se pudo crear la cuenta.");
    } finally { setBusy(false); }
  }

  return <main className="min-h-screen flex items-center justify-center bg-duo-bg px-4 py-10">
    <section className="w-full max-w-lg bg-duo-card border-2 border-duo-swan rounded-3xl p-7 shadow-duo-card animate-pop-in">
      <div className="flex flex-col items-center mb-6"><DuoOwl size={70} className="animate-bob" /><h1 className="text-2xl font-extrabold text-duo-eel mt-2">Crea tu cuenta</h1><p className="text-duo-wolf text-sm font-bold mt-1">Tu correo te servirá para volver a entrar</p></div>
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-extrabold text-duo-eel">Nombre<input required maxLength={100} autoComplete="given-name" value={form.first_name} onChange={(e) => set("first_name", e.target.value)} className="rounded-xl border-2 border-duo-swan bg-duo-bg px-3 py-3" /></label>
        <label className="grid gap-1 text-sm font-extrabold text-duo-eel">Apellido<input required maxLength={100} autoComplete="family-name" value={form.last_name} onChange={(e) => set("last_name", e.target.value)} className="rounded-xl border-2 border-duo-swan bg-duo-bg px-3 py-3" /></label>
        <label className="grid gap-1 text-sm font-extrabold text-duo-eel sm:col-span-2">Correo electrónico<input required type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} className="rounded-xl border-2 border-duo-swan bg-duo-bg px-3 py-3" /></label>
        <label className="grid gap-1 text-sm font-extrabold text-duo-eel">Número de lista <span className="font-medium text-duo-wolf">(opcional)</span><input maxLength={64} value={form.student_number} onChange={(e) => set("student_number", e.target.value)} className="rounded-xl border-2 border-duo-swan bg-duo-bg px-3 py-3" /></label>
        <label className="grid gap-1 text-sm font-extrabold text-duo-eel">Curso y sección<select value={form.class_group_id} onChange={(e) => set("class_group_id", e.target.value)} className="rounded-xl border-2 border-duo-swan bg-duo-bg px-3 py-3"><option value="">Seleccionar luego</option>{classes.map((item) => <option key={item.id} value={item.id}>{item.course_name} · {item.section_name}</option>)}</select></label>
        <label className="grid gap-1 text-sm font-extrabold text-duo-eel sm:col-span-2">Contraseña <span className="font-medium text-duo-wolf">(10 caracteres o más)</span><input required minLength={10} type="password" autoComplete="new-password" value={form.password} onChange={(e) => set("password", e.target.value)} className="rounded-xl border-2 border-duo-swan bg-duo-bg px-3 py-3" /></label>
        <label className="grid gap-1 text-sm font-extrabold text-duo-eel sm:col-span-2">Código docente <span className="font-medium text-duo-wolf">(solo para el primer registro de administración)</span><input autoComplete="off" value={form.admin_setup_token} onChange={(e) => set("admin_setup_token", e.target.value)} className="rounded-xl border-2 border-duo-swan bg-duo-bg px-3 py-3" /></label>
        {error && <p role="alert" className="rounded-xl bg-duo-red/10 p-3 text-sm font-bold text-duo-red-dark sm:col-span-2">{error}</p>}
        <button disabled={busy} className="btn-duo-green w-full sm:col-span-2">{busy ? "Creando cuenta…" : "Registrarme"}</button>
      </form>
      <p className="mt-5 text-center text-sm text-duo-wolf">¿Ya tienes cuenta? <Link className="font-extrabold text-duo-blue" href="/login">Iniciar sesión</Link></p>
    </section>
  </main>;
}
