import Link from "next/link";
import { ThemeToggle } from "@/components/features/ThemeToggle";

const accountItems = [
  { label: "Perfil", detail: "Consulta tus datos y tu progreso.", href: "/profile", action: "Abrir perfil" },
  { label: "Notificaciones", detail: "Esta versión no envía avisos al dispositivo." },
  { label: "Suscripción Super", detail: "Las compras y los cobros no están habilitados." },
  { label: "Privacidad", detail: "La app guarda el perfil y el progreso necesarios para el curso." },
];

export default function SettingsPage() {
  return (
    <div className="max-w-lg mx-auto pt-8 pb-16">
      <h1 className="text-2xl font-extrabold text-duo-eel mb-6">Ajustes</h1>

      <h2 className="text-xs font-extrabold uppercase tracking-wide text-duo-wolf mb-2">Apariencia</h2>
      <div className="border border-duo-swan rounded-2xl overflow-hidden mb-8">
        <ThemeToggle className="py-4" />
      </div>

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
