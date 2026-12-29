"use client";

import { Snowflake, Shirt } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api";
import { useUserStore } from "@/store/useUserStore";
import { GemIcon, HeartIcon } from "@/components/features/art/icons";
import { SuperBanner } from "@/components/features/rail/SuperBanner";
import { RightRail } from "@/components/features/rail/RightRail";
import { LeagueWidget } from "@/components/features/rail/LeagueWidget";
import { DailyQuestsWidget } from "@/components/features/rail/DailyQuestsWidget";

const HEARTS_ITEMS = [
  { icon: HeartIcon, name: "Recargar corazones", description: "Recupera todos tus corazones y sigue practicando sin preocuparte por equivocarte.", price: "350", color: "text-duo-red", bg: "bg-duo-red/10" },
  { icon: HeartIcon, name: "Corazones ilimitados", description: "Super aún no está habilitado.", price: "No disponible", color: "text-duo-blue", bg: "bg-duo-blue/10" },
];

const POWER_UP_ITEMS = [
  { icon: Snowflake, name: "Protector de racha", description: "Este artículo no está conectado a la tienda.", price: "No disponible", color: "text-duo-blue", bg: "bg-duo-blue/10" },
  { icon: Shirt, name: "Traje para la mascota", description: "Este artículo no está conectado a la tienda.", price: "No disponible", color: "text-duo-purple", bg: "bg-duo-purple/10" },
];

function ShopRow({ icon: Icon, name, description, price, color, bg, onRefill, disabled }: {
  icon: any; name: string; description: string; price: string; color: string; bg: string;
  onRefill?: () => void; disabled?: boolean;
}) {
  return (
    <div className={`flex items-center gap-4 py-3 ${disabled ? "opacity-60" : ""}`}>
      <div className={`${bg} rounded-2xl p-2.5 shrink-0`}>
        <Icon className={color} size={22} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm text-duo-eel">{name}</p>
        <p className="text-xs text-duo-wolf leading-snug">{description}</p>
      </div>
      {onRefill ? <button onClick={onRefill} className="shrink-0 border-2 border-duo-swan rounded-xl px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide text-duo-blue whitespace-nowrap">
        {price === "No disponible" ? price : (
          <span className="flex items-center gap-1">
            Obtener por <GemIcon size={12} /> {price}
          </span>
        )}
      </button> : <span className="shrink-0 border-2 border-duo-swan rounded-xl px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide text-duo-wolf whitespace-nowrap">{price}</span>}
    </div>
  );
}

export default function ShopPage() {
  const gems = useUserStore((s) => s.user?.gems ?? 0);
  const fetchUser = useUserStore((s) => s.fetchUser);
  const [notice, setNotice] = useState<string | null>(null);
  const refill = async () => {
    try { await api.refillHearts(); await fetchUser(); setNotice("Corazones recargados."); }
    catch { setNotice("Necesitas 350 gemas y tener corazones pendientes para recargar."); }
    setTimeout(() => setNotice(null), 3000);
  };

  return (
    <div className="flex gap-10 max-w-4xl mx-auto pt-6 pb-16">
      <div className="flex-1 min-w-0 max-w-lg">
        <SuperBanner />

        <div className="flex items-center gap-2 justify-center mb-6 -mt-2">
          <GemIcon size={22} />
          <span className="font-extrabold text-duo-eel">{gems} gemas</span>
        </div>

        <h2 className="font-extrabold text-duo-eel text-lg mb-1">Corazones</h2>
        <div className="divide-y divide-duo-swan mb-6">
          {HEARTS_ITEMS.map((item, index) => <ShopRow key={item.name} {...item} onRefill={index === 0 ? refill : undefined} disabled={index > 0} />)}
        </div>

        <h2 className="font-extrabold text-duo-eel text-lg mb-1">Potenciadores</h2>
        <div className="divide-y divide-duo-swan">
          {POWER_UP_ITEMS.map((item) => <ShopRow key={item.name} {...item} disabled />)}
        </div>

        <p className="text-center text-xs font-extrabold uppercase tracking-wide text-duo-blue bg-duo-blue/10 px-3 py-1.5 rounded-full mt-8 mx-auto w-fit">
          Solo la recarga de corazones está habilitada; los demás artículos no se pueden comprar.
        </p>
        {notice && <p role="status" className="text-center text-sm font-bold text-duo-eel mt-3">{notice}</p>}
      </div>
      <RightRail>
        <LeagueWidget />
        <DailyQuestsWidget />
      </RightRail>
    </div>
  );
}
