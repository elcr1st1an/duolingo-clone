"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/components/features/ThemeToggle";
import { api } from "@/lib/api";
import { useUserStore } from "@/store/useUserStore";

const accountItems = [
  { label: "Perfil", detail: "Consulta tus datos y tu progreso.", href: "/profile", action: "Abrir perfil" },
  { label: "Notificaciones", detail: "Esta versión no envía avisos al dispositivo." },
  { label: "Suscripción Super", detail: "Las compras y los cobros no están habilitados." },
  { label: "Privacidad", detail: "La app guarda el perfil y el progreso necesarios para el curso." },
];
export default function SettingsPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const [busy, setBusy] = useState(false);
  return (
    <div className="max-w-lg mx-auto pt-8 pb-16">
      <h1 className="text-2xl font-extrabold text-duo-eel mb-6">Ajustes</h1>

      <div className="mb-6 rounded-2xl border border-duo-swan bg-duo-card px-4 py-3"><p className="font-extrabold text-duo-eel">{user?.display_name}</p><p className="text-xs text-duo-wolf">{user?.email}{user?.role === "admin" ? " · Docente" : " · Estudiante"}</p></div>

      <h2 className="text-xs font-extrabold uppercase tracking-wide text-duo-wolf mb-2">Apariencia</h2>
      <div className="border border-duo-swan rounded-2xl overflow-hidden mb-8">
        <ThemeToggle className="py-4" />
      </div>
      <button disabled={busy} onClick={async () => { setBusy(true); await api.logout().catch(() => undefined); useUserStore.setState({ user: null, error: true }); router.replace("/login"); }} className="mt-6 w-full rounded-2xl border-2 border-duo-swan bg-duo-card py-3 font-extrabold text-duo-wolf hover:bg-duo-snow">{busy ? "Cerrando sesión…" : "Cerrar sesión"}</button>

      <h2 className="text-xs font-extrabold uppercase tracking-wide text-duo-wolf mb-2">Cuenta</h2>
      <div className="border border-duo-swan rounded-2xl divide-y divide-duo-swan">
        {accountItems.map((item) => (
          <div key={item.label} className="flex items-center justify-between gap-4 px-4 py-4">
            <div>
              <p className="text-sm font-bold text-duo-eel">{item.label}</p>
              <p className="text-xs text-duo-wolf mt-1">{item.detail}</p>
            </div>
            {item.href && <Link href={item.href} className="shrink-0 text-xs font-extrabold uppercase tracking-wide text-duo-blue">{item.action}</Link>}
          </div>
        ))}
      </div>
    </div>
  );
}
